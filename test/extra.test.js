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

// Replace Firebase with a fake that records the messages it is asked to send.
const sentMessages = [];
let failSending = false;
const firebasePath = require.resolve('../firebase');
require.cache[firebasePath] = {
    id: firebasePath, filename: firebasePath, loaded: true, exports: {
        getAdmin: () => ({
            messaging: () => ({
                send: async (message) => {
                    if (failSending) throw new Error('FCM is down');
                    sentMessages.push(message);
                }
            })
        })
    }
};

const request = require('supertest');
const app = require('../index');
const Donor = require('../models/Donor');
const DonationRequest = require('../models/DonationRequest');
const Notification = require('../models/Notification');

const KEY = {'x-api-key': 'test-service-key'};
const donorBody = (nationalId, name) => ({
    Full_Name: name,
    National_ID: nationalId,
    Gender: 'Female',
    Phone: '01000000000',
    Birth_Date: '1999-05-05',
    Governorate: 'Cairo'
});
const bankBody = (name, email, governorate) => ({
    Bank_Name: name, Location: 'Downtown', Phone: '0123', Email: email, Governorate: governorate, Password: 'secret', Username: name
});

let tokenA, tokenB, idA, idB, cairoBankId, alexBankId;

before(async () => {
    await sequelize.sync();
    await request(app).post('/auth/register').send(donorBody('29901010101021', 'Donor A'));
    await request(app).post('/auth/register').send(donorBody('29901010101022', 'Donor B'));
    tokenA = (await request(app).post('/auth/login').send({National_ID: '29901010101021'})).body.token;
    tokenB = (await request(app).post('/auth/login').send({National_ID: '29901010101022'})).body.token;
    idA = (await request(app).get('/profile').set('Authorization', tokenA)).body.Donor_ID;
    idB = (await request(app).get('/profile').set('Authorization', tokenB)).body.Donor_ID;
    cairoBankId = (await request(app).post('/bloodbanks').set(KEY).send(bankBody('Cairo Bank', 'cairo@test.com', 'Cairo'))).body.bank.Bank_ID;
    alexBankId = (await request(app).post('/bloodbanks').set(KEY).send(bankBody('Alex Bank', 'alex@test.com', 'Alexandria'))).body.bank.Bank_ID;
});

test('notifications: a donor sees only their own, with the request status, and can mark them read', async () => {
    const created = await request(app).post('/donation-requests').set('Authorization', tokenA)
        .send({Bank_ID: cairoBankId, Anemia_Status: false, Weight: false, Blood_Group: 'A+'});
    const requestId = created.body.request.Request_ID;
    await DonationRequest.update({Status: 2}, {where: {Request_ID: requestId}});

    await Notification.create({Donor_ID: idA, Request_ID: requestId, Message: 'Your request was approved', CreatedAt: new Date()});
    await Notification.create({Donor_ID: idA, Message: 'Thank you for registering', CreatedAt: new Date()});
    await Notification.create({Donor_ID: idB, Message: 'Only for B', CreatedAt: new Date()});

    const inbox = await request(app).get('/notifications').set('Authorization', tokenA);
    assert.equal(inbox.status, 200);
    assert.equal(inbox.body.unreadCount, 2);
    const statuses = inbox.body.notifications.map((n) => n.status).sort();
    assert.deepEqual(statuses, ['approved', 'unknown']);
    assert.ok(inbox.body.notifications.every((n) => n.Message !== 'Only for B'));

    const all = await request(app).get('/notifications/all').set('Authorization', tokenA);
    assert.equal(all.body.notifications.length, 2);

    assert.equal((await request(app).put('/notifications/read').set('Authorization', tokenA)).status, 200);
    assert.equal((await request(app).get('/notifications').set('Authorization', tokenA)).body.unreadCount, 0);
    assert.equal((await request(app).get('/notifications/all').set('Authorization', tokenA)).body.notifications.length, 2);
    assert.equal((await request(app).get('/notifications').set('Authorization', tokenB)).body.unreadCount, 1);
});

test('FCM token: required, and saved on the donor', async () => {
    const missing = await request(app).put('/profile/fcm-token').set('Authorization', tokenA).send({});
    assert.equal(missing.status, 400);
    const saved = await request(app).put('/profile/fcm-token').set('Authorization', tokenA).send({fcm_token: 'device-token-A'});
    assert.equal(saved.status, 200);
    assert.equal((await Donor.findByPk(idA)).FCM_Token, 'device-token-A');
});

