const express = require('express');
const router = express.Router();
const squadController = require('../controllers/squadController');
const { authenticateToken } = require('../middleware/auth');

router.get('/my-squads', authenticateToken, squadController.getMySquads);
router.post('/create', authenticateToken, squadController.createSquad);
router.post('/contribute', authenticateToken, squadController.contribute);
router.get('/:id', authenticateToken, squadController.getSquadById);

module.exports = router;
