const { User } = require('../models');
const { 
  getAllAchievements: getAllAchievementsList, 
  getUserAchievements,
  checkAndUnlockAchievement 
} = require('../utils/achievements');

// Get all available achievements
const getAllAchievements = async (req, res) => {
  try {
    const allAchievements = getAllAchievementsList();
    const userAchievements = await getUserAchievements(req.user.id);
    
    const achievementsWithStatus = allAchievements.map(achievement => ({
      ...achievement,
      unlocked: userAchievements.some(ua => ua.id === achievement.id),
      unlockedAt: userAchievements.find(ua => ua.id === achievement.id)?.unlockedAt || null
    }));

    res.json({
      success: true,
      achievements: achievementsWithStatus
    });
  } catch (error) {
    console.error('Get achievements error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get user's gamification stats
const getGamificationStats = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const gamification = user.gamification || {
      streak: 0,
      lastActivityDate: null,
      achievements: [],
      totalRewards: 0
    };

    res.json({
      success: true,
      stats: {
        streak: gamification.streak || 0,
        lastActivityDate: gamification.lastActivityDate,
        totalAchievements: (gamification.achievements || []).length,
        totalRewards: gamification.totalRewards || 0,
        achievements: gamification.achievements || []
      }
    });
  } catch (error) {
    console.error('Get gamification stats error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Manually trigger achievement check (for testing)
const unlockAchievement = async (req, res) => {
  try {
    const { achievementId } = req.body;
    
    if (!achievementId) {
      return res.status(400).json({ message: 'Achievement ID is required' });
    }

    const achievement = await checkAndUnlockAchievement(req.user.id, achievementId);
    
    if (!achievement) {
      return res.status(400).json({ message: 'Achievement already unlocked or not found' });
    }

    res.json({
      success: true,
      message: `Achievement unlocked: ${achievement.name}! 🎉`,
      achievement,
      reward: achievement.reward
    });
  } catch (error) {
    console.error('Unlock achievement error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllAchievements,
  getGamificationStats,
  unlockAchievement
};
