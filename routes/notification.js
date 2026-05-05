const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification');
const auth = require('../middleware/auth');

router.get('/all', auth, notificationController.getAllNotifications);
router.get('/', auth, notificationController.getNotifications);
router.put('/read', auth, notificationController.markAsRead);
router.post('/push', notificationController.sendPushNotification);

module.exports = router;