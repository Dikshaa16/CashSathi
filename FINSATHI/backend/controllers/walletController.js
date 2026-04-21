const { User, Transaction, Investment } = require('../models');
const { Op } = require('sequelize');

// Mock funds for investing
const MOCK_FUNDS = [
  { code: 'AXIS001', name: 'Axis Bluechip Fund', currentPrice: 45.32 },
  { code: 'HDFC001', name: 'HDFC Index Fund', currentPrice: 78.90 },
  { code: 'SBI001', name: 'SBI Small Cap Fund', currentPrice: 112.45 },
  { code: 'ICICI001', name: 'ICICI Prudential Equity', currentPrice: 56.78 }
];

// Get wallet balance
const getBalance = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      success: true,
      balance: parseFloat(user.walletBalance || 0),
      upiId: user.linkedUpiId || user.upiId
    });
  } catch (error) {
    console.error('Get balance error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Send money
const sendMoney = async (req, res) => {
  try {
    const { upiId, amount, note, category } = req.body;
    
    if (!upiId || !amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid request data' });
    }

    const sender = await User.findByPk(req.user.userId);
    
    if (!sender) {
      return res.status(404).json({ message: 'User not found' });
    }

    const senderBalance = parseFloat(sender.walletBalance || 0);
    
    if (senderBalance < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    // Find receiver by UPI ID (check both linkedUpiId and upiId)
    const receiver = await User.findOne({ 
      where: { 
        [Op.or]: [
          { upiId },
          { linkedUpiId: upiId }
        ]
      } 
    });
    
    // Update sender balance
    sender.walletBalance = senderBalance - amount;
    await sender.save();

    // Update receiver balance if exists
    if (receiver) {
      const receiverBalance = parseFloat(receiver.walletBalance || 0);
      receiver.walletBalance = receiverBalance + amount;
      await receiver.save();
    }

    // Create transaction for sender
    const transaction = await Transaction.create({
      userId: req.user.userId,
      type: 'send',
      amount,
      category: category || 'transfer',
      description: note || 'Payment sent',
      counterparty: {
        name: receiver ? `${receiver.firstName} ${receiver.lastName}` : 'Unknown',
        upiId,
        phone: receiver?.phoneNumber || ''
      },
      note,
      status: 'success',
      transactionDate: new Date()
    });

    // Create transaction for receiver
    if (receiver) {
      await Transaction.create({
        userId: receiver.id,
        type: 'receive',
        amount,
        category: 'transfer',
        description: note || 'Payment received',
        counterparty: {
          name: `${sender.firstName} ${sender.lastName}`,
          upiId: sender.linkedUpiId || sender.upiId,
          phone: sender.phoneNumber
        },
        note,
        status: 'success',
        transactionDate: new Date()
      });
    }

    // Handle round-up investing if enabled
    if (sender.roundupEnabled) {
      const roundupAmount = 10 - (amount % 10);
      if (roundupAmount < 10 && roundupAmount > 0) {
        const newBalance = parseFloat(sender.walletBalance);
        if (newBalance >= roundupAmount) {
          // Deduct roundup amount
          sender.walletBalance = newBalance - roundupAmount;
          await sender.save();
          
          // Invest in default fund
          const defaultFund = MOCK_FUNDS[0];
          const units = roundupAmount / defaultFund.currentPrice;
          
          let investment = await Investment.findOne({ 
            where: { 
              userId: sender.id, 
              fundCode: defaultFund.code 
            }
          });
          
          if (investment) {
            investment.units = parseFloat(investment.units) + units;
            investment.currentPrice = defaultFund.currentPrice;
            await investment.save();
          } else {
            await Investment.create({
              userId: sender.id,
              fundName: defaultFund.name,
              fundCode: defaultFund.code,
              units,
              buyPrice: defaultFund.currentPrice,
              currentPrice: defaultFund.currentPrice,
              roundupEnabled: true
            });
          }
        }
      }
    }

    res.json({
      success: true,
      message: 'Payment successful',
      transaction,
      newBalance: parseFloat(sender.walletBalance)
    });
  } catch (error) {
    console.error('Send money error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Add money to wallet
const addMoney = async (req, res) => {
  try {
    const { amount } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid amount' });
    }

    const user = await User.findByPk(req.user.userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const currentBalance = parseFloat(user.walletBalance || 0);
    user.walletBalance = currentBalance + amount;
    await user.save();

    const transaction = await Transaction.create({
      userId: req.user.userId,
      type: 'addmoney',
      amount,
      category: 'transfer',
      description: 'Added to wallet',
      note: 'Added to wallet',
      status: 'success',
      transactionDate: new Date()
    });

    res.json({
      success: true,
      message: 'Money added successfully',
      newBalance: parseFloat(user.walletBalance)
    });
  } catch (error) {
    console.error('Add money error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get transaction history
const getTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 20, type = 'all' } = req.query;
    
    const where = { userId: req.user.userId };
    
    if (type !== 'all') {
      where.type = type;
    }

    const offset = (page - 1) * limit;

    const { count, rows: transactions } = await Transaction.findAndCountAll({
      where,
      order: [['transactionDate', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      transactions,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      total: count
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getBalance,
  sendMoney,
  addMoney,
  getTransactions
};