test('push notifications: sent to the donor device, with clear errors otherwise', async () => {
    const unknown = await request(app).post('/notifications/push').set(KEY).send({donor_id: 99999, message: 'hi'});
    assert.equal(unknown.status, 404);

    const noToken = await request(app).post('/notifications/push').set(KEY).send({donor_id: idB, message: 'hi'});
    assert.equal(noToken.status, 400);

    const ok = await request(app).post('/notifications/push').set(KEY).send({donor_id: idA, message: 'We need your blood type'});
    assert.equal(ok.status, 200);
    assert.equal(sentMessages.length, 1);
    assert.equal(sentMessages[0].token, 'device-token-A');
    assert.equal(sentMessages[0].notification.body, 'We need your blood type');

    failSending = true;
    const failed = await request(app).post('/notifications/push').set(KEY).send({donor_id: idA, message: 'hi'});
    failSending = false;
    assert.equal(failed.status, 500);
    assert.deepEqual(Object.keys(failed.body), ['message']);
});

test('blood banks: passwords are never returned and listings can be filtered', async () => {
    const all = await request(app).get('/bloodbanks').set('Authorization', tokenA);
    assert.equal(all.status, 200);
    assert.equal(all.body.length, 2);
    assert.ok(all.body.every((bank) => bank.Password === undefined));

    const alex = await request(app).get('/bloodbanks?governorate=Alexandria').set('Authorization', tokenA);
    assert.deepEqual(alex.body.map((bank) => bank.Bank_Name), ['Alex Bank']);

    const single = await request(app).get(`/bloodbanks/${cairoBankId}`).set('Authorization', tokenA);
    assert.equal(single.body.Password, undefined);

    const governorates = await request(app).get('/bloodbanks/governorates').set('Authorization', tokenA);
    assert.deepEqual(governorates.body.sort(), ['Alexandria', 'Cairo']);
});

test('blood banks: update ignores the ID, unknown banks give 404, delete removes the bank', async () => {
    const update = await request(app).put(`/bloodbanks/${alexBankId}`).set(KEY).send({Bank_Name: 'Alex Central', Bank_ID: 999});
    assert.equal(update.status, 200);
    const after = await request(app).get(`/bloodbanks/${alexBankId}`).set('Authorization', tokenA);
    assert.equal(after.body.Bank_Name, 'Alex Central');
    assert.equal(after.body.Bank_ID, alexBankId);

    assert.equal((await request(app).put('/bloodbanks/99999').set(KEY).send({Bank_Name: 'x'})).status, 404);
    assert.equal((await request(app).put(`/bloodbanks/${alexBankId}`).set('Authorization', tokenA).send({Bank_Name: 'x'})).status, 401);

    assert.equal((await request(app).delete(`/bloodbanks/${alexBankId}`).set(KEY)).status, 200);
    assert.equal((await request(app).get(`/bloodbanks/${alexBankId}`).set('Authorization', tokenA)).status, 404);
});

test('donation requests: unhealthy donors, anemia and unknown banks are rejected', async () => {
    const valid = {Bank_ID: cairoBankId, Anemia_Status: false, Weight: false, Blood_Group: 'O+'};

    await Donor.update({Is_Healthy: false}, {where: {Donor_ID: idB}});
    assert.equal((await request(app).post('/donation-requests').set('Authorization', tokenB).send(valid)).status, 400);
    await Donor.update({Is_Healthy: true}, {where: {Donor_ID: idB}});

    assert.equal((await request(app).post('/donation-requests').set('Authorization', tokenB).send({...valid, Anemia_Status: true})).status, 400);
    assert.equal((await request(app).post('/donation-requests').set('Authorization', tokenB).send({...valid, Bank_ID: 99999})).status, 404);

    assert.equal((await request(app).post('/donation-requests').set('Authorization', tokenB).send(valid)).status, 201);
    const mine = await request(app).get('/donation-requests').set('Authorization', tokenB);
    assert.equal(mine.body.length, 1);
    assert.equal(mine.body[0].Status, 'pending');
    assert.equal(mine.body[0].Donor_ID, idB);
});

test('login and registration are rate limited per IP', async () => {
    const statuses = [];
    for (let i = 0; i < 40; i++) {
        statuses.push((await request(app).post('/auth/login').send({})).status);
    }
    assert.ok(statuses.includes(429), 'expected a 429 after too many attempts');
    assert.equal(statuses[statuses.length - 1], 429);
    assert.equal(statuses[0], 400);
});
