import { useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  RefreshCw, 
  Award,
  CheckCircle,
  Info
} from 'lucide-react';
import useScoreStore from '../../../store/scoreStore';
import { toast } from 'sonner';

export function FINSathiScoreScreen() {
  const { scoreData, loading, fetchScore, refreshScore } = useScoreStore();

  useEffect(() => {
    fetchScore();
  }, []);

  const handleRefreshScore = async () => {
    await refreshScore();
    toast.success('Score refreshed! 🎯');
  };

  const getScoreColor = (score: number) => {
    if (score >= 750) return '#00D68F';
    if (score >= 650) return '#3b82f6';
    if (score >= 550) return '#f59e0b';
    return '#ef4444';
  };

  const getScoreGradient = (score: number) => {
    if (score >= 750) return 'linear-gradient(135deg, #00D68F 0%, #00b377 100%)';
    if (score >= 650) return 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)';
    if (score >= 550) return 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)';
    return 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 750) return 'Excellent';
    if (score >= 650) return 'Good';
    if (score >= 550) return 'Fair';
    return 'Needs Improvement';
  };

  const breakdownItems = scoreData?.breakdown ? [
    { 
      name: 'Payment History', 
      score: scoreData.breakdown.paymentHistory.score,
      weight: scoreData.breakdown.paymentHistory.weight,
      icon: '💳'
    },
    { 
      name: 'Investment Behavior', 
      score: scoreData.breakdown.investmentBehavior.score,
      weight: scoreData.breakdown.investmentBehavior.weight,
      icon: '📈'
    },
    { 
      name: 'Loan Repayment', 
      score: scoreData.breakdown.loanRepayment.score,
      weight: scoreData.breakdown.loanRepayment.weight,
      icon: '💰'
    },
    { 
      name: 'Savings Consistency', 
      score: scoreData.breakdown.savingsConsistency.score,
      weight: scoreData.breakdown.savingsConsistency.weight,
      icon: '🏦'
    },
    { 
      name: 'Account Age', 
      score: scoreData.breakdown.accountAge.score,
      weight: scoreData.breakdown.accountAge.weight,
      icon: '⏰'
    }
  ] : [];

  return (
    <div style={{ background: '#0B0B0F', minHeight: '100vh', padding: '24px', paddingBottom: '120px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <Award size={28} style={{ color: '#00D68F' }} />
              <h1 style={{ fontSize: '28px', fontWeight: 600, color: '#fff', margin: 0 }}>FINSathi Score</h1>
            </div>
            <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)', margin: 0 }}>
              Your financial health score
            </p>
          </div>
          <motion.button
            onClick={handleRefreshScore}
            disabled={loading}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={{
              background: 'rgba(0,214,143,0.1)',
              border: '1px solid rgba(0,214,143,0.2)',
              borderRadius: '12px',
              padding: '10px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              color: '#00D68F',
              fontSize: '14px',
              fontWeight: 500
            }}
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </motion.button>
        </div>

        {loading && !scoreData ? (
          <div style={{
            background: '#181820',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '24px',
            padding: '80px 24px',
            textAlign: 'center'
          }}>
            <RefreshCw size={48} style={{ color: 'rgba(255,255,255,0.2)', margin: '0 auto 16px', animation: 'spin 1s linear infinite' }} />
            <p style={{ color: 'rgba(255,255,255,0.4)' }}>Loading your score...</p>
          </div>
        ) : scoreData ? (
          <>
            {/* Score Display */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{
                background: getScoreGradient(scoreData.score),
                borderRadius: '24px',
                padding: '40px',
                marginBottom: '24px',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: `0 8px 32px ${getScoreColor(scoreData.score)}33`
              }}
            >
              {/* Background decoration */}
              <div style={{
                position: 'absolute',
                top: '-50px',
                right: '-50px',
                width: '200px',
                height: '200px',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '50%',
                filter: 'blur(40px)'
              }} />

              <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                    <Award size={32} style={{ color: 'rgba(0,0,0,0.6)' }} />
                    <div>
                      <p style={{ fontSize: '12px', color: 'rgba(0,0,0,0.6)', marginBottom: '4px', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                        Your FINSathi Score
                      </p>
                      <p style={{ fontSize: '11px', color: 'rgba(0,0,0,0.5)', margin: 0 }}>
                        Last updated: {new Date(scoreData.lastUpdated).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '16px' }}>
                    <h2 style={{ fontSize: '72px', fontWeight: 700, color: '#000', margin: 0, letterSpacing: '-2px' }}>
                      {scoreData.score}
                    </h2>
                    <div>
                      <p style={{ fontSize: '28px', fontWeight: 600, color: 'rgba(0,0,0,0.6)', margin: 0 }}>/850</p>
                      <p style={{ fontSize: '14px', color: 'rgba(0,0,0,0.6)', fontWeight: 500, margin: 0 }}>
                        {getScoreLabel(scoreData.score)}
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* Circular Progress */}
                <div style={{ position: 'relative', width: '160px', height: '160px' }}>
                  <svg style={{ transform: 'rotate(-90deg)', width: '160px', height: '160px' }}>
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      stroke="rgba(0,0,0,0.15)"
                      strokeWidth="12"
                      fill="none"
                    />
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      stroke="#000"
                      strokeWidth="12"
                      fill="none"
                      strokeDasharray={`${(scoreData.score / 850) * 440} 440`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'column'
                  }}>
                    <p style={{ fontSize: '32px', fontWeight: 700, color: '#000', margin: 0 }}>
                      {Math.round((scoreData.score / 850) * 100)}%
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Score Breakdown */}
            <div style={{
              background: '#181820',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '24px',
              padding: '24px',
              marginBottom: '24px'
            }}>
              <h3 style={{ 
                fontSize: '18px', 
                fontWeight: 600, 
                color: '#fff', 
                margin: 0,
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <Info size={20} style={{ color: '#00D68F' }} />
                Score Breakdown
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {breakdownItems.map((item, index) => (
                  <motion.div
                    key={item.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '24px' }}>{item.icon}</span>
                        <div>
                          <p style={{ fontSize: '15px', fontWeight: 500, color: '#fff', margin: 0, marginBottom: '2px' }}>
                            {item.name}
                          </p>
                          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', margin: 0 }}>
                            Weight: {item.weight}%
                          </p>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ 
                          fontSize: '24px', 
                          fontWeight: 600,
                          color: getScoreColor(item.score),
                          margin: 0,
                          marginBottom: '2px'
                        }}>
                          {item.score}
                        </p>
                        <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', margin: 0 }}>/100</p>
                      </div>
                    </div>
                    <div style={{
                      width: '100%',
                      height: '8px',
                      background: 'rgba(255,255,255,0.05)',
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.score}%` }}
                        transition={{ delay: index * 0.1 + 0.2, duration: 0.6 }}
                        style={{
                          height: '100%',
                          background: getScoreColor(item.score),
                          borderRadius: '4px'
                        }}
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Improvement Tips */}
            <div style={{
              background: '#181820',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '24px',
              padding: '24px'
            }}>
              <h3 style={{ 
                fontSize: '18px', 
                fontWeight: 600, 
                color: '#fff', 
                margin: 0,
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <TrendingUp size={20} style={{ color: '#00D68F' }} />
                How to Improve Your Score
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {scoreData.tips.map((tip, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      padding: '16px',
                      background: 'rgba(0,214,143,0.05)',
                      border: '1px solid rgba(0,214,143,0.1)',
                      borderRadius: '12px'
                    }}
                  >
                    <CheckCircle size={20} style={{ color: '#00D68F', marginTop: '2px', flexShrink: 0 }} />
                    <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)', margin: 0, lineHeight: '1.6' }}>
                      {tip}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div style={{
            background: '#181820',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '24px',
            padding: '80px 24px',
            textAlign: 'center'
          }}>
            <Award size={48} style={{ color: 'rgba(255,255,255,0.2)', margin: '0 auto 16px' }} />
            <p style={{ color: 'rgba(255,255,255,0.4)' }}>Failed to load score data</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default FINSathiScoreScreen;
