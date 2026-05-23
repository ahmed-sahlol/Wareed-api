const DonationRequest = require('../models/DonationRequest');
const Donor = require('../models/Donor');
const BloodBank = require('../models/BloodBank');
const Notification = require('../models/Notification');

const statusMap = {1: 'pending', 2: 'approved', 3: 'rejected', 4: 'completed'};
const bloodGroupMap = {'A+': 1, 'A-': 2, 'B+': 3, 'B-': 4, 'AB+': 5, 'AB-': 6, 'O+': 7, 'O-': 8, 'Unknown': 0};

const createRequest = async (req, res) => {
    try {
        const Donor_ID = req.donor.id;
        const {Bank_ID, Anemia_Status, Weight, ChronicDiseases, Medications, Blood_Group} = req.body;
        const donor = await Donor.findByPk(Donor_ID);
        if (!donor) return res.status(404).json({message: 'المتبرع مش موجود!'});

        const bank = await BloodBank.findByPk(Bank_ID);
        if (!bank) return res.status(404).json({message: 'البنك مش موجود!'});

        const lastRequest = await DonationRequest.findOne({
            where: {Donor_ID, Status: 4}, order: [['Request_Date', 'DESC']]
        });

        if (lastRequest) {
            const lastDate = new Date(lastRequest.Request_Date);
            const now = new Date();
            const diffDays = (now - lastDate) / (1000 * 60 * 60 * 24);
            if (diffDays < 90) return res.status(200).json({message: 'لا يمكن التبرع الآن، يجب الانتظار 3 شهور بين كل عملية تبرع'});
        }

        if (!donor.Is_Healthy) return res.status(200).json({message: 'طلب مرفوض بسبب مرض سابق برجاء العوده للمستفشي'});
        if (Weight < 50) return res.status(200).json({message: 'طلب مرفوض بسبب نقص الوزن'});
        if (Anemia_Status) return res.status(200).json({message: 'طلب مرفوض بسبب الانيميا'});

        const request = await DonationRequest.create({
            Donor_ID,
            Bank_ID,
            Donation_Type: 'Voluntary',
            Anemia_Status: Anemia_Status ? true : false,
            Weight: Weight < 50,
            ChronicDiseases: (ChronicDiseases === 'لا' ? false : true),
            Medications,
            Blood_Group: bloodGroupMap[Blood_Group],
            Request_Origin: bank.Location,
            Request_Date: new Date(),
            Status: 1
        });
        res.status(201).json({message: 'تم إرسال الطلب!', request});
    } catch (err) {
        res.status(500).json({
            message: err.message, name: err.name, stack: err.stack, sql: err.sql, original: err.parent
        });
    }
};

const getMyRequests = async (req, res) => {
    try {
        const Donor_ID = req.donor.id;
        const requests = await DonationRequest.findAll({
            where: {Donor_ID}, include: [{model: BloodBank, attributes: ['Bank_Name', 'Location']}]
        });
        const mappedRequests = requests.map(r => ({...r.toJSON(), Status: statusMap[r.Status] || 'unknown'}));
        res.status(200).json(mappedRequests);
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

const getRequestById = async (req, res) => {
    try {
        const request = await DonationRequest.findByPk(req.params.id);
        if (!request) return res.status(404).json({message: 'مش موجود!'});
        const mappedRequest = {...request.toJSON(), Status: statusMap[request.Status] || 'unknown'};
        res.status(200).json(mappedRequest);
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

module.exports = {createRequest, getMyRequests, getRequestById};