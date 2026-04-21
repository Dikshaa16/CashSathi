const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const accountAggregatorService = require('../services/accountAggregatorService');

const router = express.Router();

/**
 * POST /api/banklink/initiate
 * Initiate bank account linking
 */
router.post('/initiate', authenticateToken, async (req, res) => {
  try {
    const { mobileNumber } = req.body;

    if (!mobileNumber) {
      return res.status(400).json({ error: 'Mobile number is required' });
    }

    const result = await accountAggregatorService.initiateAccountLinking(
      req.user.userId,
      mobileNumber
    );

    res.json(result);

  } catch (error) {
    console.error('Bank link initiate error:', error);
    res.status(500).json({ 
      error: 'Failed to initiate bank linking',
      message: error.message 
    });
  }
});

/**
 * GET /api/banklink/consent/:consentHandle
 * Check consent status
 */
router.get('/consent/:consentHandle', authenticateToken, async (req, res) => {
  try {
    const { consentHandle } = req.params;

    const result = await accountAggregatorService.checkConsentStatus(consentHandle);

    res.json(result);

  } catch (error) {
    console.error('Consent status error:', error);
    res.status(500).json({ 
      error: 'Failed to check consent status',
      message: error.message 
    });
  }
});

/**
 * POST /api/banklink/fetch
 * Fetch account data after consent approval
 */
router.post('/fetch', authenticateToken, async (req, res) => {
  try {
    const { consentId } = req.body;

    if (!consentId) {
      return res.status(400).json({ error: 'Consent ID is required' });
    }

    const result = await accountAggregatorService.fetchAccountData(
      req.user.userId,
      consentId
    );

    res.json(result);

  } catch (error) {
    console.error('Fetch account data error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch account data',
      message: error.message 
    });
  }
});

/**
 * POST /api/banklink/sync
 * Quick sync - fetch latest data
 */
router.post('/sync', authenticateToken, async (req, res) => {
  try {
    // For demo, just fetch demo data
    const result = await accountAggregatorService.fetchAccountData(
      req.user.userId,
      'DEMO-CONSENT'
    );

    res.json(result);

  } catch (error) {
    console.error('Sync error:', error);
    res.status(500).json({ 
      error: 'Failed to sync bank data',
      message: error.message 
    });
  }
});

module.exports = router;
