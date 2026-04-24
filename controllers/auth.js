const Donor = require('../models/Donor');
const jwt = require('jsonwebtoken');
const SECRET = 'warid_secret';

const validateNationalId = (National_ID) => {
    if (!National_ID) return 'الرقم القومي مطلوب!';
    if (National_ID.length !== 14) return 'الرقم القومي لازم يكون 14 رقم!';
    if (!/^\d+$/.test(National_ID)) return 'الرقم القومي أرقام بس!';
    if (!['2', '3'].includes(National_ID[0])) return 'الرقم القومي غلط!';
    return null;
};

const register = async (req, res) => {
    try {
        const {Full_Name, National_ID, Gender, Phone, Birth_Date, Governorate, Email} = req.body;
        const nationalIdError = validateNationalId(National_ID);
        if (nationalIdError) return res.status(400).json({message: nationalIdError});
        const find = await Donor.findOne({where: {National_ID}});
        if (find) return res.status(400).json({message: 'مسجل من قبل!'});
        const donor = await Donor.create({
            Full_Name, National_ID, Gender, Phone, Birth_Date, Governorate, Email, Is_Healthy: true, IsBlocked: false
        });
        res.status(201).json({message: 'تم التسجيل!', donor});
    } catch (err) {
        console.log('Error:', JSON.stringify(err, null, 2));
        res.status(500).json({
            error: err.message, sql: err.sql, original: err.parent?.message
        });
    }
};
const login = async (req, res, next) => {
    try {
        const {National_ID} = req.body;
        const nationalIdError = validateNationalId(National_ID);
        if (nationalIdError) return res.status(400).json({message: nationalIdError});
        const donor = await Donor.findOne({where: {National_ID}});
        if (!donor) return res.status(400).json({message: 'مش موجود!'});
        const token = jwt.sign({id: donor.Donor_ID}, SECRET, {expiresIn: '7d'});
        res.status(200).json({message: 'تم الدخول!', token});
    } catch (err) {
        res.status(500).json({error: err.message});
    }
}
module.exports = {register, login};