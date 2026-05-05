const Donor = require('../models/Donor');

const getProfile = async (req, res, next) => {
    try {
        const id = req.donor.id;
        const me = await Donor.findByPk(id);
        if (!me) return res.status(404).json({message: 'مش موجود!'});
        res.status(200).json(me);
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

const updateProfile = async (req, res, next) => {
    try {
        const id = req.donor.id;
        await Donor.update(req.body, {where: {Donor_ID: id}});
        res.status(200).json({message: 'تم التعديل!'});
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

const saveFcmToken = async (req, res) => {
    try {
        const id = req.donor.id;
        const {fcm_token} = req.body;
        if (!fcm_token) return res.status(400).json({message: 'الـ token مطلوب!'});
        await Donor.update({FCM_Token: fcm_token}, {where: {Donor_ID: id}});
        res.status(200).json({message: 'تم الحفظ!'});
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

module.exports = {getProfile, updateProfile, saveFcmToken};