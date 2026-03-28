const Donor = require('../models/Donor');

const getAllDonors = async (req, res) => {
    try {
        const donors = await Donor.findAll();
        res.status(200).json(donors);
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

const getDonorById = async (req, res) => {
    try {
        const donor = await Donor.findByPk(req.params.id);
        if (!donor) return res.status(404).json({message: 'مش موجود!'});
        res.status(200).json(donor);
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

const updateDonor = async (req, res) => {
    try {
        await Donor.update(req.body, {where: {Donor_ID: req.params.id}});
        res.status(200).json({message: 'تم التعديل!'});
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

const deleteDonor = async (req, res) => {
    try {
        const donor = await Donor.findByPk(req.params.id);
        if (!donor) return res.status(404).json({message: 'مش موجود!'});
        await Donor.destroy({where: {Donor_ID: req.params.id}});
        res.status(200).json({message: 'تم الحذف!'});
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

module.exports = {getAllDonors, getDonorById, updateDonor, deleteDonor};