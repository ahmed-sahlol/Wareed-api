const express = require('express');
const router = express.Router();
const bloodBankController = require('../controllers/bloodBank');
const auth = require('../middleware/auth');
const serviceKey = require('../middleware/serviceKey');

router.get('/governorates', auth, bloodBankController.getGovernorates);
router.get('/emergency', auth, bloodBankController.getEmergencyBanks);
router.get('/', auth, bloodBankController.getAllBanks);
router.get('/:id', auth, bloodBankController.getBankById);
router.post('/', serviceKey, bloodBankController.createBank);
router.put('/:id', serviceKey, bloodBankController.updateBank);
router.delete('/:id', serviceKey, bloodBankController.deleteBank);

module.exports = router;