const Donor = require('../models/Donor');
const jwt = require('jsonwebtoken');
const SECRET = 'warid_secret';

const register = async (req, res, next) => {
    try {
        const {Name, Nationalid, Gender, Governorate, PhoneNumber} = req.body;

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
        const Nationalid = req.body;
        const donor = await Donor.findOne({where: Nationalid});
        if (!donor) return res.status(400).json({message: 'مش موجود!'});
        const token = jwt.sign({id: donor.Donorid}, SECRET, {expiresIn: '7d'});
        res.status(200).json({message: 'تم الدخول!', token});
    } catch (err) {
        res.status(500).json({error: err.message});
    }
}
module.exports = { register, login };