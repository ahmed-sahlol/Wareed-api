const Notification = require('../models/Notification');

const getNotifications = async (req, res) => {
    try {
        const Donor_ID = req.donor.id;
        const notifications = await Notification.findAll({where: {Donor_ID}, order: [['createdAt', 'DESC']]});
        const unread = notifications.filter(n => !n.IsRead);
        res.status(200).json({unreadCount: unread.length, notifications: unread});
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

const getAllNotifications = async (req, res) => {
    try {
        const Donor_ID = req.donor.id;
        const notifications = await Notification.findAll({where: {Donor_ID}, order: [['createdAt', 'DESC']]});
        res.status(200).json({notifications: notifications});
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