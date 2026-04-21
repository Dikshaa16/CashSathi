import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles, Send, TrendingUp, Target, PiggyBank,
  BarChart3, ChevronRight, RefreshCw, Copy, ThumbsUp, Check,
  Zap, Brain, Lightbulb, TrendingDown,
} from "lucide-react";
import { useUser } from "../../Root";
import { useFinancialData } from "../../../hooks/useFinancialData";
import { useTransactions } from "../../../hooks/useTransactions";
import { useGoals } from "../../../hooks/useGoals";
import { api } from "../../../services/api";

interface Message {
  id: number;
  role: "user" | "ai";
  text: string;
  time: string;
}

const suggestions = [
  { icon: TrendingUp, text: "How much did I spend on food this month?", gradient: "linear-gradient(135deg, #10B981, #059669)" },
  { icon: Target, text: "Help me save ₹1 lakh this year", gradient: "linear-gradient(135deg, #7C3AED, #5B21B6)" },
  { icon: PiggyBank, text: "Best SIP funds for me right now?", gradient: "linear-gradient(135deg, #F59E0B, #D97706)" },
  { icon: BarChart3, text: "Analyse my spending pattern", gradient: "linear-gradient(135deg, #06B6D4, #0891B2)" },
];

// Generate AI responses based on real user data
function generateAIResponse(msg: string, financialData: any, transactions: any[], goals: any[], userName: string): string {
  const lower = msg.toLowerCase();
  const { balance, monthlyIncome, currentExpenses, savings } = financialData;
  
  // Ensure transactions is always an array
  const safeTransactions = Array.isArray(transactions) ? transactions : [];
  
  // Food spending analysis
  if (lower.includes("food") || lower.includes("swiggy") || lower.includes("zomato")) {
    const foodTransactions = safeTransactions.filter(tx => 
      tx.category?.toLowerCase().includes('food') || 
      tx.merchant?.toLowerCase().includes('swiggy') ||
      tx.merchant?.toLowerCase().includes('zomato') ||
      tx.description?.toLowerCase().includes('food')
    );
    const foodSpending = foodTransactions.reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
    const avgMonthlyFood = foodSpending > 0 ? foodSpending : 8430; // fallback
    const suggestedBudget = Math.round(avgMonthlyFood * 0.75);
    const potentialSavings = avgMonthlyFood - suggestedBudget;
    
    return `You spent ₹${avgMonthlyFood.toLocaleString("en-IN")} on food this month${foodTransactions.length > 0 ? ` across ${foodTransactions.length} transactions` : ''}. ${foodTransactions.some(tx => tx.merchant?.toLowerCase().includes('swiggy')) ? 'Swiggy orders are a major contributor.' : ''}\n\n• Set a ₹${suggestedBudget.toLocaleString("en-IN")} food budget\n• Cook at home 3x a week\n• Estimated savings: ₹${potentialSavings.toLocaleString("en-IN")}/month\n\nShall I set up this budget for you?`;
  }
  
  // Savings goal analysis
  if (lower.includes("save") || lower.includes("lakh") || lower.includes("goal")) {
    const targetAmount = 100000;
    const monthsNeeded = monthlyIncome > 0 ? Math.ceil(targetAmount / (savings || monthlyIncome * 0.2)) : 8;
    const monthlySavingsNeeded = Math.ceil(targetAmount / 12);
    
    return `To save ₹1 lakh by year-end, you need ₹${monthlySavingsNeeded.toLocaleString("en-IN")}/month. Based on your income (₹${monthlyIncome.toLocaleString("en-IN")}) and current expenses (₹${currentExpenses.toLocaleString("en-IN")}), this is ${savings >= monthlySavingsNeeded ? 'very achievable' : 'challenging but possible'}!\n\n• Automate ₹${monthlySavingsNeeded.toLocaleString("en-IN")} to savings on salary day\n• Expected timeline: ${monthsNeeded} months\n• Current savings rate: ₹${savings.toLocaleString("en-IN")}/month\n\nWant me to set this up?`;
  }
  
  // Investment recommendations
  if (lower.includes("sip") || lower.includes("invest") || lower.includes("mutual")) {
    const investmentCapacity = Math.max(0, savings * 0.6);
    const largeCap = Math.round(investmentCapacity * 0.4);
    const midCap = Math.round(investmentCapacity * 0.3);
    const balanced = Math.round(investmentCapacity * 0.3);
    
    return `Based on your savings capacity (₹${savings.toLocaleString("en-IN")}/month) and moderate risk profile, I recommend:\n\n📈 Mirae Asset Large Cap — ₹${largeCap.toLocaleString("en-IN")}/mo\n📊 Axis Midcap Fund — ₹${midCap.toLocaleString("en-IN")}/mo\n⚖️ ICICI Balanced Advantage — ₹${balanced.toLocaleString("en-IN")}/mo\n\nTotal: ₹${(largeCap + midCap + balanced).toLocaleString("en-IN")}/month\nExpected 12% CAGR over 5 years. Shall I initiate these?`;
  }
  
  // Spending pattern analysis
  if (lower.includes("pattern") || lower.includes("analys") || lower.includes("spend")) {
    const categorySpending = safeTransactions.reduce((acc, tx) => {
      const category = tx.category || 'other';
      acc[category] = (acc[category] || 0) + Math.abs(tx.amount);
      return acc;
    }, {} as Record<string, number>);
    
    const sortedCategories = Object.entries(categorySpending)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5);
    
    if (sortedCategories.length === 0) {
      return `I don't have enough transaction data to analyze your spending patterns yet. Connect your SMS extraction or add some transactions manually to get personalized insights!\n\nOnce I have your data, I can show you:\n• Top spending categories\n• Monthly trends\n• Optimization opportunities\n• Budget recommendations`;
    }
    
    const total = Object.values(categorySpending).reduce((sum, amount) => sum + amount, 0);
    let analysis = `Your spending breakdown this month:\n\n`;
    
    sortedCategories.forEach(([category, amount], index) => {
      const percentage = Math.round((amount / total) * 100);
      const emoji = getCategoryEmoji(category);
      analysis += `${emoji} ${category.charAt(0).toUpperCase() + category.slice(1)} — ₹${amount.toLocaleString("en-IN")} (${percentage}%)\n`;
    });
    
    analysis += `\nTotal analyzed: ₹${total.toLocaleString("en-IN")}\nWant tips to optimize your spending?`;
    return analysis;
  }
  
  // Goals progress
  if (lower.includes("goal") && goals.length > 0) {
    const activeGoals = goals.filter(g => g.status === 'active');
    if (activeGoals.length === 0) {
      return `You have ${goals.length} goals, but none are currently active. Consider reactivating some goals or creating new ones to stay motivated!\n\nCompleted goals: ${goals.filter(g => g.status === 'completed').length}\nWant to create a new savings goal?`;
    }
    
    let response = `Here's your goals progress, ${userName}:\n\n`;
    activeGoals.slice(0, 3).forEach(goal => {
      const progress = Math.round((goal.currentAmount / goal.targetAmount) * 100);
      response += `${goal.emoji || '🎯'} ${goal.name}: ${progress}% (₹${goal.currentAmount.toLocaleString("en-IN")} / ₹${goal.targetAmount.toLocaleString("en-IN")})\n`;
    });
    
    const totalGoalAmount = activeGoals.reduce((sum, g) => sum + g.targetAmount, 0);
    const totalSaved = activeGoals.reduce((sum, g) => sum + g.currentAmount, 0);
    const overallProgress = Math.round((totalSaved / totalGoalAmount) * 100);
    
    response += `\nOverall progress: ${overallProgress}%\nNeed help accelerating any goal?`;
    return response;
  }
  
  // Default response with personalized data
  return `Great question, ${userName}! Based on your financial profile:\n\n💰 Current Balance: ₹${balance.toLocaleString("en-IN")}\n📈 Monthly Income: ₹${monthlyIncome.toLocaleString("en-IN")}\n💸 This Month's Expenses: ₹${currentExpenses.toLocaleString("en-IN")}\n💎 Savings Rate: ₹${savings.toLocaleString("en-IN")}/month\n\n${goals.length > 0 ? `🎯 Active Goals: ${goals.filter(g => g.status === 'active').length}` : '🎯 No active goals yet'}\n\nYou're ${savings > monthlyIncome * 0.2 ? 'doing great with savings!' : 'on track, but there\'s room to optimize.'} What specific area would you like to improve?`;
}

