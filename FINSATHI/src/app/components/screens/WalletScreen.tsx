import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { 
  Wallet, 
  Send, 
  ArrowUpRight, 
  ArrowDownLeft,
  Plus,
  QrCode,
  TrendingUp
} from 'lucide-react';
import { useUser } from '../../Root';
import { useFinancialData } from '../../../hooks/useFinancialData';
import { useTransactions } from '../../../hooks/useTransactions';
import useWalletStore from '../../../store/walletStore';
import { Button } from '../ui/button';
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
import QRCode from 'qrcode';

export function WalletScreen() {
  const { user } = useUser();
  const { balance } = useFinancialData();
  const { transactions: rawTransactions, loading: transactionsLoading } = useTransactions(20);
  const { sendMoney, addMoney } = useWalletStore();
  
  // Ensure transactions is always an array
  const transactions = Array.isArray(rawTransactions) ? rawTransactions : [];
  const loading = transactionsLoading;
  const upiId = user?.linkedUpiId || user?.upiId || '';
  const [showSendModal, setShowSendModal] = useState(false);
  const [showAddMoneyModal, setShowAddMoneyModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  
  const [sendForm, setSendForm] = useState({
    upiId: '',
    amount: '',
    note: '',
    category: 'transfer'
  });

  const [addMoneyAmount, setAddMoneyAmount] = useState('');

  useEffect(() => {
    if (upiId && showQRModal) {
      QRCode.toDataURL(upiId, { 
        width: 300,
        color: {
          dark: '#00D68F',
          light: '#0B0B0F'
        }
      })
        .then(url => setQrCodeUrl(url))
        .catch(err => console.error(err));
    }
  }, [upiId, showQRModal]);

  const handleSendMoney = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await sendMoney(
      sendForm.upiId,
      parseFloat(sendForm.amount),
      sendForm.note,
      sendForm.category
    );
    
    if (result.success) {
      toast.success('Payment sent successfully! 💸');
      setShowSendModal(false);
      setSendForm({ upiId: '', amount: '', note: '', category: 'transfer' });
      // Reload page to refresh balance and transactions
      window.location.reload();
    } else {
      toast.error(result.message || 'Payment failed');
    }
  };

  const handleAddMoney = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await addMoney(parseFloat(addMoneyAmount));
    
    if (result.success) {
      toast.success('Money added successfully! 💰');
      setShowAddMoneyModal(false);
      setAddMoneyAmount('');
      // Reload page to refresh balance and transactions
      window.location.reload();
    } else {
      toast.error(result.message || 'Failed to add money');
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'food': return '🍔';
      case 'transport': return '🚗';
      case 'shopping': return '🛍️';
      case 'entertainment': return '🎬';
      case 'bills': return '📄';
      default: return '💸';
    }
  };

  return (
    <div style={{ background: '#0B0B0F', minHeight: '100vh', padding: '24px', paddingBottom: '120px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <Wallet size={28} style={{ color: '#00D68F' }} />
            <h1 style={{ fontSize: '28px', fontWeight: 600, color: '#fff', margin: 0 }}>Wallet</h1>
          </div>
          <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)', margin: 0 }}>
            Manage your payments
          </p>
        </div>

        {/* Balance Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            background: 'linear-gradient(135deg, #00D68F 0%, #00b377 100%)',
            borderRadius: '24px',
            padding: '32px',
            marginBottom: '24px',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 8px 32px rgba(0, 214, 143, 0.2)'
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
          
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '24px' }}>
              <div>
                <p style={{ fontSize: '12px', color: 'rgba(0,0,0,0.6)', marginBottom: '8px', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                  Total Balance
                </p>
                <h2 style={{ fontSize: '48px', fontWeight: 700, color: '#000', margin: 0, letterSpacing: '-1px' }}>
                  ₹{balance.toLocaleString('en-IN')}
                </h2>
              </div>
              <TrendingUp size={40} style={{ color: 'rgba(0,0,0,0.3)' }} />
            </div>
            
            <div style={{
              paddingTop: '20px',
              borderTop: '1px solid rgba(0,0,0,0.1)',
              marginBottom: '24px'
            }}>
              <p style={{ fontSize: '11px', color: 'rgba(0,0,0,0.5)', marginBottom: '6px', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                UPI ID
              </p>
              <p style={{ fontSize: '16px', fontFamily: 'monospace', color: '#000', fontWeight: 500 }}>
                {upiId || 'Loading...'}
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
              <Dialog open={showSendModal} onOpenChange={setShowSendModal}>
                <DialogTrigger asChild>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    style={{
                      background: 'rgba(0,0,0,0.15)',
                      border: '1px solid rgba(0,0,0,0.1)',
                      borderRadius: '12px',
                      padding: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      color: '#000',
                      fontSize: '13px',
                      fontWeight: 500
                    }}
                  >
                    <Send size={16} />
                    Send
                  </motion.button>
                </DialogTrigger>
                <DialogContent style={{ background: '#181820', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <DialogHeader>
                    <DialogTitle style={{ color: '#fff' }}>Send Money</DialogTitle>
                    <DialogDescription style={{ color: 'rgba(255,255,255,0.4)' }}>
                      Enter recipient details
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSendMoney} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <Label style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '8px', display: 'block' }}>UPI ID</Label>
                      <Input
                        placeholder="phone@finsathi"
                        value={sendForm.upiId}
                        onChange={(e) => setSendForm({ ...sendForm, upiId: e.target.value })}
                        required
                        style={{
                          background: '#0D0D14',
                          border: '1px solid rgba(255,255,255,0.06)',
                          color: '#fff'
                        }}
                      />
                    </div>
                    <div>
                      <Label style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '8px', display: 'block' }}>Amount</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        value={sendForm.amount}
                        onChange={(e) => setSendForm({ ...sendForm, amount: e.target.value })}
                        required
                        style={{
                          background: '#0D0D14',
                          border: '1px solid rgba(255,255,255,0.06)',
                          color: '#fff'
                        }}
                      />
                    </div>
                    <div>
                      <Label style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '8px', display: 'block' }}>Category</Label>
                      <Select value={sendForm.category} onValueChange={(value) => setSendForm({ ...sendForm, category: value })}>
                        <SelectTrigger style={{
                          background: '#0D0D14',
                          border: '1px solid rgba(255,255,255,0.06)',
                          color: '#fff'
                        }}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent style={{ background: '#181820', border: '1px solid rgba(255,255,255,0.06)' }}>
                          <SelectItem value="food">🍔 Food</SelectItem>
                          <SelectItem value="transport">🚗 Transport</SelectItem>
                          <SelectItem value="shopping">🛍️ Shopping</SelectItem>
                          <SelectItem value="entertainment">🎬 Entertainment</SelectItem>
                          <SelectItem value="bills">📄 Bills</SelectItem>
                          <SelectItem value="transfer">💸 Transfer</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '8px', display: 'block' }}>Note (Optional)</Label>
                      <Input
                        placeholder="Add a note"
                        value={sendForm.note}
                        onChange={(e) => setSendForm({ ...sendForm, note: e.target.value })}
                        style={{
                          background: '#0D0D14',
                          border: '1px solid rgba(255,255,255,0.06)',
                          color: '#fff'
                        }}
                      />
                    </div>
                    <Button 
                      type="submit" 
                      style={{
                        background: '#00D68F',
                        color: '#000',
                        fontWeight: 600,
                        width: '100%'
                      }}
                    >
                      Send Money
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>

              <Dialog open={showAddMoneyModal} onOpenChange={setShowAddMoneyModal}>
                <DialogTrigger asChild>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    style={{
                      background: 'rgba(0,0,0,0.15)',
                      border: '1px solid rgba(0,0,0,0.1)',
                      borderRadius: '12px',
                      padding: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      color: '#000',
                      fontSize: '13px',
                      fontWeight: 500
                    }}
                  >
                    <Plus size={16} />
                    Add
                  </motion.button>
                </DialogTrigger>
                <DialogContent style={{ background: '#181820', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <DialogHeader>
                    <DialogTitle style={{ color: '#fff' }}>Add Money</DialogTitle>
                    <DialogDescription style={{ color: 'rgba(255,255,255,0.4)' }}>
                      Add money to your wallet
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAddMoney} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <Label style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '8px', display: 'block' }}>Amount</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        value={addMoneyAmount}
                        onChange={(e) => setAddMoneyAmount(e.target.value)}
                        required
                        style={{
                          background: '#0D0D14',
                          border: '1px solid rgba(255,255,255,0.06)',
                          color: '#fff'
                        }}
                      />
                    </div>
                    <Button 
                      type="submit"
                      style={{
                        background: '#00D68F',
                        color: '#000',
                        fontWeight: 600,
                        width: '100%'
                      }}
                    >
                      Add Money
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>

              <Dialog open={showQRModal} onOpenChange={setShowQRModal}>
                <DialogTrigger asChild>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    style={{
                      background: 'rgba(0,0,0,0.15)',
                      border: '1px solid rgba(0,0,0,0.1)',
                      borderRadius: '12px',
                      padding: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      color: '#000',
                      fontSize: '13px',
                      fontWeight: 500
                    }}
                  >
                    <QrCode size={16} />
                    QR
                  </motion.button>
                </DialogTrigger>
                <DialogContent style={{ background: '#181820', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <DialogHeader>
                    <DialogTitle style={{ color: '#fff' }}>Receive Payment</DialogTitle>
                    <DialogDescription style={{ color: 'rgba(255,255,255,0.4)' }}>
                      Scan this QR code to receive payment
                    </DialogDescription>
                  </DialogHeader>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', padding: '16px' }}>
                    {qrCodeUrl && (
                      <div style={{
                        background: '#fff',
                        padding: '16px',
                        borderRadius: '16px'
                      }}>
                        <img src={qrCodeUrl} alt="QR Code" style={{ width: '256px', height: '256px', display: 'block' }} />
                      </div>
                    )}
                    <p style={{ 
                      textAlign: 'center', 
                      fontFamily: 'monospace', 
                      fontSize: '14px',
                      color: '#00D68F',
                      fontWeight: 500
                    }}>
                      {upiId}
                    </p>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </motion.div>

        {/* Transactions */}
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
            marginBottom: '20px'
          }}>
            Recent Transactions
          </h3>
          {loading ? (
            <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', padding: '40px 0' }}>
              Loading...
            </p>
          ) : transactions.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', padding: '40px 0' }}>
              No transactions yet
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {transactions.map((txn) => {
                // Determine if this is an outgoing or incoming transaction
                const isOutgoing = txn.type === 'expense' || txn.type === 'send';
                const isIncoming = txn.type === 'income' || txn.type === 'receive' || txn.type === 'addmoney';
                
                return (
                <motion.div
                  key={txn.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  whileHover={{ background: 'rgba(255,255,255,0.03)' }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px',
                    background: 'rgba(255,255,255,0.02)',
                    borderRadius: '16px',
                    border: '1px solid rgba(255,255,255,0.04)',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '12px',
                      background: isOutgoing
                        ? 'rgba(239, 68, 68, 0.1)' 
                        : 'rgba(0, 214, 143, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      {isOutgoing ? (
                        <ArrowUpRight size={24} style={{ color: '#EF4444' }} />
                      ) : (
                        <ArrowDownLeft size={24} style={{ color: '#00D68F' }} />
                      )}
                    </div>
                    <div>
                      <p style={{ 
                        fontSize: '15px', 
                        fontWeight: 500, 
                        color: '#fff',
                        margin: 0,
                        marginBottom: '4px'
                      }}>
                        {txn.merchant || txn.description || `${txn.category} Transaction`}
                      </p>
                      <p style={{ 
                        fontSize: '13px', 
                        color: 'rgba(255,255,255,0.4)',
                        margin: 0,
                        marginBottom: '2px'
                      }}>
                        {getCategoryIcon(txn.category)} {txn.category}
                      </p>
                      <p style={{ 
                        fontSize: '11px', 
                        color: 'rgba(255,255,255,0.3)',
                        margin: 0
                      }}>
                        {new Date(txn.transactionDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ 
                      fontSize: '18px', 
                      fontWeight: 600,
                      color: isOutgoing ? '#EF4444' : '#00D68F',
                      margin: 0,
                      marginBottom: '4px'
                    }}>
                      {isOutgoing ? '-' : '+'}₹{Math.abs(txn.amount).toLocaleString('en-IN')}
                    </p>
                    {txn.note && (
                      <p style={{ 
                        fontSize: '11px', 
                        color: 'rgba(255,255,255,0.3)',
                        margin: 0
                      }}>
                        {txn.note}
                      </p>
                    )}
                  </div>
                </motion.div>
              );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default WalletScreen;
