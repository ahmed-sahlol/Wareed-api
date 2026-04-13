const express = require('express');
const router = express.Router();
const donationRequestController = require('../controllers/donationRequest');
const auth = require('../middleware/auth');

router.post('/', auth, donationRequestController.createRequest);
router.get('/', auth, donationRequestController.getMyRequests);
router.get('/:id', auth, donationRequestController.getRequestById);
router.put('/:id/status', auth, donationRequestController.updateRequestStatus);

module.exports = router;