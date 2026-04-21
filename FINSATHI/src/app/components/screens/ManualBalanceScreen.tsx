import { useState } from 'react';
import { motion } from 'motion/react';
import { Wallet, CheckCircle2, ArrowRight, IndianRupee, Building2, CreditCard } from 'lucide-react';
import { useUser } from '../../Root';
import { api } from '../../../services/api';
import { toast } from 'sonner';

export function ManualBalanceScreen() {
  const { user, refreshUser } = useUser();
  const [step, setStep] = useState<'input' | 'success'>('input');
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    bankBalance: '',
    upiId: user?.linkedUpiId || '',
    bankName: '',
    accountNumber: '',
    monthlyIncome: ''
  });

  const handleSubmit = async () => {
    if (!formData.bankBalance || parseFloat(formData.bankBalance) <= 0) {
      toast.error('Please enter your bank balance');
      return;
    }

    setLoading(true);

    try {
      // Update user wallet balance
      const balance = parseFloat(formData.bankBalance);
      const monthlyIncome = formData.monthlyIncome ? parseFloat(formData.monthlyIncome) : 0;

      // Update profile with balance and UPI ID
      const profileUpdate: any = {
        linkedUpiId: formData.upiId || undefined,
        walletBalance: balance
      };

      await api.updateUserProfile(profileUpdate);

      // Update financial profile
      if (monthlyIncome > 0) {
        await api.updateFinancialProfile({
          currentBalance: balance,
          monthlyIncome: monthlyIncome
        });
      }

      // Create a manual transaction to set the balance
      await api.createTransaction({
        amount: balance,
        type: 'income',
        category: 'income',
        description: `Initial Balance - ${formData.bankName || 'Bank Account'}`,
        merchant: formData.bankName || 'Bank',
        transactionDate: new Date().toISOString()
      });

      await refreshUser();
      setStep('success');
      toast.success('Balance updated successfully! 🎉');

    } catch (error: any) {
      console.error('Balance update error:', error);
      toast.error('Failed to update balance');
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
            <IndianRupee size={24} color="#00D68F" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-4xl font-bold">Add Your Real Balance</h1>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "14px" }}>
              Enter your actual bank balance to get started
            </p>
          </div>
        </div>
      </motion.div>

      {step === 'input' && (
        <div className="max-w-2xl mx-auto">
          {/* Info Banner */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-2xl mb-6"
            style={{
              background: "linear-gradient(135deg, rgba(0,214,143,0.12), rgba(0,214,143,0.04))",
              border: "1px solid rgba(0,214,143,0.2)"
            }}
          >
            <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.7)", lineHeight: "1.6" }}>
              💡 <strong>Your data is private</strong> - We only store what you enter. This helps our AI give you personalized financial advice based on your real money.
            </p>
          </motion.div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-6 rounded-3xl space-y-6"
            style={{
              background: "#181820",
              border: "1px solid rgba(255,255,255,0.06)"
            }}
          >
            {/* Bank Balance - Main Field */}
            <div>
              <label className="block text-sm font-medium mb-3" style={{ color: "rgba(255,255,255,0.7)" }}>
                <div className="flex items-center gap-2">
                  <Wallet size={16} />
                  <span>Current Bank Balance *</span>
                </div>
              </label>
              <div className="relative">
                <span 
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  ₹
                </span>
                <input
                  type="number"
                  value={formData.bankBalance}
                  onChange={(e) => setFormData({ ...formData, bankBalance: e.target.value })}
                  placeholder="50000"
                  className="w-full pl-12 pr-4 py-4 rounded-xl outline-none"
                  style={{
                    background: "rgba(0,214,143,0.05)",
                    border: "2px solid rgba(0,214,143,0.2)",
                    color: "#fff",
                    fontSize: "24px",
                    fontWeight: "600"
                  }}
                />
              </div>
              <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", marginTop: "8px" }}>
                Enter the total amount you have in your bank account(s)
              </p>
            </div>

            {/* UPI ID */}
            <div>
              <label className="block text-sm font-medium mb-3" style={{ color: "rgba(255,255,255,0.7)" }}>
                <div className="flex items-center gap-2">
                  <CreditCard size={16} />
                  <span>Your UPI ID (Optional)</span>
                </div>
              </label>
              <input
                type="text"
                value={formData.upiId}
                onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
                placeholder="yourname@paytm or 9876543210@upi"
                className="w-full px-4 py-3 rounded-xl outline-none"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "#fff",
                  fontSize: "15px",
                  fontFamily: "monospace"
                }}
              />
              <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", marginTop: "8px" }}>
                This will be used for receiving payments
              </p>
            </div>

            {/* Bank Name */}
            <div>
              <label className="block text-sm font-medium mb-3" style={{ color: "rgba(255,255,255,0.7)" }}>
                <div className="flex items-center gap-2">
                  <Building2 size={16} />
                  <span>Bank Name (Optional)</span>
                </div>
              </label>
              <input
                type="text"
                value={formData.bankName}
                onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                placeholder="HDFC Bank, ICICI, SBI, etc."
                className="w-full px-4 py-3 rounded-xl outline-none"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "#fff",
                  fontSize: "15px"
                }}
              />
            </div>

            {/* Account Number (Last 4 digits) */}
            <div>
              <label className="block text-sm font-medium mb-3" style={{ color: "rgba(255,255,255,0.7)" }}>
                Account Number - Last 4 Digits (Optional)
              </label>
              <input
                type="text"
                value={formData.accountNumber}
                onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                placeholder="1234"
                maxLength={4}
                className="w-full px-4 py-3 rounded-xl outline-none"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "#fff",
                  fontSize: "15px",
                  fontFamily: "monospace"
                }}
              />
              <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", marginTop: "8px" }}>
                For your reference only (e.g., XXXX1234)
              </p>
            </div>

            {/* Monthly Income */}
            <div>
              <label className="block text-sm font-medium mb-3" style={{ color: "rgba(255,255,255,0.7)" }}>
                Monthly Income (Optional)
              </label>
              <div className="relative">
                <span 
                  className="absolute left-4 top-1/2 -translate-y-1/2"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  ₹
                </span>
                <input
                  type="number"
                  value={formData.monthlyIncome}
                  onChange={(e) => setFormData({ ...formData, monthlyIncome: e.target.value })}
                  placeholder="50000"
                  className="w-full pl-8 pr-4 py-3 rounded-xl outline-none"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "#fff",
                    fontSize: "15px"
                  }}
                />
              </div>
              <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", marginTop: "8px" }}>
                Helps AI provide better savings recommendations
              </p>
            </div>

            {/* Submit Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSubmit}
              disabled={loading}
              className="w-full py-4 rounded-2xl font-semibold flex items-center justify-center gap-2 mt-6"
              style={{
                background: "linear-gradient(135deg, #00D68F, #00b377)",
                color: "#000",
                boxShadow: "0 8px 24px rgba(0,214,143,0.3)"
              }}
            >
              {loading ? (
                <span>Updating...</span>
              ) : (
                <>
                  <span>Save & Continue</span>
                  <ArrowRight size={20} />
                </>
              )}
            </motion.button>
          </motion.div>

          {/* Privacy Note */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center mt-6"
            style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)" }}
          >
            🔒 Your financial data is encrypted and stored securely
          </motion.div>
        </div>
      )}

      {step === 'success' && (
        <div className="max-w-md mx-auto text-center">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <div
              className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, rgba(0,214,143,0.2), rgba(0,214,143,0.05))",
                border: "2px solid rgba(0,214,143,0.3)"
              }}
            >
              <CheckCircle2 size={40} color="#00D68F" strokeWidth={2} />
            </div>
            <h2 className="text-3xl font-bold mb-3">All Set! 🎉</h2>
            <p style={{ color: "rgba(255,255,255,0.6)", marginBottom: "32px" }}>
              Your balance has been updated. Now you can track your real money!
            </p>

            {/* Balance Display */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="p-6 rounded-3xl mb-6"
              style={{
                background: "linear-gradient(135deg, rgba(0,214,143,0.12), rgba(0,214,143,0.04))",
                border: "1px solid rgba(0,214,143,0.2)"
              }}
            >
              <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.5)", marginBottom: "8px" }}>
                Your Balance
              </p>
              <p className="text-4xl font-bold" style={{ color: "#00D68F" }}>
                ₹{parseFloat(formData.bankBalance).toLocaleString('en-IN')}
              </p>
              {formData.bankName && (
                <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", marginTop: "8px" }}>
                  {formData.bankName} {formData.accountNumber && `• XXXX${formData.accountNumber}`}
                </p>
              )}
            </motion.div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => window.location.href = '/'}
              className="w-full py-4 rounded-2xl font-semibold"
              style={{
                background: "linear-gradient(135deg, #00D68F, #00b377)",
                color: "#000"
              }}
            >
              Go to Dashboard
            </motion.button>
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default ManualBalanceScreen;
