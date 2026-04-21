const { User } = require('../models');

const ACHIEVEMENTS = {
  FIRST_PAYMENT: {
    id: 'first_payment',
    name: 'First Payment',
    description: 'Made your first payment',
    icon: '💸',
    reward: 50
  },
  FIRST_INVESTMENT: {
    id: 'first_investment',
    name: 'Investor',
    description: 'Made your first investment',
    icon: '📈',
    reward: 100
  },
  ROUNDUP_ENABLED: {
    id: 'roundup_enabled',
    name: 'Smart Saver',
    description: 'Enabled round-up investing',
    icon: '🎯',
    reward: 75
  },
  SQUAD_CREATOR: {
    id: 'squad_creator',
    name: 'Squad Leader',
    description: 'Created your first squad goal',
    icon: '👥',
    reward: 100
  },
  LOAN_REPAID: {
    id: 'loan_repaid',
    name: 'Debt Free',
    description: 'Fully repaid a loan',
    icon: '💰',
    reward: 200
  },
  STREAK_7: {
    id: 'streak_7',
    name: '7 Day Streak',
    description: 'Invested for 7 days straight',
    icon: '🔥',
    reward: 150
  },
  STREAK_30: {
    id: 'streak_30',
    name: '30 Day Streak',
    description: 'Invested for 30 days straight',
    icon: '🔥🔥',
    reward: 500
  },
  HIGH_SCORE: {
    id: 'high_score',
    name: 'Credit Master',
    description: 'Reached FINSathi Score of 750+',
    icon: '⭐',
    reward: 300
  }
};

/**
 * Check and unlock achievement
 */
exports.checkAndUnlockAchievement = async (userId, achievementId) => {
  try {
    const user = await User.findByPk(userId);
    
    if (!user) {
      return null;
    }

    const gamification = user.gamification || { achievements: [], totalRewards: 0 };
    
    // Check if already unlocked
    const alreadyUnlocked = gamification.achievements.some(
      a => a.id === achievementId
    );
    
    if (alreadyUnlocked) {
      return null;
    }
    
    const achievement = ACHIEVEMENTS[achievementId];
    if (!achievement) {
      return null;
    }
    
    // Unlock achievement
    gamification.achievements.push({
      id: achievement.id,
      name: achievement.name,
      unlockedAt: new Date().toISOString()
    });
    
    // Add reward
    const currentBalance = parseFloat(user.walletBalance || 0);
    user.walletBalance = currentBalance + achievement.reward;
    gamification.totalRewards = (gamification.totalRewards || 0) + achievement.reward;
    user.gamification = gamification;
    
    await user.save();
    
    return achievement;
  } catch (error) {
    console.error('Achievement unlock error:', error);
    return null;
  }
};

/**
 * Update investment streak
 */
exports.updateStreak = async (userId) => {
  try {
    const user = await User.findByPk(userId);
    
    if (!user) {
      return 0;
    }

    const gamification = user.gamification || { streak: 0, lastActivityDate: null };
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const lastActivity = gamification.lastActivityDate ? new Date(gamification.lastActivityDate) : null;
    
    if (!lastActivity) {
      gamification.streak = 1;
    } else {
      const lastActivityDate = new Date(lastActivity);
      lastActivityDate.setHours(0, 0, 0, 0);
      
      const daysDiff = Math.floor((today - lastActivityDate) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === 1) {
        // Consecutive day
        gamification.streak = (gamification.streak || 0) + 1;
        
        // Check streak achievements
        if (gamification.streak === 7) {
          await this.checkAndUnlockAchievement(userId, 'STREAK_7');
        }
        if (gamification.streak === 30) {
          await this.checkAndUnlockAchievement(userId, 'STREAK_30');
        }
      } else if (daysDiff > 1) {
        // Streak broken
        gamification.streak = 1;
      }
      // If daysDiff === 0, same day, don't change streak
    }
    
    gamification.lastActivityDate = new Date().toISOString();
    user.gamification = gamification;
    await user.save();
    
    return gamification.streak;
  } catch (error) {
    console.error('Streak update error:', error);
    return 0;
  }
};

/**
 * Get all achievements
 */
exports.getAllAchievements = () => {
  return Object.values(ACHIEVEMENTS);
};

/**
 * Get user achievements
 */
exports.getUserAchievements = async (userId) => {
  try {
    const user = await User.findByPk(userId);
    
    if (!user) {
      return [];
    }

    const gamification = user.gamification || { achievements: [] };
    return gamification.achievements || [];
  } catch (error) {
    console.error('Get user achievements error:', error);
    return [];
  }
};

module.exports = exports;
