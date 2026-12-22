const express = require('express');
const router = express.Router();
const donorController = require('../controllers/donor');
const auth = require('../middleware/auth');
const serviceKey = require('../middleware/serviceKey');

router.get('/', serviceKey, donorController.getAllDonors);
router.get('/:id', auth, donorController.getDonorById);
router.put('/:id', auth, donorController.updateDonor);
router.delete('/:id', auth, donorController.deleteDonor);

module.exports = router;