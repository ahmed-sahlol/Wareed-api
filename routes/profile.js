const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profile');
const auth = require('../middleware/auth');

router.get('/', auth, profileController.getProfile);
router.put('/fcm-token', auth, profileController.saveFcmToken);
router.put('/', auth, profileController.updateProfile);

module.exports = router;