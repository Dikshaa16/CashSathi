const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const smartAIService = require('../services/smartAIService');

const router = express.Router();

/**
 * POST /api/smartai/chat
 * Get AI response with full user context
 */
router.post('/chat', authenticateToken, async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message is required' });
    }

    console.log(`Smart AI request from user ${req.user.userId}: "${message}"`);

    const result = await smartAIService.generateSmartResponse(req.user.userId, message);

    res.json({
      message: result.response,
      context: result.context,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Smart AI error:', error);
    res.status(500).json({ 
      error: 'Failed to generate AI response',
      message: error.message 
    });
  }
});

/**
 * GET /api/smartai/context
 * Get user's financial context (for debugging)
 */
router.get('/context', authenticateToken, async (req, res) => {
  try {
    const context = await smartAIService.getUserContext(req.user.userId);
    res.json(context);
  } catch (error) {
    console.error('Context fetch error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch context',
      message: error.message 
    });
  }
});

module.exports = router;
