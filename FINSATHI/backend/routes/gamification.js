const express = require('express');
const router = express.Router();
const gamificationController = require('../controllers/gamificationController');
const { authenticateToken } = require('../middleware/auth');

router.get('/achievements', authenticateToken, gamificationController.getAllAchievements);
router.get('/stats', authenticateToken, gamificationController.getGamificationStats);
router.post('/unlock', authenticateToken, gamificationController.unlockAchievement);

module.exports = router;
