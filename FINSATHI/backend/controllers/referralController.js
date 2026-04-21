const { User } = require('../models');

const REFERRAL_BONUS = 500;

// Apply referral code
const applyReferralCode = async (req, res) => {
  try {
    const { referralCode } = req.body;
    
    if (!referralCode) {
      return res.status(400).json({ message: 'Referral code is required' });
    }

    const user = await User.findByPk(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already used a referral
    if (user.referredBy) {
      return res.status(400).json({ message: 'Referral code already used' });
    }
    
    // Find referrer
    const referrer = await User.findOne({ where: { referralCode } });
    
    if (!referrer) {
      return res.status(404).json({ message: 'Invalid referral code' });
    }
    
    if (referrer.id === user.id) {
      return res.status(400).json({ message: 'Cannot use your own referral code' });
    }
    
    // Apply rewards
    const userBalance = parseFloat(user.walletBalance || 0);
    user.walletBalance = userBalance + REFERRAL_BONUS;
    user.referredBy = referrer.id;
    await user.save();
    
    const referrerBalance = parseFloat(referrer.walletBalance || 0);
    referrer.walletBalance = referrerBalance + REFERRAL_BONUS;
    await referrer.save();
    
    res.json({
      success: true,
      message: `₹${REFERRAL_BONUS} added to both wallets!`,
      newBalance: parseFloat(user.walletBalance)
    });
  } catch (error) {
    console.error('Apply referral error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get my referrals
const getMyReferrals = async (req, res) => {
  try {
    const referrals = await User.findAll({
      where: { referredBy: req.user.id },
      attributes: ['id', 'firstName', 'lastName', 'createdAt']
    });
    
    res.json({
      success: true,
      referrals,
      totalReferrals: referrals.length,
      totalEarned: referrals.length * REFERRAL_BONUS
    });
  } catch (error) {
    console.error('Get referrals error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get my referral code
const getMyReferralCode = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      success: true,
      referralCode: user.referralCode,
      bonus: REFERRAL_BONUS
    });
  } catch (error) {
    console.error('Get referral code error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  applyReferralCode,
  getMyReferrals,
  getMyReferralCode
};
