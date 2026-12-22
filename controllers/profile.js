const Donor = require('../models/Donor');
const {sendError} = require('../utils/errors');
const {pick} = require('../utils/pick');

const EDITABLE_FIELDS = ['Full_Name', 'Gender', 'Phone', 'Birth_Date', 'Email', 'Blood_Group', 'Governorate'];

const getProfile = async (req, res, next) => {
    try {
        const id = req.donor.id;
        const me = await Donor.findByPk(id);
        if (!me) return res.status(404).json({message: 'مش موجود!'});
        res.status(200).json(me);
    } catch (err) {
        sendError(res, err);
    }
};

const updateProfile = async (req, res, next) => {
    try {
        const id = req.donor.id;
        await Donor.update(pick(req.body, EDITABLE_FIELDS), {where: {Donor_ID: id}});
        res.status(200).json({message: 'تم التعديل!'});
    } catch (err) {
        sendError(res, err);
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
        sendError(res, err);
    }
};

module.exports = {getProfile, updateProfile, saveFcmToken};