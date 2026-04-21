import { useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Trophy, 
  Flame, 
  Star,
  Lock,
  Gift
} from 'lucide-react';
import useGamificationStore from '../../../store/gamificationStore';

export function AchievementsScreen() {
  const { achievements, stats, loading, fetchAchievements, fetchStats } = useGamificationStore();

  useEffect(() => {
    fetchAchievements();
    fetchStats();
  }, []);

  const getAchievementIcon = (icon: string) => {
    return icon;
  };

  return (
    <div style={{ background: '#0B0B0F', minHeight: '100vh', padding: '24px', paddingBottom: '120px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <Trophy size={28} style={{ color: '#00D68F' }} />
            <h1 style={{ fontSize: '28px', fontWeight: 600, color: '#fff', margin: 0 }}>Achievements</h1>
          </div>
          <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)', margin: 0 }}>
            Track your financial milestones
          </p>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '32px' }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                borderRadius: '20px',
                padding: '24px',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 8px 32px rgba(245, 158, 11, 0.2)'
              }}
            >
              <div style={{
                position: 'absolute',
                top: '-30px',
                right: '-30px',
                width: '120px',
                height: '120px',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '50%',
                filter: 'blur(30px)'
              }} />
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <Trophy size={24} style={{ color: 'rgba(0,0,0,0.6)' }} />
                  <p style={{ fontSize: '12px', color: 'rgba(0,0,0,0.6)', margin: 0, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                    Achievements
                  </p>
                </div>
                <h2 style={{ fontSize: '40px', fontWeight: 700, color: '#000', margin: 0, letterSpacing: '-1px' }}>
                  {stats.achievementsUnlocked}/{stats.totalAchievements}
                </h2>
                <p style={{ fontSize: '13px', color: 'rgba(0,0,0,0.6)', margin: 0, marginTop: '4px' }}>Unlocked</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              style={{
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                borderRadius: '20px',
                padding: '24px',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 8px 32px rgba(239, 68, 68, 0.2)'
              }}
            >
              <div style={{
                position: 'absolute',
                top: '-30px',
                right: '-30px',
                width: '120px',
                height: '120px',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '50%',
                filter: 'blur(30px)'
              }} />
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <Flame size={24} style={{ color: 'rgba(0,0,0,0.6)' }} />
                  <p style={{ fontSize: '12px', color: 'rgba(0,0,0,0.6)', margin: 0, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                    Investment Streak
                  </p>
                </div>
                <h2 style={{ fontSize: '40px', fontWeight: 700, color: '#000', margin: 0, letterSpacing: '-1px' }}>
                  {stats.investmentStreak}
                </h2>
                <p style={{ fontSize: '13px', color: 'rgba(0,0,0,0.6)', margin: 0, marginTop: '4px' }}>Days</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              style={{
                background: 'linear-gradient(135deg, #00D68F 0%, #00b377 100%)',
                borderRadius: '20px',
                padding: '24px',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 8px 32px rgba(0, 214, 143, 0.2)'
              }}
            >
              <div style={{
                position: 'absolute',
                top: '-30px',
                right: '-30px',
                width: '120px',
                height: '120px',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '50%',
                filter: 'blur(30px)'
              }} />
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <Gift size={24} style={{ color: 'rgba(0,0,0,0.6)' }} />
                  <p style={{ fontSize: '12px', color: 'rgba(0,0,0,0.6)', margin: 0, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                    Total Rewards
                  </p>
                </div>
                <h2 style={{ fontSize: '40px', fontWeight: 700, color: '#000', margin: 0, letterSpacing: '-1px' }}>
                  ₹{stats.totalRewards}
                </h2>
                <p style={{ fontSize: '13px', color: 'rgba(0,0,0,0.6)', margin: 0, marginTop: '4px' }}>Earned</p>
              </div>
            </motion.div>
          </div>
        )}

        {/* Achievements Grid */}
        <div>
          <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#fff', margin: 0, marginBottom: '20px' }}>
            All Achievements
          </h3>
          {loading ? (
            <div style={{
              background: '#181820',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '24px',
              padding: '80px 24px',
              textAlign: 'center'
            }}>
              <Trophy size={48} style={{ color: 'rgba(255,255,255,0.2)', margin: '0 auto 16px', animation: 'pulse 2s infinite' }} />
              <p style={{ color: 'rgba(255,255,255,0.4)' }}>Loading achievements...</p>
            </div>
          ) : achievements.length === 0 ? (
            <div style={{
              background: '#181820',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '24px',
              padding: '80px 24px',
              textAlign: 'center'
            }}>
              <Trophy size={48} style={{ color: 'rgba(255,255,255,0.2)', margin: '0 auto 16px' }} />
              <p style={{ color: 'rgba(255,255,255,0.4)' }}>No achievements yet</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
              {achievements.map((achievement, index) => (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  style={{
                    background: achievement.unlocked 
                      ? 'linear-gradient(135deg, rgba(0,214,143,0.1) 0%, rgba(0,179,119,0.05) 100%)'
                      : '#181820',
                    border: achievement.unlocked
                      ? '1px solid rgba(0,214,143,0.2)'
                      : '1px solid rgba(255,255,255,0.06)',
                    borderRadius: '20px',
                    padding: '24px',
                    position: 'relative',
                    overflow: 'hidden',
                    opacity: achievement.unlocked ? 1 : 0.6
                  }}
                >
                  {/* Unlocked Badge */}
                  {achievement.unlocked && (
                    <div style={{
                      position: 'absolute',
                      top: '16px',
                      right: '16px',
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: '#00D68F',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 4px 12px rgba(0,214,143,0.4)'
                    }}>
                      <Star size={16} style={{ color: '#000', fill: '#000' }} />
                    </div>
                  )}

                  {/* Icon */}
                  <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '16px',
                    background: achievement.unlocked 
                      ? 'linear-gradient(135deg, #00D68F 0%, #00b377 100%)'
                      : 'rgba(255,255,255,0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '16px',
                    position: 'relative'
                  }}>
                    {achievement.unlocked ? (
                      <span style={{ fontSize: '32px' }}>{getAchievementIcon(achievement.icon)}</span>
                    ) : (
                      <Lock size={32} style={{ color: 'rgba(255,255,255,0.2)' }} />
                    )}
                  </div>

                  {/* Content */}
                  <div>
                    <h4 style={{ 
                      fontSize: '16px', 
                      fontWeight: 600, 
                      color: achievement.unlocked ? '#fff' : 'rgba(255,255,255,0.4)', 
                      margin: 0,
                      marginBottom: '6px'
                    }}>
                      {achievement.name}
                    </h4>
                    <p style={{ 
                      fontSize: '13px', 
                      color: achievement.unlocked ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.3)', 
                      margin: 0,
                      marginBottom: '16px',
                      lineHeight: '1.5'
                    }}>
                      {achievement.description}
                    </p>
                    
                    {/* Reward */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Gift size={16} style={{ color: achievement.unlocked ? '#00D68F' : 'rgba(255,255,255,0.2)' }} />
                        <span style={{ 
                          fontSize: '14px', 
                          fontWeight: 600, 
                          color: achievement.unlocked ? '#00D68F' : 'rgba(255,255,255,0.3)'
                        }}>
                          ₹{achievement.reward} reward
                        </span>
                      </div>
                      {achievement.unlocked && achievement.unlockedAt && (
                        <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>
                          {new Date(achievement.unlockedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Progress Info */}
        {stats && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(147,51,234,0.1) 0%, rgba(219,39,119,0.05) 100%)',
            border: '1px solid rgba(147,51,234,0.2)',
            borderRadius: '24px',
            padding: '24px',
            marginTop: '32px'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#fff', margin: 0, marginBottom: '20px' }}>
              Keep Going! 🚀
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: 'rgba(147,51,234,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Trophy size={24} style={{ color: '#9333ea' }} />
                </div>
                <div>
                  <p style={{ fontSize: '15px', fontWeight: 500, color: '#fff', margin: 0, marginBottom: '4px' }}>
                    {stats.totalAchievements - stats.achievementsUnlocked} achievements left to unlock
                  </p>
                  <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', margin: 0 }}>
                    Complete financial activities to earn more rewards
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: 'rgba(239,68,68,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Flame size={24} style={{ color: '#ef4444' }} />
                </div>
                <div>
                  <p style={{ fontSize: '15px', fontWeight: 500, color: '#fff', margin: 0, marginBottom: '4px' }}>
                    {stats.investmentStreak} day investment streak
                  </p>
                  <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', margin: 0 }}>
                    Keep investing daily to maintain your streak
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AchievementsScreen;
