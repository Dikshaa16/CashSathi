const express = require('express');
const router = express.Router();
const investController = require('../controllers/investController');
const { authenticateToken } = require('../middleware/auth');

router.get('/portfolio', authenticateToken, investController.getPortfolio);
router.get('/funds', authenticateToken, investController.getFunds);
router.post('/buy', authenticateToken, investController.buyFund);
router.post('/roundup/toggle', authenticateToken, investController.toggleRoundup);
router.get('/streak', authenticateToken, investController.getStreak);

module.exports = router;
