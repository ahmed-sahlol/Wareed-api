const Donor = require('../models/Donor');
const jwt = require('jsonwebtoken');
const SECRET = 'warid_secret';

const validateNationalId = (Nationalid) => {
    if (!Nationalid) return 'الرقم القومي مطلوب!';
    if (Nationalid.length !== 14) return 'الرقم القومي لازم يكون 14 رقم!';
    if (!/^\d+$/.test(Nationalid)) return 'الرقم القومي أرقام بس!';
    if (!['2', '3'].includes(Nationalid[0])) return 'الرقم القومي غلط!';
    return null;
};

const register = async (req, res, next) => {
    try {
        const {Name, Nationalid, Gender, Governorate, PhoneNumber} = req.body;
        const nationalIdError = validateNationalId(Nationalid);
        if (nationalIdError) return res.status(400).json({message: nationalIdError});
        const find = await Donor.findOne({where: {Nationalid}});
        if (find) return res.status(400).json({message: 'مسجل من قبل'});
        const donor = await Donor.create({Name, Nationalid, Gender, Governorate, PhoneNumber});
        res.status(201).json({message: 'تم التسسجيل', donor});
    } catch (err) {
        res.status(500).json({error: err.message});
    }
}

const login = async (req, res, next) => {
    try {
        const {Nationalid} = req.body;
        const nationalIdError = validateNationalId(Nationalid);
        if (nationalIdError) return res.status(400).json({message: nationalIdError});
        console.log(Nationalid);
        console.log(Nationalid.length);
        const donor = await Donor.findOne({where: {Nationalid}});
        if (!donor) return res.status(400).json({message: 'مش موجود!'});
        const token = jwt.sign({id: donor.Donorid}, SECRET, {expiresIn: '7d'});
        res.status(200).json({message: 'تم الدخول!', token});
    } catch (err) {
        res.status(500).json({error: err.message});
    }
}
module.exports = {register, login};