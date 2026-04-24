const DonationRequest = require('../models/DonationRequest');
const Donor = require('../models/Donor');
const BloodBank = require('../models/BloodBank');
const Notification = require('../models/Notification');

const createRequest = async (req, res) => {
    try {
        const Donor_ID = req.donor.id;
        const {Bank_ID, Anemia_Status, Weight, ChronicDiseases, Medications, Blood_Group} = req.body;
        const donor = await Donor.findByPk(Donor_ID);
        if (!donor) return res.status(404).json({message: 'المتبرع مش موجود!'});
        const bank = await BloodBank.findByPk(Bank_ID);
        if (!bank) return res.status(404).json({message: 'البنك مش موجود!'});
        const request = await DonationRequest.create({
            Donor_ID,
            Bank_ID,
            Donation_Type: 'whole blood',
            Anemia_Status,
            Weight: Weight <= 50,
            ChronicDiseases: ChronicDiseases.length > 0,
            Medications,
            Blood_Group,
            Request_Origin: bank.Location,
            Request_Date: new Date(),
            Status: 'pending'
        });
        res.status(201).json({message: 'تم إرسال الطلب!', request});
    } catch (err) {
        res.status(500).json({
            message: err.message,
            name: err.name,
            stack: err.stack,
            sql: err.sql,
            original: err.parent
        });
    }
};

const getMyRequests = async (req, res) => {
    try {
        const Donor_ID = req.donor.id;
        const requests = await DonationRequest.findAll({
            where: {Donor_ID}, include: [{model: BloodBank, attributes: ['Bank_Name', 'Location']}]
        });
        res.status(200).json(requests);
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

const getRequestById = async (req, res) => {
    try {
        const request = await DonationRequest.findByPk(req.params.id);
        if (!request) return res.status(404).json({message: 'مش موجود!'});
        res.status(200).json(request);
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

module.exports = {createRequest, getMyRequests, getRequestById};