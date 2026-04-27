const express = require('express');
const router = express.Router();
const bloodBankController = require('../controllers/bloodBank');
const auth = require('../middleware/auth');

router.get('/governorates', auth, bloodBankController.getGovernorates);
router.get('/emergency', auth, bloodBankController.getEmergencyBanks);
router.get('/', auth, bloodBankController.getAllBanks);
router.get('/:id', auth, bloodBankController.getBankById);
router.post('/', auth, bloodBankController.createBank);
router.put('/:id', auth, bloodBankController.updateBank);
router.delete('/:id', auth, bloodBankController.deleteBank);

module.exports = router;