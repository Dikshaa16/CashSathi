const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { User, Transaction } = require('../models');

// Verify UPI ID format
const isValidUPI = (upiId) => {
  // Format: username@bankname or phone@bankname
  const upiRegex = /^[\w.-]+@[\w.-]+$/;
  return upiRegex.test(upiId);
};

// Create UPI payment order (for adding money)
router.post('/create-order', authenticateToken, async (req, res) => {
  try {
    const { amount } = req.body;
    const user = await User.findByPk(req.user.userId);

    if (!amount || amount < 1) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid amount' 
      });
    }

    // In production, integrate with Razorpay or other payment gateway
    // For demo purposes, we'll create a mock order
    const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    res.json({
      success: true,
      order: {
        id: orderId,
        amount: amount * 100, // Convert to paise
        currency: 'INR',
        key: process.env.RAZORPAY_KEY_ID || 'demo_key'
      }
    });
  } catch (error) {
    console.error('Create UPI order error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to create payment order' 
    });
  }
});

// Verify UPI payment (after payment gateway callback)
router.post('/verify-payment', authenticateToken, async (req, res) => {
  try {
    const { orderId, paymentId, amount } = req.body;
    const user = await User.findByPk(req.user.userId);

    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    // In production, verify payment signature with payment gateway
    // For demo, we'll simulate successful payment
    
    // Update user balance (if you have a wallet balance field)
    // user.walletBalance = (user.walletBalance || 0) + amount;
    // await user.save();

    // Create transaction record
    await Transaction.create({
      userId: user.id,
      type: 'income',
      amount,
      category: 'transfer',
      description: 'Added via UPI',
      merchant: 'UPI Payment',
      transactionDate: new Date(),
      paymentId,
      orderId
    });

    res.json({
      success: true,
      message: 'Payment successful',
      transaction: {
        amount,
        type: 'income',
        category: 'transfer'
      }
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Payment verification failed' 
    });
  }
});

// Verify UPI ID (check if valid format)
router.post('/verify-upi-id', authenticateToken, async (req, res) => {
  try {
    const { upiId } = req.body;

    if (!isValidUPI(upiId)) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid UPI ID format' 
      });
    }

    // In production, you would:
    // 1. Send ₹1 to verify
    // 2. Check if payment succeeds
    // 3. Refund the ₹1
    
    res.json({
      success: true,
      message: 'UPI ID format is valid',
      upiId
    });
  } catch (error) {
    console.error('Verify UPI ID error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to verify UPI ID' 
    });
  }
});

// Link user's real UPI ID
router.post('/link-upi-id', authenticateToken, async (req, res) => {
  try {
    const { upiId } = req.body;
    const user = await User.findByPk(req.user.userId);

    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    if (!isValidUPI(upiId)) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid UPI ID format' 
      });
    }

    // Store user's real UPI ID
    user.linkedUpiId = upiId;
    user.upiVerified = false; // Will be true after ₹1 verification
    await user.save();

    res.json({
      success: true,
      message: 'UPI ID linked successfully',
      upiId
    });
  } catch (error) {
    console.error('Link UPI ID error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to link UPI ID' 
    });
  }
});

// Send money to UPI ID
router.post('/send', authenticateToken, async (req, res) => {
  try {
    const { upiId, amount, note } = req.body;
    const user = await User.findByPk(req.user.userId);

    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    if (!isValidUPI(upiId)) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid UPI ID' 
      });
    }

    if (!amount || amount <= 0) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid amount' 
      });
    }

    // In production, check wallet balance
    // if (user.walletBalance < amount) {
    //   return res.status(400).json({ 
    //     success: false,
    //     message: 'Insufficient balance' 
    //   });
    // }

    // In production, integrate with payment gateway for payout
    // For demo, create transaction record
    
    // Deduct from wallet (if implemented)
    // user.walletBalance -= amount;
    // await user.save();

    const transaction = await Transaction.create({
      userId: user.id,
      type: 'expense',
      amount,
      category: 'transfer',
      description: note || 'UPI Payment',
      merchant: `UPI: ${upiId}`,
      transactionDate: new Date()
    });

    res.json({
      success: true,
      message: 'Payment initiated successfully',
      transaction: {
        id: transaction.id,
        amount,
        type: 'expense',
        category: 'transfer',
        upiId
      }
    });
  } catch (error) {
    console.error('Send money error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to send money' 
    });
  }
});

// Get UPI transaction history
router.get('/transactions', authenticateToken, async (req, res) => {
  try {
    const transactions = await Transaction.findAll({
      where: {
        userId: req.user.userId,
        category: 'transfer'
      },
      order: [['createdAt', 'DESC']],
      limit: 20
    });

    res.json({
      success: true,
      transactions
    });
  } catch (error) {
    console.error('Get UPI transactions error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch transactions' 
    });
  }
});

// Generate UPI payment link
router.post('/generate-link', authenticateToken, async (req, res) => {
  try {
    const { amount, note } = req.body;
    const user = await User.findByPk(req.user.userId);

    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    const userUpiId = user.linkedUpiId || user.upiId || `${user.phone}@finsathi`;
    const userName = `${user.firstName} ${user.lastName}`;
    
    // Generate UPI payment link
    let upiLink = `upi://pay?pa=${userUpiId}&pn=${encodeURIComponent(userName)}&cu=INR`;
    
    if (amount && parseFloat(amount) > 0) {
      upiLink += `&am=${parseFloat(amount)}`;
    }
    
    if (note) {
      upiLink += `&tn=${encodeURIComponent(note)}`;
    }

    res.json({
      success: true,
      upiLink,
      upiId: userUpiId,
      userName,
      amount,
      note
    });
  } catch (error) {
    console.error('Generate UPI link error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to generate UPI link' 
    });
  }
});

module.exports = router;