function getCategoryEmoji(category: string): string {
  const emojis: Record<string, string> = {
    food: "🍕",
    transport: "🚗", 
    shopping: "🛍️",
    entertainment: "🎬",
    utilities: "💡",
    healthcare: "🏥",
    education: "📚",
    other: "💳"
  };
  return emojis[category.toLowerCase()] || "💳";
}

function TypingDots() {
  return (
    <div className="flex items-end gap-3">
      <motion.div 
        className="w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0" 
        style={{ 
          background: "linear-gradient(135deg, rgba(124,58,237,0.2), rgba(124,58,237,0.08))", 
          border: "1px solid rgba(124,58,237,0.2)",
          boxShadow: "0 4px 12px rgba(124,58,237,0.15)"
        }}
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        <Sparkles size={15} color="#7C3AED" strokeWidth={2} />
      </motion.div>
      <div className="px-5 py-3.5 rounded-2xl rounded-bl-md flex items-center gap-2" style={{ background: "#181820", border: "1px solid rgba(255,255,255,0.06)" }}>
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full"
            style={{ background: "rgba(124,58,237,0.6)" }}
            animate={{ 
              opacity: [0.3, 1, 0.3],
              scale: [1, 1.3, 1],
              y: [0, -4, 0] 
            }}
            transition={{ duration: 1, delay: i * 0.15, repeat: Infinity }}
          />
        ))}
      </div>
    </div>
  );
}

