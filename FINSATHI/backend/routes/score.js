const express = require('express');
const router = express.Router();
const scoreController = require('../controllers/scoreController');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, scoreController.getScore);
router.get('/breakdown', authenticateToken, scoreController.getScoreBreakdown);
router.post('/refresh', authenticateToken, scoreController.refreshScore);

module.exports = router;
