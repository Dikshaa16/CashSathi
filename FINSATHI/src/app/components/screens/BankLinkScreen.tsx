import { useState } from 'react';
import { motion } from 'motion/react';
import { Building2, Shield, CheckCircle2, AlertCircle, RefreshCw, ArrowRight, Lock, Zap } from 'lucide-react';
import { useUser } from '../../Root';
import { api } from '../../../services/api';
import { toast } from 'sonner';

export function BankLinkScreen() {
  const { user, refreshUser } = useUser();
  const [step, setStep] = useState<'intro' | 'linking' | 'success'>('intro');
  const [loading, setLoading] = useState(false);
  const [mobileNumber, setMobileNumber] = useState(user?.phoneNumber || '');
  const [linkedAccounts, setLinkedAccounts] = useState<any[]>([]);

  const handleLinkBank = async () => {
    if (!mobileNumber || mobileNumber.length < 10) {
      toast.error('Please enter a valid mobile number');
      return;
    }

    setLoading(true);
    setStep('linking');

    try {
      // Step 1: Initiate linking
      const initiateResponse = await api.initiateBankLinking(mobileNumber);
      
      if (!initiateResponse.data) {
        throw new Error('Failed to initiate bank linking');
      }

      toast.success('Consent request initiated!');

      // Step 2: In production, user would approve in their banking app
      // For demo, we'll simulate approval after 2 seconds
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Step 3: Fetch bank data
      const fetchResponse = await api.fetchBankData(initiateResponse.data.consentHandle);

      if (fetchResponse.data && fetchResponse.data.accounts) {
        setLinkedAccounts(fetchResponse.data.accounts);
        setStep('success');
        await refreshUser();
        toast.success('Bank accounts linked successfully! 🎉');
      }

    } catch (error: any) {
      console.error('Bank linking error:', error);
      toast.error(error.message || 'Failed to link bank account');
      setStep('intro');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSync = async () => {
    setLoading(true);
    try {
      const response = await api.syncBankData();
      
      if (response.data && response.data.accounts) {
        setLinkedAccounts(response.data.accounts);
        setStep('success');
        await refreshUser();
        toast.success('Bank data synced! ✅');
      }
    } catch (error: any) {
      console.error('Sync error:', error);
      toast.error('Failed to sync bank data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-5 md:px-8 pt-5 md:pt-6 pb-32 md:pb-8" style={{ color: "#fff", minHeight: "100vh" }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-2">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, rgba(0,214,143,0.15), rgba(0,214,143,0.05))",
              border: "1px solid rgba(0,214,143,0.2)"
            }}
          >
            <Building2 size={24} color="#00D68F" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-4xl font-bold">Link Bank Account</h1>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "14px" }}>
              Sync your real bank balance & transactions
            </p>
          </div>
        </div>
      </motion.div>

      {step === 'intro' && (
        <div className="max-w-2xl mx-auto">
          {/* Security Banner */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-3xl mb-6"
            style={{
              background: "linear-gradient(135deg, rgba(124,58,237,0.12), rgba(124,58,237,0.04))",
              border: "1px solid rgba(124,58,237,0.2)"
            }}
          >
            <div className="flex items-start gap-4">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{ background: "rgba(124,58,237,0.2)" }}
              >
                <Shield size={24} color="#7C3AED" strokeWidth={2} />
              </div>
              <div>
                <h3 className="text-lg font-bold mb-2">100% Secure & RBI Approved</h3>
                <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.6)", lineHeight: "1.6" }}>
                  We use India's <strong>Account Aggregator framework</strong> (Sahamati). Your bank credentials are never shared with us. All data is encrypted end-to-end.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Features */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8"
          >
            {[
              { icon: Zap, title: 'Real-time Balance', desc: 'See your actual bank balance' },
              { icon: RefreshCw, title: 'Auto Sync', desc: 'Transactions sync automatically' },
              { icon: Lock, title: 'Bank-grade Security', desc: 'Military-grade encryption' },
              { icon: CheckCircle2, title: 'Multi-bank Support', desc: 'Link all your accounts' }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.05 }}
                className="p-5 rounded-2xl"
                style={{
                  background: "#181820",
                  border: "1px solid rgba(255,255,255,0.06)"
                }}
              >
                <feature.icon size={20} color="#00D68F" strokeWidth={2} className="mb-3" />
                <h4 className="font-semibold mb-1">{feature.title}</h4>
                <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)" }}>
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>

          {/* Mobile Number Input */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-6 rounded-3xl mb-6"
            style={{
              background: "#181820",
              border: "1px solid rgba(255,255,255,0.06)"
            }}
          >
            <label className="block text-sm font-medium mb-3" style={{ color: "rgba(255,255,255,0.7)" }}>
              Mobile Number (linked to bank account)
            </label>
            <input
              type="tel"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="+91 9876543210"
              className="w-full px-4 py-3 rounded-xl outline-none mb-4"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "#fff",
                fontSize: "16px"
              }}
            />

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleLinkBank}
              disabled={loading}
              className="w-full py-4 rounded-2xl font-semibold flex items-center justify-center gap-2"
              style={{
                background: "linear-gradient(135deg, #00D68F, #00b377)",
                color: "#000",
                boxShadow: "0 8px 24px rgba(0,214,143,0.3)"
              }}
            >
              {loading ? (
                <>
                  <RefreshCw size={20} className="animate-spin" />
                  <span>Connecting...</span>
                </>
              ) : (
                <>
                  <span>Link Bank Account</span>
                  <ArrowRight size={20} />
                </>
              )}
            </motion.button>

            <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", marginTop: "12px", textAlign: "center" }}>
              You'll be redirected to approve consent in your banking app
            </p>
          </motion.div>

          {/* Quick Demo Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleQuickSync}
            disabled={loading}
            className="w-full py-3 rounded-xl font-medium"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "rgba(255,255,255,0.7)"
            }}
          >
            Try Demo Mode (Sample Data)
          </motion.button>
        </div>
      )}

      {step === 'linking' && (
        <div className="max-w-md mx-auto text-center py-12">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, rgba(0,214,143,0.2), rgba(0,214,143,0.05))",
              border: "2px solid rgba(0,214,143,0.3)"
            }}
          >
            <RefreshCw size={32} color="#00D68F" />
          </motion.div>
          <h2 className="text-2xl font-bold mb-3">Connecting to your bank...</h2>
          <p style={{ color: "rgba(255,255,255,0.5)" }}>
            Please approve the consent request in your banking app
          </p>
        </div>
      )}

      {step === 'success' && (
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center mb-8"
          >
            <div
              className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, rgba(0,214,143,0.2), rgba(0,214,143,0.05))",
                border: "2px solid rgba(0,214,143,0.3)"
              }}
            >
              <CheckCircle2 size={40} color="#00D68F" strokeWidth={2} />
            </div>
            <h2 className="text-3xl font-bold mb-2">Successfully Linked! 🎉</h2>
            <p style={{ color: "rgba(255,255,255,0.6)" }}>
              Your bank accounts are now synced with FINSathi
            </p>
          </motion.div>

          {/* Linked Accounts */}
          <div className="space-y-4">
            {linkedAccounts.map((account, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-3xl"
                style={{
                  background: "#181820",
                  border: "1px solid rgba(255,255,255,0.06)"
                }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-lg">{account.bankName}</h3>
                    <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)" }}>
                      {account.accountType} • {account.accountNumber}
                    </p>
                  </div>
                  <div className="text-right">
                    <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>Balance</p>
                    <p className="text-2xl font-bold" style={{ color: "#00D68F" }}>
                      ₹{account.currentBalance.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
                  <CheckCircle2 size={14} color="#00D68F" />
                  <span>{account.transactions?.length || 0} transactions synced</span>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => window.location.href = '/'}
            className="w-full py-4 rounded-2xl font-semibold mt-6"
            style={{
              background: "linear-gradient(135deg, #00D68F, #00b377)",
              color: "#000"
            }}
          >
            Go to Dashboard
          </motion.button>
        </div>
      )}
    </div>
  );
}

export default BankLinkScreen;
