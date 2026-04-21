const express = require('express');
const router = express.Router();
const referralController = require('../controllers/referralController');
const { authenticateToken } = require('../middleware/auth');

router.post('/apply', authenticateToken, referralController.applyReferralCode);
router.get('/my-referrals', authenticateToken, referralController.getMyReferrals);
router.get('/my-code', authenticateToken, referralController.getMyReferralCode);

module.exports = router;
