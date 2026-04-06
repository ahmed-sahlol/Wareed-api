const BloodBank = require('../models/BloodBank');

const getAllBanks = async (req, res) => {
    try {
        const {governorate} = req.query;
        const where = governorate ? {Location: governorate} : {};
        const banks = await BloodBank.findAll({where, attributes: {exclude: ['Password']}});
        res.status(200).json(banks);
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

const getGovernorates = async (req, res, next) => {
    try {
        const governorates = await BloodBank.findAll({attributes: ['Location'], group: ['Location'],});
        res.status(200).json(governorates.map(b => b.Location));
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

const getBankById = async (req, res) => {
    try {
        const bank = await BloodBank.findByPk(req.params.id, {attributes: {exclude: ['Password']}});
        if (!bank) return res.status(404).json({message: 'مش موجود!'});
        res.status(200).json(bank);
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

const createBank = async (req, res) => {
    try {
        const bank = await BloodBank.create(req.body);
        res.status(201).json({message: 'تم الإضافة!', bank});
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

const updateBank = async (req, res) => {
    try {
        const bank = await BloodBank.findByPk(req.params.id);
        if (!bank) return res.status(404).json({message: 'مش موجود!'});
        await BloodBank.update(req.body, {where: {Bank_ID: req.params.id}});
        res.status(200).json({message: 'تم التعديل!'});
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

const deleteBank = async (req, res) => {
    try {
        const bank = await BloodBank.findByPk(req.params.id);
        if (!bank) return res.status(404).json({message: 'مش موجود!'});
        await BloodBank.destroy({where: {Bank_ID: req.params.id}});
        res.status(200).json({message: 'تم الحذف!'});
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

module.exports = {getAllBanks, getBankById, createBank, updateBank, deleteBank, getGovernorates};