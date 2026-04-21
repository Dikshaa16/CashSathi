import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MessageSquare,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  Tag,
  Sparkles,
  BarChart3,
  Target,
  Activity,
  Smartphone,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { api } from '../../../services/api';

interface Transaction {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  merchant: string;
  description: string;
  transactionDate: string;
  createdAt: string;
}

export function SMSTransactionsScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    income: 0,
    expense: 0,
    totalAmount: 0
  });

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const response = await api.getTransactions({ limit: 100 });
      if (response.data) {
        setTransactions(response.data.transactions || []);
        calculateStats(response.data.transactions || []);
      }
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadTransactions();
    setTimeout(() => setRefreshing(false), 500);
  };

  const calculateStats = (txns: Transaction[]) => {
    const stats = {
      total: txns.length,
      income: txns.filter(t => t.type === 'income').length,
      expense: txns.filter(t => t.type === 'expense').length,
      totalAmount: txns.reduce((sum, t) => {
        return sum + (t.type === 'expense' ? -t.amount : t.amount);
      }, 0)
    };
    setStats(stats);
  };

  const formatAmount = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 48) return 'Yesterday';
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0B0B0F" }}>
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 border-4 border-t-transparent rounded-full mx-auto mb-4"
            style={{ borderColor: "#00D68F", borderTopColor: "transparent" }}
          />
          <p style={{ color: "rgba(255,255,255,0.4)" }}>Loading transactions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-5 md:px-8 pt-5 md:pt-6 pb-24 md:pb-8" style={{ color: "#fff", minHeight: "100vh" }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #10B981, #059669)" }}>
            <MessageSquare size={20} strokeWidth={2} color="#fff" />
          </div>
          <div>
            <h1 style={{ fontSize: "28px", fontWeight: 600, color: "#fff" }}>SMS Transactions</h1>
          </div>
        </div>
        <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.4)" }}>
          Automatically track your spending from bank SMS messages
        </p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-2xl p-4"
          style={{ background: "#181820", border: "1px solid rgba(255,255,255,0.05)" }}
        >
          <div className="flex items-center gap-2 mb-2">
            <Activity size={14} strokeWidth={2} color="rgba(255,255,255,0.4)" />
            <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", letterSpacing: "0.5px" }}>TOTAL</p>
          </div>
          <p style={{ fontSize: "28px", fontWeight: 300, color: "#fff" }}>{stats.total}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="rounded-2xl p-4"
          style={{ background: "#181820", border: "1px solid rgba(255,255,255,0.05)" }}
        >
          <div className="flex items-center gap-2 mb-2">
            <ArrowDownLeft size={14} strokeWidth={2} color="#00D68F" />
            <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", letterSpacing: "0.5px" }}>INCOME</p>
          </div>
          <p style={{ fontSize: "28px", fontWeight: 300, color: "#00D68F" }}>{stats.income}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.11 }}
          className="rounded-2xl p-4"
          style={{ background: "#181820", border: "1px solid rgba(255,255,255,0.05)" }}
        >
          <div className="flex items-center gap-2 mb-2">
            <ArrowUpRight size={14} strokeWidth={2} color="#EF4444" />
            <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", letterSpacing: "0.5px" }}>EXPENSES</p>
          </div>
          <p style={{ fontSize: "28px", fontWeight: 300, color: "#EF4444" }}>{stats.expense}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
          className="rounded-2xl p-4"
          style={{ background: "#181820", border: "1px solid rgba(255,255,255,0.05)" }}
        >
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={14} strokeWidth={2} color={stats.totalAmount >= 0 ? "#00D68F" : "#EF4444"} />
            <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", letterSpacing: "0.5px" }}>NET</p>
          </div>
          <p style={{ fontSize: "24px", fontWeight: 300, color: stats.totalAmount >= 0 ? "#00D68F" : "#EF4444" }}>
            {formatAmount(stats.totalAmount)}
          </p>
        </motion.div>
      </div>

      {/* Refresh Button */}
      <motion.button
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.17 }}
        whileTap={{ scale: 0.97 }}
        onClick={handleRefresh}
        disabled={refreshing}
        className="flex items-center gap-2 px-4 py-2.5 rounded-xl mb-6"
        style={{
          background: "linear-gradient(135deg, #00D68F, #00b377)",
          border: "1px solid rgba(0,214,143,0.3)",
          boxShadow: "0 4px 20px rgba(0,214,143,0.2)",
        }}
      >
        <RefreshCw size={16} strokeWidth={2} color="#fff" className={refreshing ? "animate-spin" : ""} />
        <span style={{ fontSize: "14px", color: "#fff", fontWeight: 500 }}>
          {refreshing ? "Refreshing..." : "Refresh Transactions"}
        </span>
      </motion.button>

      {/* Transactions List */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-3xl p-5"
        style={{ background: "#181820", border: "1px solid rgba(255,255,255,0.05)" }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 style={{ fontSize: "16px", fontWeight: 600, color: "#fff" }}>Recent Transactions</h2>
          <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)" }}>
            From your bank messages
          </p>
        </div>

        {transactions.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "rgba(16,185,129,0.1)" }}>
              <Smartphone size={32} strokeWidth={1.5} color="#10B981" />
            </div>
            <p style={{ fontSize: "15px", color: "rgba(255,255,255,0.6)", marginBottom: "16px" }}>
              No transactions yet
            </p>
            <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", marginBottom: "24px" }}>
              Connect your phone to automatically track your spending
            </p>

            {/* Instructions Card */}
            <div className="rounded-2xl p-6 max-w-md mx-auto text-left" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
              <div className="flex items-center gap-2 mb-4">
                <Smartphone size={18} strokeWidth={2} color="#10B981" />
                <h3 style={{ fontSize: "14px", fontWeight: 600, color: "#fff" }}>How to Get Started</h3>
              </div>
              <ol className="space-y-3">
                {[
                  { icon: Smartphone, text: "Open FINSATHI on your phone" },
                  { icon: CheckCircle, text: "Sign in to your account" },
                  { icon: MessageSquare, text: 'Tap "Sync Bank Messages"' },
                  { icon: AlertCircle, text: "Allow access to read SMS" },
                  { icon: RefreshCw, text: 'Tap "Sync Now" to upload' },
                  { icon: Sparkles, text: "Your transactions appear here!" },
                ].map((step, i) => {
                  const Icon = step.icon;
                  return (
                    <li key={i} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: "rgba(16,185,129,0.1)" }}>
                        <Icon size={14} strokeWidth={2} color="#10B981" />
                      </div>
                      <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.6)" }}>
                        {step.text}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence>
              {transactions.map((transaction, i) => (
                <motion.div
                  key={transaction.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-center gap-3 p-4 rounded-2xl"
                  style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}
                >
                  {/* Icon */}
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: transaction.type === 'income' ? "rgba(0,214,143,0.1)" : "rgba(239,68,68,0.1)" }}>
                    {transaction.type === 'income' ? (
                      <ArrowDownLeft size={18} strokeWidth={2} color="#00D68F" />
                    ) : (
                      <ArrowUpRight size={18} strokeWidth={2} color="#EF4444" />
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p style={{ fontSize: "14px", fontWeight: 500, color: "#fff" }}>
                        {transaction.merchant || 'Unknown Merchant'}
                      </p>
                      <span className="px-2 py-0.5 rounded-full" style={{ fontSize: "10px", background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.4)" }}>
                        {transaction.category}
                      </span>
                    </div>
                    <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>
                      {transaction.description || 'No description'}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Calendar size={11} strokeWidth={2} color="rgba(255,255,255,0.25)" />
                      <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)" }}>
                        {formatDate(transaction.transactionDate)}
                      </p>
                    </div>
                  </div>

                  {/* Amount */}
                  <div className="text-right">
                    <p style={{ fontSize: "16px", fontWeight: 600, color: transaction.type === 'income' ? "#00D68F" : "#EF4444" }}>
                      {transaction.type === 'income' ? '+' : '-'}{formatAmount(transaction.amount)}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.div>

      {/* AI Insights */}
      {transactions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="rounded-3xl p-5 mt-6"
          style={{
            background: "linear-gradient(135deg, rgba(124,58,237,0.08), rgba(124,58,237,0.02))",
            border: "1px solid rgba(124,58,237,0.15)",
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={18} strokeWidth={2} color="#7C3AED" />
            <h2 style={{ fontSize: "16px", fontWeight: 600, color: "#fff" }}>AI Insights</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
              <div className="flex items-center gap-2 mb-2">
                <Target size={14} strokeWidth={2} color="#00D68F" />
                <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)" }}>TOP CATEGORY</p>
              </div>
              <p style={{ fontSize: "20px", fontWeight: 500, color: "#00D68F" }}>
                {getMostFrequentCategory(transactions)}
              </p>
              <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", marginTop: "4px" }}>
                Most frequent spending
              </p>
            </div>

            <div className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 size={14} strokeWidth={2} color="#5B8DEF" />
                <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)" }}>AVERAGE</p>
              </div>
              <p style={{ fontSize: "20px", fontWeight: 500, color: "#5B8DEF" }}>
                {formatAmount(getAverageAmount(transactions))}
              </p>
              <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", marginTop: "4px" }}>
                Per transaction
              </p>
            </div>

            <div className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
              <div className="flex items-center gap-2 mb-2">
                <Activity size={14} strokeWidth={2} color="#7C3AED" />
                <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)" }}>TREND</p>
              </div>
              <p style={{ fontSize: "20px", fontWeight: 500, color: "#7C3AED" }}>
                {getSpendingTrend(transactions)}
              </p>
              <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", marginTop: "4px" }}>
                Compared to average
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

// Helper functions
function getMostFrequentCategory(transactions: Transaction[]): string {
  const categories = transactions.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const sorted = Object.entries(categories).sort((a, b) => b[1] - a[1]);
  return sorted[0]?.[0] || 'N/A';
}

function getAverageAmount(transactions: Transaction[]): number {
  if (transactions.length === 0) return 0;
  const total = transactions.reduce((sum, t) => sum + t.amount, 0);
  return total / transactions.length;
}

function getSpendingTrend(transactions: Transaction[]): string {
  if (transactions.length < 2) return 'Stable';
  
  const recent = transactions.slice(0, Math.floor(transactions.length / 2));
  const older = transactions.slice(Math.floor(transactions.length / 2));
  
  const recentAvg = recent.reduce((sum, t) => sum + t.amount, 0) / recent.length;
  const olderAvg = older.reduce((sum, t) => sum + t.amount, 0) / older.length;
  
  const diff = ((recentAvg - olderAvg) / olderAvg) * 100;
  
  if (diff > 10) return 'Increasing';
  if (diff < -10) return 'Decreasing';
  return 'Stable';
}
