process.env.DB_HOST = 'x';
process.env.DB_NAME = 'x';
process.env.DB_USER = 'x';
process.env.DB_PASSWORD = 'x';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.SERVICE_API_KEY = 'test-service-key';

const {test, before} = require('node:test');
const assert = require('node:assert/strict');
const {Sequelize} = require('sequelize');

const sequelize = new Sequelize({dialect: 'sqlite', storage: ':memory:', logging: false});
const dbPath = require.resolve('../config/database');
require.cache[dbPath] = {id: dbPath, filename: dbPath, loaded: true, exports: sequelize};

const request = require('supertest');
const app = require('../index');
const DonationRequest = require('../models/DonationRequest');

const KEY = {'x-api-key': 'test-service-key'};
const donorBody = (nationalId, name) => ({
    Full_Name: name,
    National_ID: nationalId,
    Gender: 'Male',
    Phone: '01000000000',
    Birth_Date: '2000-01-01',
    Governorate: 'Cairo'
});

let tokenA, tokenB, idA, idB, bankId;

before(async () => {
    await sequelize.sync();
    await request(app).post('/auth/register').send(donorBody('29901010101011', 'Donor A'));
    await request(app).post('/auth/register').send(donorBody('29901010101012', 'Donor B'));
    tokenA = (await request(app).post('/auth/login').send({National_ID: '29901010101011'})).body.token;
    tokenB = (await request(app).post('/auth/login').send({National_ID: '29901010101012'})).body.token;
    idA = (await request(app).get('/profile').set('Authorization', tokenA)).body.Donor_ID;
    idB = (await request(app).get('/profile').set('Authorization', tokenB)).body.Donor_ID;
    const bank = await request(app).post('/bloodbanks').set(KEY).send({
        Bank_Name: 'Test Bank',
        Location: 'Cairo',
        Phone: '0123',
        Email: 'bank@test.com',
        Governorate: 'Cairo',
        Password: 'x',
        Username: 'bank'
    });
    bankId = bank.body.bank.Bank_ID;
});

test('register rejects an invalid national ID and a duplicate', async () => {
    const bad = await request(app).post('/auth/register').send(donorBody('123', 'Bad'));
    assert.equal(bad.status, 400);
    const duplicate = await request(app).post('/auth/register').send(donorBody('29901010101011', 'Donor A'));
    assert.equal(duplicate.status, 400);
});

test('protected routes require a valid token', async () => {
    assert.equal((await request(app).get('/profile')).status, 401);
    assert.equal((await request(app).get('/profile').set('Authorization', 'bad')).status, 401);
    assert.equal((await request(app).get('/profile').set('Authorization', `Bearer ${tokenA}`)).status, 200);
});

test('profile update ignores fields a donor must not control', async () => {
    await request(app).put('/profile').set('Authorization', tokenA).send({
        Full_Name: 'Donor A Updated', Is_Healthy: false, National_ID: '29901010101099'
    });
    const me = (await request(app).get('/profile').set('Authorization', tokenA)).body;
    assert.equal(me.Full_Name, 'Donor A Updated');
    assert.equal(me.Is_Healthy, true);
    assert.equal(me.National_ID, '29901010101011');
});

test('a donor cannot read, edit, or delete another donor', async () => {
    assert.equal((await request(app).get(`/donors/${idB}`).set('Authorization', tokenA)).status, 403);
    assert.equal((await request(app).put(`/donors/${idB}`).set('Authorization', tokenA).send({Full_Name: 'Hacked'})).status, 403);
    assert.equal((await request(app).delete(`/donors/${idB}`).set('Authorization', tokenA)).status, 403);
    assert.equal((await request(app).get(`/donors/${idA}`).set('Authorization', tokenA)).status, 200);
});

test('service-key routes reject donor tokens and missing keys', async () => {
    assert.equal((await request(app).get('/donors').set('Authorization', tokenA)).status, 401);
    assert.equal((await request(app).get('/donors').set(KEY)).status, 200);
    assert.equal((await request(app).post('/bloodbanks').set('Authorization', tokenA).send({})).status, 401);
    assert.equal((await request(app).delete(`/bloodbanks/${bankId}`).set('Authorization', tokenA)).status, 401);
    assert.equal((await request(app).post('/notifications/push').send({donor_id: idA, message: 'hi'})).status, 401);
});

test('donation requests: owner-only access and 90-day interval', async () => {
    const created = await request(app).post('/donation-requests').set('Authorization', tokenA)
        .send({Bank_ID: bankId, Anemia_Status: false, Weight: false, Blood_Group: 'A+'});
    assert.equal(created.status, 201);
    const requestId = created.body.request.Request_ID;

    assert.equal((await request(app).get(`/donation-requests/${requestId}`).set('Authorization', tokenA)).status, 200);
    assert.equal((await request(app).get(`/donation-requests/${requestId}`).set('Authorization', tokenB)).status, 404);

    await DonationRequest.update({Status: 4}, {where: {Request_ID: requestId}});
    const tooSoon = await request(app).post('/donation-requests').set('Authorization', tokenA)
        .send({Bank_ID: bankId, Anemia_Status: false, Weight: false, Blood_Group: 'A+'});
    assert.equal(tooSoon.status, 400);

    const underweight = await request(app).post('/donation-requests').set('Authorization', tokenB)
        .send({Bank_ID: bankId, Anemia_Status: false, Weight: true, Blood_Group: 'O+'});
    assert.equal(underweight.status, 400);
});

test('server errors return a generic message without internals', async () => {
    const res = await request(app).post('/donation-requests').set('Authorization', tokenB)
        .send({Bank_ID: bankId, Anemia_Status: false, Weight: false, Blood_Group: 'O+', Medications: {nested: {x: 1}}});
    assert.equal(res.status, 500);
    assert.deepEqual(Object.keys(res.body), ['message']);
});

test('emergency endpoint lists banks below their alert threshold with needed blood groups', async () => {
    const InventorySummary = require('../models/InventorySummary');
    await InventorySummary.create({
        Bank_ID: bankId, Blood_Group: 7, Component_Type: 'RBC', Current_Count: 2, Alert_Threshold: 10, Min_Threshold: 1
    });
    const res = await request(app).get('/bloodbanks/emergency').set('Authorization', tokenA);
    assert.equal(res.status, 200);
    assert.deepEqual(res.body[0].needed_blood_groups, ['O+']);
});
