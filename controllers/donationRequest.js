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
        let ok = 'approved';
        if (Anemia_Status || Weight < 50) ok = 'rejected';
        const request = await DonationRequest.create({
            Donor_ID,
            Bank_ID,
            Donation_Type: 'whole blood',
            Anemia_Status,
            Weight,
            ChronicDiseases,
            Medications,
            Blood_Group,
            Request_Origin: bank.Location,
            Request_Date: new Date(),
            Status: ok
        });
        let Message = '';
        if (ok !== "pending") {
            if (Anemia_Status) Message = `انت مصاب بالانيميا برجاء العوده الي طبيبك`;
            else Message = `انت مصاب بالنحافه برجاء العوده الي طبيبك`;
        } else Message = 'تم قبول طلبك و سيتم التواصل'
        await Notification.create({Donor_ID: Donor_ID, Message, IsRead: false});
        res.status(201).json({message: 'تم إرسال الطلب!', request});
    } catch (err) {
        res.status(500).json({error: err.message});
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