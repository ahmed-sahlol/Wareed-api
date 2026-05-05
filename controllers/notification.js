const Notification = require('../models/Notification');
const DonationRequest = require('../models/DonationRequest');
const admin = require('../firebase');
const Donor = require('../models/Donor');

const statusMap = {1: 'pending', 2: 'approved', 3: 'rejected', 4: 'completed'};

const getNotifications = async (req, res) => {
    try {
        const Donor_ID = req.donor.id;
        const notifications = await Notification.findAll({where: {Donor_ID}, order: [['CreatedAt', 'DESC']]});
        const unread = notifications.filter(n => !n.IsRead);
        const mappedNotifications = await Promise.all(unread.map(async (n) => {
            const request = n.Request_ID ? await DonationRequest.findByPk(n.Request_ID) : null;
            return {...n.toJSON(), status: request ? statusMap[request.Status] || 'unknown' : 'unknown'};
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
        const mappedNotifications = await Promise.all(notifications.map(async (n) => {
            const request = n.Request_ID ? await DonationRequest.findByPk(n.Request_ID) : null;
            return {
                ...n.toJSON(), status: request ? statusMap[request.Status] || 'unknown' : 'unknown'
            };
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

const sendPushNotification = async (req, res) => {
    try {
        const {donor_id, message} = req.body;
        const donor = await Donor.findByPk(donor_id);
        if (!donor) return res.status(404).json({message: 'المتبرع مش موجود!'});
        if (!donor.FCM_Token) return res.status(400).json({message: 'مفيش token!'});
        await admin.messaging().send({token: donor.FCM_Token, notification: {title: 'وريد', body: message}});
        res.status(200).json({message: 'تم إرسال الإشعار!'});
    } catch (err) {
        res.status(500).json({error: err.message});
    }
};

module.exports = {getNotifications, getAllNotifications, markAsRead, sendPushNotification};