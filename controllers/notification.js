const Notification = require('../models/Notification');
const DonationRequest = require('../models/DonationRequest');

const statusMap = {1: 'pending', 2: 'approved', 3: 'rejected', 4: 'completed'};

const getNotifications = async (req, res) => {
    try {
        const Donor_ID = req.donor.id;
        const notifications = await Notification.findAll({where: {Donor_ID}, order: [['CreatedAt', 'DESC']]});
        const unread = notifications.filter(n => !n.IsRead);
        const requests = await DonationRequest.findAll({where: {Donor_ID}});
        const mappedNotifications = unread.map(n => ({
            ...n.toJSON(),
            status: requests.length > 0 ? statusMap[requests[requests.length - 1].Status] || 'unknown' : 'unknown'
        }));
        res.status(200).json({unreadCount: unread.length, notifications: mappedNotifications});
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

const getAllNotifications = async (req, res) => {
    try {
        const Donor_ID = req.donor.id;
        const notifications = await Notification.findAll({where: {Donor_ID}, order: [['CreatedAt', 'DESC']]});
        const requests = await DonationRequest.findAll({where: {Donor_ID}});
        const mappedNotifications = notifications.map(n => ({
            ...n.toJSON(),
            status: requests.length > 0 ? statusMap[requests[requests.length - 1].Status] || 'unknown' : 'unknown'
        }));
        res.status(200).json({notifications: mappedNotifications});
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

const markAsRead = async (req, res) => {
    try {
        const Donor_ID = req.donor.id;
        await Notification.update({IsRead: true}, {where: {Donor_ID}});
        res.status(200).json({message: 'تم تحديث الإشعارات!'});
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

module.exports = {getNotifications, getAllNotifications, markAsRead};