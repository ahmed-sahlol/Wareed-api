const Donor = require('../models/Donor');
const {sendError} = require('../utils/errors');
const {pick} = require('../utils/pick');

const EDITABLE_FIELDS = ['Full_Name', 'Gender', 'Phone', 'Birth_Date', 'Email', 'Blood_Group', 'Governorate'];
const isSelf = (req) => String(req.donor.id) === String(req.params.id);

const getAllDonors = async (req, res) => {
    try {
        const donors = await Donor.findAll();
        res.status(200).json(donors);
    } catch (err) {
        sendError(res, err);
    }
};

const getDonorById = async (req, res) => {
    try {
        if (!isSelf(req)) return res.status(403).json({message: 'مش مسموح!'});
        const donor = await Donor.findByPk(req.params.id);
        if (!donor) return res.status(404).json({message: 'مش موجود!'});
        res.status(200).json(donor);
    } catch (err) {
        sendError(res, err);
    }
};

const updateDonor = async (req, res) => {
    try {
        if (!isSelf(req)) return res.status(403).json({message: 'مش مسموح!'});
        await Donor.update(pick(req.body, EDITABLE_FIELDS), {where: {Donor_ID: req.params.id}});
        res.status(200).json({message: 'تم التعديل!'});
    } catch (err) {
        sendError(res, err);
    }
};

const deleteDonor = async (req, res) => {
    try {
        if (!isSelf(req)) return res.status(403).json({message: 'مش مسموح!'});
        const donor = await Donor.findByPk(req.params.id);
        if (!donor) return res.status(404).json({message: 'مش موجود!'});
        await Donor.destroy({where: {Donor_ID: req.params.id}});
        res.status(200).json({message: 'تم الحذف!'});
    } catch (err) {
        sendError(res, err);
    }
};

module.exports = {getAllDonors, getDonorById, updateDonor, deleteDonor};