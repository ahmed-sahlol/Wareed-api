const BloodBank = require('../models/BloodBank');
const InventorySummary = require('../models/InventorySummary');
const {Sequelize, Op} = require('sequelize');
const {sendError} = require('../utils/errors');
const {pick} = require('../utils/pick');

const EDITABLE_FIELDS = ['Bank_Name', 'Location', 'Phone', 'Email', 'Governorate', 'Username', 'Password', 'Type', 'IsEmergency'];

const bloodGroupMap = {
    0: 'Unknown', 1: 'A+', 2: 'A-', 3: 'B+', 4: 'B-', 5: 'AB+', 6: 'AB-', 7: 'O+', 8: 'O-'
};

const getAllBanks = async (req, res) => {
    try {
        const {governorate} = req.query;
        const where = governorate ? {Governorate: governorate} : {};
        const banks = await BloodBank.findAll({where, attributes: {exclude: ['Password']}});
        res.status(200).json(banks);
    } catch (err) {
        sendError(res, err);
    }
};

const getGovernorates = async (req, res) => {
    try {
        const governorates = await BloodBank.findAll({attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('Governorate')), 'Governorate']],});
        res.status(200).json(governorates.map(b => b.Governorate));
    } catch (err) {
        sendError(res, err);
    }
};

const getBankById = async (req, res) => {
    try {
        const bank = await BloodBank.findByPk(req.params.id, {attributes: {exclude: ['Password']}});
        if (!bank) return res.status(404).json({message: 'مش موجود!'});
        res.status(200).json(bank);
    } catch (err) {
        sendError(res, err);
    }
};

const createBank = async (req, res) => {
    try {
        const {Bank_Name, Location, Phone, Email, Governorate, Password, Username} = req.body;
        const bank = await BloodBank.create({
            Bank_Name, Location, Phone, Email, Governorate, Password, Username, IsEmergency: 0, Type: 0
        });
        res.status(201).json({message: 'تم الإضافة!', bank});
    } catch (err) {
        sendError(res, err);
    }
};

const updateBank = async (req, res) => {
    try {
        const bank = await BloodBank.findByPk(req.params.id);
        if (!bank) return res.status(404).json({message: 'مش موجود!'});
        await BloodBank.update(pick(req.body, EDITABLE_FIELDS), {where: {Bank_ID: req.params.id}});
        res.status(200).json({message: 'تم التعديل!'});
    } catch (err) {
        sendError(res, err);
    }
};

const deleteBank = async (req, res) => {
    try {
        const bank = await BloodBank.findByPk(req.params.id);
        if (!bank) return res.status(404).json({message: 'مش موجود!'});
        await BloodBank.destroy({where: {Bank_ID: req.params.id}});
        res.status(200).json({message: 'تم الحذف!'});
    } catch (err) {
        sendError(res, err);
    }
};

const getEmergencyBanks = async (req, res) => {
    try {
        const {governorate} = req.query;
        const whereBank = governorate ? {Governorate: governorate} : {};
        const total = await InventorySummary.findAll({
            where: Sequelize.literal('CurrentCount < AlertThreshold'), include: [{
                model: BloodBank,
                where: whereBank,
                attributes: ['Bank_ID', 'Bank_Name', 'Governorate', 'Location', 'Phone']
            }]
        });
        const curr = {};
        for (const item of total) {
            const id = item.Bank_ID;
            if (!curr[id]) {
                curr[id] = {
                    Bank_ID: id,
                    Bank_Name: item.BloodBank.Bank_Name,
                    Governorate: item.BloodBank.Governorate,
                    Location: item.BloodBank.Location,
                    Phone: item.BloodBank.Phone,
                    needed_blood_groups: []
                };
            }
            const group = bloodGroupMap[item.Blood_Group];
            if (group && group !== 'Unknown' && !curr[id].needed_blood_groups.includes(group)) curr[id].needed_blood_groups.push(group);
        }
        res.status(200).json(Object.values(curr));
    } catch (err) {
        sendError(res, err);
    }
};

module.exports = {getAllBanks, getBankById, createBank, updateBank, deleteBank, getGovernorates, getEmergencyBanks};