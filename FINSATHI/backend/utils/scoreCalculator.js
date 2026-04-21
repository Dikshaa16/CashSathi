const { Transaction, Investment, Loan, User } = require('../models');
const { Op } = require('sequelize');

/**
 * Calculate FINSathi Score based on user's financial behavior
 * Score range: 0-850 (similar to CIBIL)
 */
exports.calculateFinsathiScore = async (userId) => {
  let score = 300; // Base score

  try {
    // 1. Payment History (35% weight) - Max 297 points
    const transactions = await Transaction.findAll({ where: { userId } });
    const successfulPayments = transactions.filter(t => t.status === 'success').length;
    const totalPayments = transactions.length;
    
    if (totalPayments > 0) {
      const paymentSuccessRate = successfulPayments / totalPayments;
      score += Math.floor(paymentSuccessRate * 297);
    }

    // 2. Investment Behavior (25% weight) - Max 212 points
    const investments = await Investment.findAll({ where: { userId } });
    if (investments.length > 0) {
      score += 100; // Has investments
      
      const totalInvested = investments.reduce((sum, inv) => {
        return sum + (parseFloat(inv.units) * parseFloat(inv.buyPrice));
      }, 0);
      
      if (totalInvested > 10000) score += 50;
      if (totalInvested > 50000) score += 62;
    }

    // 3. Loan Repayment (20% weight) - Max 170 points
    const loans = await Loan.findAll({ where: { userId } });
    if (loans.length > 0) {
      const closedLoans = loans.filter(l => l.status === 'closed').length;
      const defaultedLoans = loans.filter(l => l.status === 'defaulted').length;
      
      if (defaultedLoans === 0) {
        score += 100; // No defaults
      }
      
      if (closedLoans > 0) {
        score += Math.min(closedLoans * 35, 70); // Bonus for closed loans
      }
    }

    // 4. Savings Consistency (10% weight) - Max 85 points
    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);
    
    const recentTransactions = await Transaction.findAll({
      where: {
        userId,
        transactionDate: { [Op.gte]: last30Days },
        type: { [Op.in]: ['send', 'expense'] }
      }
    });
    
    const totalSpent = recentTransactions.reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const avgDailySpending = totalSpent / 30;
    
    // Lower spending = higher score (shows savings)
    if (avgDailySpending < 500) score += 85;
    else if (avgDailySpending < 1000) score += 60;
    else if (avgDailySpending < 2000) score += 35;

    // 5. Account Age (10% weight) - Max 85 points
    const user = await User.findByPk(userId);
    const accountAgeDays = Math.floor((Date.now() - new Date(user.createdAt)) / (1000 * 60 * 60 * 24));
    
    if (accountAgeDays > 365) score += 85;
    else if (accountAgeDays > 180) score += 60;
    else if (accountAgeDays > 90) score += 35;
    else if (accountAgeDays > 30) score += 20;

    // Cap at 850
    score = Math.min(score, 850);
    
    return score;
  } catch (error) {
    console.error('Score calculation error:', error);
    return 650; // Default score on error
  }
};

/**
 * Update user's FINSathi Score
 */
exports.updateUserScore = async (userId) => {
  try {
    const newScore = await this.calculateFinsathiScore(userId);
    
    await User.update(
      { finsathiScore: newScore },
      { where: { id: userId } }
    );
    
    return newScore;
  } catch (error) {
    console.error('Score update error:', error);
    return null;
  }
};

/**
 * Get score rating
 */
exports.getScoreRating = (score) => {
  if (score >= 750) return 'Excellent';
  if (score >= 650) return 'Good';
  if (score >= 550) return 'Fair';
  return 'Poor';
};

/**
 * Get improvement tips
 */
exports.getImprovementTips = (score) => {
  const tips = [];
  
  if (score < 750) {
    tips.push('Maintain consistent payment history');
    tips.push('Start investing regularly');
    tips.push('Pay EMIs on time');
    tips.push('Reduce daily spending');
  }
  
  if (score < 650) {
    tips.push('Build your investment portfolio');
    tips.push('Avoid loan defaults');
  }
  
  return tips;
};

module.exports = exports;
