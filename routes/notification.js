const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification');
const auth = require('../middleware/auth');
const serviceKey = require('../middleware/serviceKey');

router.get('/all', auth, notificationController.getAllNotifications);
router.get('/', auth, notificationController.getNotifications);
router.put('/read', auth, notificationController.markAsRead);
router.post('/push', serviceKey, notificationController.sendPushNotification);

module.exports = router;