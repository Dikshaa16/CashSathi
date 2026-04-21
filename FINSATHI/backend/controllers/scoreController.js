const { User } = require('../models');
const { 
  calculateFinsathiScore, 
  updateUserScore, 
  getScoreRating, 
  getImprovementTips 
} = require('../utils/scoreCalculator');

// Get user's FINSathi Score
const getScore = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const score = user.finsathiScore || 650;
    
    res.json({
      success: true,
      score,
      maxScore: 850,
      rating: getScoreRating(score),
      percentage: ((score / 850) * 100).toFixed(1)
    });
  } catch (error) {
    console.error('Get score error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get score breakdown
const getScoreBreakdown = async (req, res) => {
  try {
    const score = await calculateFinsathiScore(req.user.id);
    
    const breakdown = {
      paymentHistory: { weight: 35, score: 0, maxScore: 297 },
      investmentBehavior: { weight: 25, score: 0, maxScore: 212 },
      loanRepayment: { weight: 20, score: 0, maxScore: 170 },
      savingsConsistency: { weight: 10, score: 0, maxScore: 85 },
      accountAge: { weight: 10, score: 0, maxScore: 85 }
    };
    
    res.json({
      success: true,
      totalScore: score,
      breakdown,
      rating: getScoreRating(score),
      tips: getImprovementTips(score)
    });
  } catch (error) {
    console.error('Get score breakdown error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Refresh/recalculate score
const refreshScore = async (req, res) => {
  try {
    const newScore = await updateUserScore(req.user.id);
    
    if (newScore === null) {
      return res.status(500).json({ message: 'Failed to update score' });
    }

    res.json({
      success: true,
      score: newScore,
      maxScore: 850,
      rating: getScoreRating(newScore),
      message: 'Score updated successfully'
    });
  } catch (error) {
    console.error('Refresh score error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getScore,
  getScoreBreakdown,
  refreshScore
};