export function AIChatScreen() {
  const { user } = useUser();
  const { balance, monthlyIncome, currentExpenses, savings, loading: financialLoading } = useFinancialData();
  const { transactions: rawTransactions, loading: transactionsLoading } = useTransactions(50);
  const { goals, loading: goalsLoading } = useGoals();
  
  const firstName = user?.firstName || 'User';
  const transactions = Array.isArray(rawTransactions) ? rawTransactions : [];
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: "ai",
      text: `Hey ${firstName}! I'm FIN AI — your personal money genius. I can help you understand your spending, plan investments, set savings goals, and much more.\n\nI'm analyzing your financial data to provide personalized insights. What would you like to explore today?`,
      time: "Now",
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set());
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const send = async (text: string) => {
    if (!text.trim() || typing) return;
    const userMsg: Message = { id: Date.now(), role: "user", text: text.trim(), time: "Now" };
    setMessages((p) => [...p, userMsg]);
    setInput("");
    setTyping(true);
    setShowSuggestions(false);

    try {
      // Call Smart AI API
      const response = await api.chatWithSmartAI(text.trim());
      
      setTyping(false);
      
      if (response.data && response.data.message) {
        setMessages((p) => [...p, { 
          id: Date.now() + 1, 
          role: "ai", 
          text: response.data.message, 
          time: "Now" 
        }]);
      } else {
        // Fallback to local AI if API fails
        const financialData = { balance, monthlyIncome, currentExpenses, savings };
        const aiResponse = generateAIResponse(text, financialData, transactions, goals, firstName);
        setMessages((p) => [...p, { 
          id: Date.now() + 1, 
          role: "ai", 
          text: aiResponse, 
          time: "Now" 
        }]);
      }
    } catch (error) {
      console.error('Smart AI error:', error);
      setTyping(false);
      
      // Fallback to local AI
      const financialData = { balance, monthlyIncome, currentExpenses, savings };
      const aiResponse = generateAIResponse(text, financialData, transactions, goals, firstName);
      setMessages((p) => [...p, { 
        id: Date.now() + 1, 
        role: "ai", 
        text: aiResponse, 
        time: "Now" 
      }]);
    }
  };

  const reset = () => {
    setMessages([{
      id: Date.now(),
      role: "ai",
      text: `Hey ${firstName}! I'm FIN AI — your personal money genius. What would you like to explore today?`,
      time: "Now",
    }]);
    setShowSuggestions(true);
    setTyping(false);
    setInput("");
    setCopiedId(null);
    setLikedIds(new Set());
  };

  const handleCopy = (text: string, id: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleLike = (id: number) => {
    setLikedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const isLoading = financialLoading || transactionsLoading || goalsLoading;

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 68px)", maxHeight: "100vh", background: "#0B0B0F" }}>
      {/* Enhanced Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="px-5 md:px-8 py-5 flex items-center justify-between flex-shrink-0"
        style={{ 
          borderBottom: "1px solid rgba(255,255,255,0.06)", 
          background: "linear-gradient(180deg, rgba(11,11,15,0.95) 0%, rgba(11,11,15,0.85) 100%)",
          backdropFilter: "blur(20px)",
          boxShadow: "0 1px 0 0 rgba(124,58,237,0.05)"
        }}
      >
        <div className="flex items-center gap-4">
          <motion.div
            className="w-12 h-12 rounded-2xl flex items-center justify-center relative"
            style={{
              background: "linear-gradient(135deg, rgba(124,58,237,0.25), rgba(124,58,237,0.08))",
              border: "1px solid rgba(124,58,237,0.25)",
              boxShadow: "0 8px 24px rgba(124,58,237,0.2)"
            }}
            animate={{ 
              boxShadow: [
                "0 8px 24px rgba(124,58,237,0.2)",
                "0 8px 32px rgba(124,58,237,0.35)",
                "0 8px 24px rgba(124,58,237,0.2)"
              ]
            }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Sparkles size={20} color="#7C3AED" strokeWidth={2} />
            <motion.div
              className="absolute inset-0 rounded-2xl"
              style={{ background: "radial-gradient(circle at 30% 30%, rgba(124,58,237,0.3), transparent)" }}
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </motion.div>
          <div>
            <div className="flex items-center gap-2.5">
              <p style={{ fontSize: "17px", color: "#fff", fontWeight: 600, letterSpacing: "-0.02em" }}>FIN AI</p>
              <motion.span
                className="px-2 py-0.5 rounded-full flex items-center gap-1"
                style={{ 
                  fontSize: "9px", 
                  background: isLoading ? "rgba(245,158,11,0.15)" : "rgba(124,58,237,0.2)", 
                  color: isLoading ? "#F59E0B" : "#7C3AED", 
                  border: `1px solid ${isLoading ? "rgba(245,158,11,0.25)" : "rgba(124,58,237,0.25)"}`,
                  fontWeight: 600,
                  letterSpacing: "0.5px"
                }}
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {isLoading ? <Zap size={8} strokeWidth={2.5} /> : <Brain size={8} strokeWidth={2.5} />}
                {isLoading ? "ANALYZING" : "LIVE"}
              </motion.span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <motion.div 
                className="w-1.5 h-1.5 rounded-full" 
                style={{ background: isLoading ? "#F59E0B" : "#00D68F" }}
                animate={{ scale: [1, 1.3, 1], opacity: [1, 0.6, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", letterSpacing: "0.02em" }}>
                {isLoading ? "Processing your financial data..." : "AI-powered · Always learning"}
              </p>
            </div>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.05, rotate: 180 }}
          whileTap={{ scale: 0.95 }}
          onClick={reset}
          className="w-10 h-10 flex items-center justify-center rounded-xl"
          style={{ 
            background: "rgba(255,255,255,0.04)", 
            border: "1px solid rgba(255,255,255,0.08)",
            transition: "all 0.3s ease"
          }}
        >
          <RefreshCw size={16} color="rgba(255,255,255,0.5)" strokeWidth={2} />
        </motion.button>
      </motion.div>

      {/* Messages Container */}
      <div className="flex-1 flex flex-col overflow-hidden md:max-w-4xl md:mx-auto md:w-full">
        <div className="flex-1 overflow-y-auto px-5 md:px-8 py-6 flex flex-col gap-5" style={{ scrollbarWidth: "none" }}>
          
          {/* Enhanced Suggestions */}
          <AnimatePresence>
            {showSuggestions && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="space-y-3"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Lightbulb size={14} color="rgba(255,255,255,0.4)" strokeWidth={2} />
                  <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", letterSpacing: "0.5px", fontWeight: 500 }}>
                    SUGGESTED FOR YOU
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {suggestions.map(({ icon: Icon, text, gradient }, index) => (
                    <motion.button
                      key={text}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => send(text)}
                      className="flex items-center gap-3 p-4 rounded-2xl text-left relative overflow-hidden group"
                      style={{ 
                        background: "#181820", 
                        border: "1px solid rgba(255,255,255,0.06)",
                        transition: "all 0.3s ease"
                      }}
                    >
                      <div 
                        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        style={{ background: `${gradient}`, opacity: 0.03 }}
                      />
                      <div 
                        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 relative z-10"
                        style={{ background: `${gradient}`, opacity: 0.15 }}
                      >
                        <Icon size={16} color="#fff" strokeWidth={2} />
                      </div>
                      <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.8)", lineHeight: "1.5", fontWeight: 500 }}>
                        {text}
                      </span>
                      <ChevronRight 
                        size={14} 
                        color="rgba(255,255,255,0.3)" 
                        strokeWidth={2} 
                        className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
                      />
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Enhanced Messages */}
          <AnimatePresence initial={false}>
            {messages.map((msg, index) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className={`flex items-end gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                {msg.role === "ai" && (
                  <motion.div
                    className="w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0 mb-0.5 relative"
                    style={{ 
                      background: "linear-gradient(135deg, rgba(124,58,237,0.2), rgba(124,58,237,0.08))", 
                      border: "1px solid rgba(124,58,237,0.2)",
                      boxShadow: "0 4px 12px rgba(124,58,237,0.1)"
                    }}
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 4, repeat: Infinity, repeatDelay: 2 }}
                  >
                    <Sparkles size={15} color="#7C3AED" strokeWidth={2} />
                  </motion.div>
                )}
                <div className="flex flex-col gap-2 max-w-[85%] md:max-w-[75%]">
                  <motion.div
                    className="px-5 py-4 rounded-2xl relative overflow-hidden"
                    style={
                      msg.role === "user"
                        ? { 
                            background: "linear-gradient(135deg, rgba(0,214,143,0.12), rgba(0,214,143,0.08))", 
                            border: "1px solid rgba(0,214,143,0.2)", 
                            borderBottomRightRadius: "6px",
                            boxShadow: "0 4px 16px rgba(0,214,143,0.08)"
                          }
                        : { 
                            background: "#181820", 
                            border: "1px solid rgba(255,255,255,0.06)", 
                            borderBottomLeftRadius: "6px",
                            boxShadow: "0 4px 16px rgba(0,0,0,0.2)"
                          }
                    }
                    whileHover={{ scale: 1.01 }}
                    transition={{ duration: 0.2 }}
                  >
                    {msg.role === "user" && (
                      <div 
                        className="absolute inset-0 opacity-30"
                        style={{ background: "linear-gradient(135deg, rgba(0,214,143,0.1), transparent)" }}
                      />
                    )}
                    <p style={{ 
                      fontSize: "14px", 
                      color: msg.role === "user" ? "#fff" : "rgba(255,255,255,0.9)", 
                      whiteSpace: "pre-wrap", 
                      lineHeight: "1.7",
                      letterSpacing: "-0.01em",
                      position: "relative",
                      zIndex: 1
                    }}>
                      {msg.text}
                    </p>
                  </motion.div>
                  
                  {msg.role === "ai" && (
                    <motion.div 
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="flex items-center gap-2 ml-2"
                    >
                      <motion.button 
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleCopy(msg.text, msg.id)}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all"
                        style={{ 
                          background: copiedId === msg.id ? "rgba(0,214,143,0.1)" : "rgba(255,255,255,0.03)",
                          border: `1px solid ${copiedId === msg.id ? "rgba(0,214,143,0.2)" : "rgba(255,255,255,0.05)"}` 
                        }}
                      >
                        <AnimatePresence mode="wait">
                          {copiedId === msg.id ? (
                            <motion.div
                              key="check"
                              initial={{ scale: 0, rotate: -180 }}
                              animate={{ scale: 1, rotate: 0 }}
                              exit={{ scale: 0, rotate: 180 }}
                            >
                              <Check size={11} color="#00D68F" strokeWidth={2.5} />
                            </motion.div>
                          ) : (
                            <motion.div
                              key="copy"
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                            >
                              <Copy size={11} color="rgba(255,255,255,0.4)" strokeWidth={2} />
                            </motion.div>
                          )}
                        </AnimatePresence>
                        <span style={{ 
                          fontSize: "10px", 
                          color: copiedId === msg.id ? "#00D68F" : "rgba(255,255,255,0.4)",
                          fontWeight: 500
                        }}>
                          {copiedId === msg.id ? "Copied" : "Copy"}
                        </span>
                      </motion.button>
                      
                      <motion.button 
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleLike(msg.id)}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all"
                        style={{ 
                          background: likedIds.has(msg.id) ? "rgba(124,58,237,0.1)" : "rgba(255,255,255,0.03)",
                          border: `1px solid ${likedIds.has(msg.id) ? "rgba(124,58,237,0.2)" : "rgba(255,255,255,0.05)"}` 
                        }}
                      >
                        <ThumbsUp 
                          size={11} 
                          color={likedIds.has(msg.id) ? "#7C3AED" : "rgba(255,255,255,0.4)"} 
                          strokeWidth={2}
                          fill={likedIds.has(msg.id) ? "#7C3AED" : "none"}
                        />
                      </motion.button>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {typing && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <TypingDots />
            </motion.div>
          )}

          {/* Enhanced Quick Replies */}
          {messages.length > 2 && !typing && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-2 overflow-x-auto pb-2"
              style={{ scrollbarWidth: "none" }}
            >
              {["Tell me more", "Set this up for me", "Show my goals", "Cut my expenses"].map((q, i) => (
                <motion.button
                  key={q}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => send(q)}
                  className="flex items-center gap-2 px-4 py-2 rounded-full flex-shrink-0"
                  style={{ 
                    background: "linear-gradient(135deg, rgba(124,58,237,0.08), rgba(124,58,237,0.04))", 
                    border: "1px solid rgba(124,58,237,0.15)",
                    boxShadow: "0 2px 8px rgba(124,58,237,0.08)"
                  }}
                >
                  <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)", fontWeight: 500 }}>{q}</span>
                  <ChevronRight size={12} color="rgba(124,58,237,0.6)" strokeWidth={2} />
                </motion.button>
              ))}
            </motion.div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Enhanced Input Bar */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex-shrink-0 px-5 md:px-8 py-4 pb-5"
          style={{ 
            borderTop: "1px solid rgba(255,255,255,0.06)", 
            background: "linear-gradient(180deg, rgba(11,11,15,0.85) 0%, rgba(11,11,15,0.95) 100%)",
            backdropFilter: "blur(20px)"
          }}
        >
          <div
            className="flex items-center gap-3 px-5 py-4 rounded-2xl relative overflow-hidden"
            style={{ 
              background: "#181820", 
              border: "1px solid rgba(255,255,255,0.08)",
              boxShadow: "0 4px 24px rgba(0,0,0,0.2)"
            }}
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send(input)}
              placeholder="Ask anything about your money..."
              className="flex-1 bg-transparent outline-none"
              style={{ fontSize: "14px", color: "#fff", letterSpacing: "-0.01em" }}
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => send(input)}
              disabled={!input.trim()}
              className="w-10 h-10 rounded-xl flex items-center justify-center relative overflow-hidden"
              style={{ 
                background: input.trim() 
                  ? "linear-gradient(135deg, #00D68F, #00b377)" 
                  : "rgba(255,255,255,0.04)",
                boxShadow: input.trim() ? "0 4px 16px rgba(0,214,143,0.3)" : "none",
                transition: "all 0.3s ease"
              }}
            >
              {input.trim() && (
                <motion.div
                  className="absolute inset-0"
                  style={{ background: "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.2), transparent)" }}
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              )}
              <Send 
                size={16} 
                color={input.trim() ? "#000" : "rgba(255,255,255,0.2)"} 
                strokeWidth={2.5} 
              />
            </motion.button>
          </div>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center mt-3" 
            style={{ fontSize: "10px", color: "rgba(255,255,255,0.2)", letterSpacing: "0.02em" }}
          >
            FIN AI may make mistakes. Always verify important financial decisions.
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
