import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  Flame, 
  Target,
  ArrowUp,
  ArrowDown,
  Plus
} from 'lucide-react';
import useInvestmentStore from '../../../store/investmentStore';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { toast } from 'sonner';

export function LootModeScreen() {
  const { 
    portfolio, 
    funds, 
    streak, 
    roundupEnabled, 
    loading, 
    fetchPortfolio, 
    fetchFunds, 
    buyFund, 
    toggleRoundup, 
    fetchStreak 
  } = useInvestmentStore();
  
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [buyForm, setBuyForm] = useState({
    fundCode: '',
    amount: ''
  });

  useEffect(() => {
    fetchPortfolio();
    fetchFunds();
    fetchStreak();
  }, []);

  const handleBuyFund = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await buyFund(buyForm.fundCode, parseFloat(buyForm.amount));
    
    if (result.success) {
      toast.success('Investment successful! 📈');
      setShowBuyModal(false);
      setBuyForm({ fundCode: '', amount: '' });
    } else {
      toast.error(result.message || 'Investment failed');
    }
  };

  const handleToggleRoundup = async () => {
    const result = await toggleRoundup();
    if (result.success) {
      toast.success(result.enabled ? 'Round-up enabled! 🎯' : 'Round-up disabled');
    } else {
      toast.error('Failed to toggle round-up');
    }
  };

  return (
    <div style={{ background: '#0B0B0F', minHeight: '100vh', padding: '24px', paddingBottom: '120px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <TrendingUp size={28} style={{ color: '#00D68F' }} />
              <h1 style={{ fontSize: '28px', fontWeight: 600, color: '#fff', margin: 0 }}>Loot Mode 🚀</h1>
            </div>
            <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)', margin: 0 }}>
              Grow your wealth
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(239,68,68,0.1)', padding: '12px 20px', borderRadius: '12px', border: '1px solid rgba(239,68,68,0.2)' }}>
            <Flame size={20} style={{ color: '#ef4444' }} />
            <span style={{ fontSize: '16px', fontWeight: 600, color: '#ef4444' }}>{streak} Day Streak</span>
          </div>
        </div>

        {/* Portfolio Summary */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              background: 'linear-gradient(135deg, #00D68F 0%, #00b377 100%)',
              borderRadius: '20px',
              padding: '24px',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: '0 8px 32px rgba(0,214,143,0.2)'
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
              <p style={{ fontSize: '12px', color: 'rgba(0,0,0,0.6)', marginBottom: '8px', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                Total Value
              </p>
              <h2 style={{ fontSize: '36px', fontWeight: 700, color: '#000', margin: 0, letterSpacing: '-1px', marginBottom: '8px' }}>
                ₹{portfolio?.totalValue || '0'}
              </h2>
              <p style={{ fontSize: '13px', color: 'rgba(0,0,0,0.6)', margin: 0 }}>
                Invested: ₹{portfolio?.totalInvested || '0'}
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            style={{
              background: '#181820',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '20px',
              padding: '24px'
            }}
          >
            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '8px', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
              Total Gain
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              {parseFloat(portfolio?.totalGain || '0') >= 0 ? (
                <ArrowUp size={24} style={{ color: '#00D68F' }} />
              ) : (
                <ArrowDown size={24} style={{ color: '#ef4444' }} />
              )}
              <h2 style={{ 
                fontSize: '36px', 
                fontWeight: 700, 
                color: parseFloat(portfolio?.totalGain || '0') >= 0 ? '#00D68F' : '#ef4444',
                margin: 0,
                letterSpacing: '-1px'
              }}>
                ₹{portfolio?.totalGain || '0'}
              </h2>
            </div>
            <p style={{ 
              fontSize: '13px', 
              color: parseFloat(portfolio?.totalGainPercent || '0') >= 0 ? '#00D68F' : '#ef4444',
              margin: 0
            }}>
              {portfolio?.totalGainPercent || '0'}% return
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{
              background: '#181820',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '20px',
              padding: '24px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <div>
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                  Round-up Investing
                </p>
                <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', margin: 0 }}>
                  Auto-invest spare change
                </p>
              </div>
              <motion.button
                onClick={handleToggleRoundup}
                whileTap={{ scale: 0.95 }}
                style={{
                  width: '48px',
                  height: '28px',
                  borderRadius: '14px',
                  background: roundupEnabled ? '#00D68F' : 'rgba(255,255,255,0.1)',
                  border: 'none',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'background 0.2s'
                }}
              >
                <motion.div
                  animate={{ x: roundupEnabled ? 22 : 2 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '12px',
                    background: '#fff',
                    position: 'absolute',
                    top: '2px'
                  }}
                />
              </motion.button>
            </div>
            <Target size={32} style={{ color: '#00D68F' }} />
          </motion.div>
        </div>

        {/* Holdings */}
        <div style={{
          background: '#181820',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '24px',
          padding: '24px',
          marginBottom: '24px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#fff', margin: 0 }}>
              Your Holdings
            </h3>
            <Dialog open={showBuyModal} onOpenChange={setShowBuyModal}>
              <DialogTrigger asChild>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    background: '#00D68F',
                    color: '#000',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '10px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 600
                  }}
                >
                  <Plus size={16} />
                  Invest Now
                </motion.button>
              </DialogTrigger>
              <DialogContent style={{ background: '#181820', border: '1px solid rgba(255,255,255,0.06)' }}>
                <DialogHeader>
                  <DialogTitle style={{ color: '#fff' }}>Buy Mutual Fund</DialogTitle>
                  <DialogDescription style={{ color: 'rgba(255,255,255,0.4)' }}>
                    Choose a fund and amount to invest
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleBuyFund} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <Label style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '8px', display: 'block' }}>Select Fund</Label>
                    <Select value={buyForm.fundCode} onValueChange={(value) => setBuyForm({ ...buyForm, fundCode: value })}>
                      <SelectTrigger style={{
                        background: '#0D0D14',
                        border: '1px solid rgba(255,255,255,0.06)',
                        color: '#fff'
                      }}>
                        <SelectValue placeholder="Choose a fund" />
                      </SelectTrigger>
                      <SelectContent style={{ background: '#181820', border: '1px solid rgba(255,255,255,0.06)' }}>
                        {funds.map((fund) => (
                          <SelectItem key={fund.code} value={fund.code}>
                            {fund.name} - ₹{fund.currentPrice}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '8px', display: 'block' }}>Amount</Label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={buyForm.amount}
                      onChange={(e) => setBuyForm({ ...buyForm, amount: e.target.value })}
                      required
                      style={{
                        background: '#0D0D14',
                        border: '1px solid rgba(255,255,255,0.06)',
                        color: '#fff'
                      }}
                    />
                  </div>
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    style={{
                      background: '#00D68F',
                      color: '#000',
                      border: 'none',
                      borderRadius: '12px',
                      padding: '12px',
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      width: '100%'
                    }}
                  >
                    Invest Now
                  </motion.button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {loading ? (
            <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', padding: '40px 0' }}>Loading...</p>
          ) : !portfolio || portfolio.holdings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
              <TrendingUp size={64} style={{ color: 'rgba(255,255,255,0.1)', margin: '0 auto 16px' }} />
              <p style={{ color: 'rgba(255,255,255,0.4)', marginBottom: '8px' }}>No investments yet</p>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)', margin: 0 }}>
                Start investing to grow your wealth!
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {portfolio.holdings.map((holding) => (
                <motion.div
                  key={holding.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ background: 'rgba(255,255,255,0.03)' }}
                  style={{
                    padding: '16px',
                    background: 'rgba(255,255,255,0.02)',
                    borderRadius: '16px',
                    border: '1px solid rgba(255,255,255,0.04)',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <h4 style={{ fontSize: '15px', fontWeight: 600, color: '#fff', margin: 0, marginBottom: '6px' }}>
                        {holding.fundName}
                      </h4>
                      <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', margin: 0, marginBottom: '4px' }}>
                        {holding.units} units @ ₹{holding.currentPrice}
                      </p>
                      {holding.sipActive && (
                        <p style={{ fontSize: '11px', color: '#3b82f6', margin: 0 }}>
                          SIP Active: ₹{holding.sipAmount}/month
                        </p>
                      )}
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontSize: '18px', fontWeight: 600, color: '#fff', margin: 0, marginBottom: '4px' }}>
                        ₹{holding.currentValue}
                      </p>
                      <p style={{ 
                        fontSize: '13px', 
                        color: parseFloat(holding.gainPercent) >= 0 ? '#00D68F' : '#ef4444',
                        margin: 0
                      }}>
                        {parseFloat(holding.gainPercent) >= 0 ? '+' : ''}₹{holding.gainAmount} ({holding.gainPercent}%)
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Available Funds */}
        <div style={{
          background: '#181820',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '24px',
          padding: '24px'
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#fff', margin: 0, marginBottom: '20px' }}>
            Available Funds
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '12px' }}>
            {funds.map((fund) => (
              <motion.div
                key={fund.code}
                whileHover={{ borderColor: 'rgba(0,214,143,0.3)' }}
                style={{
                  padding: '16px',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.02)',
                  transition: 'border-color 0.2s'
                }}
              >
                <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#fff', margin: 0, marginBottom: '4px' }}>
                  {fund.name}
                </h4>
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', margin: 0, marginBottom: '8px' }}>
                  Code: {fund.code}
                </p>
                <p style={{ fontSize: '18px', fontWeight: 600, color: '#00D68F', margin: 0 }}>
                  ₹{fund.currentPrice}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default LootModeScreen;
