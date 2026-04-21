const { User, Investment } = require('../models');
const { Op } = require('sequelize');

const MOCK_FUNDS = [
  { code: 'AXIS001', name: 'Axis Bluechip Fund', currentPrice: 45.32 },
  { code: 'HDFC001', name: 'HDFC Index Fund', currentPrice: 78.90 },
  { code: 'SBI001', name: 'SBI Small Cap Fund', currentPrice: 112.45 },
  { code: 'ICICI001', name: 'ICICI Prudential Equity', currentPrice: 56.78 }
];

// Get portfolio
const getPortfolio = async (req, res) => {
  try {
    const investments = await Investment.findAll({
      where: { userId: req.user.id }
    });
    
    let totalValue = 0;
    let totalInvested = 0;
    
    const holdings = investments.map(inv => {
      const units = parseFloat(inv.units);
      const buyPrice = parseFloat(inv.buyPrice);
      const currentPrice = parseFloat(inv.currentPrice);
      
      const currentValue = units * currentPrice;
      const investedValue = units * buyPrice;
      
      totalValue += currentValue;
      totalInvested += investedValue;
      
      return {
        id: inv.id,
        fundName: inv.fundName,
        fundCode: inv.fundCode,
        units: units.toFixed(4),
        buyPrice: buyPrice.toFixed(2),
        currentPrice: currentPrice.toFixed(2),
        currentValue: currentValue.toFixed(2),
        investedValue: investedValue.toFixed(2),
        gainPercent: investedValue > 0 ? ((currentValue - investedValue) / investedValue * 100).toFixed(2) : '0.00',
        gainAmount: (currentValue - investedValue).toFixed(2),
        sipActive: inv.sipActive,
        sipAmount: inv.sipAmount ? parseFloat(inv.sipAmount).toFixed(2) : '0.00'
      };
    });

    // Generate 30-day history (mock data)
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (29 - i));
      const variance = Math.random() * 0.05 - 0.025;
      return {
        date: date.toISOString().split('T')[0],
        value: (totalValue * (1 + variance)).toFixed(2)
      };
    });

    res.json({
      success: true,
      portfolio: {
        totalValue: totalValue.toFixed(2),
        totalInvested: totalInvested.toFixed(2),
        totalGain: (totalValue - totalInvested).toFixed(2),
        totalGainPercent: totalInvested > 0 ? ((totalValue - totalInvested) / totalInvested * 100).toFixed(2) : '0.00',
        holdings,
        history: last30Days
      }
    });
  } catch (error) {
    console.error('Get portfolio error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get available funds
const getFunds = async (req, res) => {
  try {
    res.json({
      success: true,
      funds: MOCK_FUNDS
    });
  } catch (error) {
    console.error('Get funds error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Buy mutual fund
const buyFund = async (req, res) => {
  try {
    const { fundCode, amount } = req.body;
    
    if (!fundCode || !amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid request data' });
    }

    const user = await User.findByPk(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const userBalance = parseFloat(user.walletBalance || 0);
    
    if (userBalance < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    const fund = MOCK_FUNDS.find(f => f.code === fundCode);
    if (!fund) {
      return res.status(404).json({ message: 'Fund not found' });
    }

    const units = amount / fund.currentPrice;

    let investment = await Investment.findOne({ 
      where: { 
        userId: req.user.id, 
        fundCode 
      }
    });
    
    if (investment) {
      investment.units = parseFloat(investment.units) + units;
      investment.currentPrice = fund.currentPrice;
      await investment.save();
    } else {
      investment = await Investment.create({
        userId: req.user.id,
        fundName: fund.name,
        fundCode: fund.code,
        units,
        buyPrice: fund.currentPrice,
        currentPrice: fund.currentPrice
      });
    }

    user.walletBalance = userBalance - amount;
    await user.save();

    res.json({
      success: true,
      message: 'Investment successful',
      investment,
      newBalance: parseFloat(user.walletBalance)
    });
  } catch (error) {
    console.error('Buy fund error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Toggle round-up investing
const toggleRoundup = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.roundupEnabled = !user.roundupEnabled;
    await user.save();

    res.json({
      success: true,
      roundupEnabled: user.roundupEnabled,
      message: user.roundupEnabled ? 'Round-up investing enabled' : 'Round-up investing disabled'
    });
  } catch (error) {
    console.error('Toggle roundup error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get investment streak
const getStreak = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const gamification = user.gamification || { streak: 0 };
    const streak = gamification.streak || 0;
    
    res.json({
      success: true,
      streak,
      message: streak > 0 ? `You've invested ${streak} days in a row!` : 'Start your investment streak today!'
    });
  } catch (error) {
    console.error('Get streak error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPortfolio,
  getFunds,
  buyFund,
  toggleRoundup,
  getStreak
};
