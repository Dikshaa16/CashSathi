const { User, Transaction, Goal, FinancialProfile, Investment, Squad } = require('../models');
const { Op } = require('sequelize');
const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

class SmartAIService {
  /**
   * Get comprehensive user context for AI
   */
  async getUserContext(userId) {
    try {
      // Get user profile
      const user = await User.findByPk(userId, {
        include: [{
          model: FinancialProfile,
          as: 'financialProfile'
        }]
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Get recent transactions (last 90 days)
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      
      const transactions = await Transaction.findAll({
        where: {
          userId,
          transactionDate: {
            [Op.gte]: ninetyDaysAgo
          }
        },
        order: [['transactionDate', 'DESC']],
        limit: 200
      });

      // Get goals
      const goals = await Goal.findAll({
        where: { userId },
        order: [['createdAt', 'DESC']]
      });

      // Get investments
      const investments = await Investment.findAll({
        where: { userId },
        order: [['createdAt', 'DESC']]
      });

      // Get squad memberships
      const squads = await Squad.findAll({
        where: {
          [Op.or]: [
            { creatorId: userId },
            { members: { [Op.like]: `%${userId}%` } }
          ]
        }
      });

      // Calculate spending analytics
      const analytics = this.calculateAnalytics(transactions);

      return {
        user: {
          name: `${user.firstName} ${user.lastName}`,
          email: user.email,
          walletBalance: user.walletBalance,
          finsathiScore: user.finsathiScore,
          upiId: user.linkedUpiId || user.upiId
        },
        financialProfile: user.financialProfile ? {
          monthlyIncome: user.financialProfile.monthlyIncome,
          currentBalance: user.financialProfile.currentBalance,
          fixedExpenses: user.financialProfile.fixedExpenses,
          averageDailySpending: user.financialProfile.averageDailySpending
        } : null,
        transactions: {
          total: transactions.length,
          recent: transactions.slice(0, 10).map(t => ({
            amount: t.amount,
            type: t.type,
            category: t.category,
            merchant: t.merchant,
            description: t.description,
            date: t.transactionDate
          })),
          summary: analytics
        },
        goals: {
          total: goals.length,
          active: goals.filter(g => g.status === 'active').length,
          completed: goals.filter(g => g.status === 'completed').length,
          list: goals.map(g => ({
            name: g.name,
            targetAmount: g.targetAmount,
            currentAmount: g.currentAmount,
            progress: Math.round((g.currentAmount / g.targetAmount) * 100),
            status: g.status,
            targetDate: g.targetDate
          }))
        },
        investments: {
          total: investments.length,
          totalInvested: investments.reduce((sum, inv) => sum + inv.amount, 0),
          list: investments.map(inv => ({
            fundName: inv.fundName,
            amount: inv.amount,
            type: inv.investmentType,
            returns: inv.currentValue - inv.amount
          }))
        },
        squads: {
          total: squads.length,
          list: squads.map(s => ({
            name: s.name,
            members: s.members ? s.members.split(',').length : 1,
            goalAmount: s.goalAmount,
            currentAmount: s.currentAmount
          }))
        }
      };
    } catch (error) {
      console.error('Error getting user context:', error);
      throw error;
    }
  }

  /**
   * Calculate spending analytics
   */
  calculateAnalytics(transactions) {
    const now = new Date();
    const thisMonth = transactions.filter(t => {
      const txDate = new Date(t.transactionDate);
      return txDate.getMonth() === now.getMonth() && 
             txDate.getFullYear() === now.getFullYear();
    });

    const lastMonth = transactions.filter(t => {
      const txDate = new Date(t.transactionDate);
      const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return txDate.getMonth() === lastMonthDate.getMonth() && 
             txDate.getFullYear() === lastMonthDate.getFullYear();
    });

    // Category breakdown
    const categorySpending = {};
    thisMonth.forEach(t => {
      if (t.type === 'expense') {
        const category = t.category || 'other';
        categorySpending[category] = (categorySpending[category] || 0) + Math.abs(t.amount);
      }
    });

    // Merchant analysis
    const merchantSpending = {};
    thisMonth.forEach(t => {
      if (t.merchant && t.type === 'expense') {
        merchantSpending[t.merchant] = (merchantSpending[t.merchant] || 0) + Math.abs(t.amount);
      }
    });

    const topMerchants = Object.entries(merchantSpending)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([merchant, amount]) => ({ merchant, amount }));

    // Calculate totals
    const thisMonthExpenses = thisMonth
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    const thisMonthIncome = thisMonth
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const lastMonthExpenses = lastMonth
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    const spendingTrend = lastMonthExpenses > 0 
      ? ((thisMonthExpenses - lastMonthExpenses) / lastMonthExpenses) * 100 
      : 0;

    return {
      thisMonth: {
        expenses: thisMonthExpenses,
        income: thisMonthIncome,
        savings: thisMonthIncome - thisMonthExpenses,
        transactionCount: thisMonth.length
      },
      lastMonth: {
        expenses: lastMonthExpenses
      },
      spendingTrend: Math.round(spendingTrend),
      categoryBreakdown: Object.entries(categorySpending)
        .sort(([,a], [,b]) => b - a)
        .map(([category, amount]) => ({ category, amount })),
      topMerchants
    };
  }

  /**
   * Generate AI response with full context
   */
  async generateSmartResponse(userId, userMessage) {
    try {
      // Get comprehensive user context
      const context = await this.getUserContext(userId);

      // Build system prompt with user data
      const systemPrompt = this.buildSystemPrompt(context);

      // Call Groq API
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: userMessage
          }
        ],
        model: 'llama-3.1-70b-versatile',
        temperature: 0.7,
        max_tokens: 1024,
        top_p: 1,
        stream: false
      });

      const aiResponse = completion.choices[0]?.message?.content || 
        "I'm having trouble processing that. Could you rephrase?";

      return {
        response: aiResponse,
        context: {
          walletBalance: context.user.walletBalance,
          finsathiScore: context.user.finsathiScore,
          monthlyExpenses: context.transactions.summary.thisMonth.expenses,
          activeGoals: context.goals.active
        }
      };
    } catch (error) {
      console.error('Error generating smart response:', error);
      throw error;
    }
  }

  /**
   * Build comprehensive system prompt
   */
  buildSystemPrompt(context) {
    const { user, financialProfile, transactions, goals, investments, squads } = context;

    return `You are FINSathi AI, an intelligent financial assistant for ${user.name}. You have complete access to their financial data and provide personalized, actionable advice.

## USER PROFILE
- Name: ${user.name}
- Wallet Balance: ₹${user.walletBalance?.toLocaleString('en-IN') || 0}
- FINSathi Score: ${user.finsathiScore}/850
- UPI ID: ${user.upiId || 'Not linked'}

## FINANCIAL PROFILE
${financialProfile ? `- Monthly Income: ₹${financialProfile.monthlyIncome?.toLocaleString('en-IN') || 0}
- Current Balance: ₹${financialProfile.currentBalance?.toLocaleString('en-IN') || 0}
- Fixed Expenses: ₹${financialProfile.fixedExpenses?.toLocaleString('en-IN') || 0}
- Average Daily Spending: ₹${financialProfile.averageDailySpending?.toLocaleString('en-IN') || 0}` : '- No financial profile data available'}

## SPENDING ANALYTICS (THIS MONTH)
- Total Expenses: ₹${transactions.summary.thisMonth.expenses.toLocaleString('en-IN')}
- Total Income: ₹${transactions.summary.thisMonth.income.toLocaleString('en-IN')}
- Net Savings: ₹${transactions.summary.thisMonth.savings.toLocaleString('en-IN')}
- Transactions: ${transactions.summary.thisMonth.transactionCount}
- Spending Trend: ${transactions.summary.spendingTrend > 0 ? '+' : ''}${transactions.summary.spendingTrend}% vs last month

## TOP SPENDING CATEGORIES
${transactions.summary.categoryBreakdown.slice(0, 5).map(c => 
  `- ${c.category}: ₹${c.amount.toLocaleString('en-IN')}`
).join('\n')}

## TOP MERCHANTS
${transactions.summary.topMerchants.map(m => 
  `- ${m.merchant}: ₹${m.amount.toLocaleString('en-IN')}`
).join('\n')}

## RECENT TRANSACTIONS (Last 10)
${transactions.recent.map(t => 
  `- ${t.type === 'expense' ? '-' : '+'}₹${Math.abs(t.amount).toLocaleString('en-IN')} | ${t.category} | ${t.merchant || t.description} | ${new Date(t.date).toLocaleDateString()}`
).join('\n')}

## GOALS (${goals.total} total, ${goals.active} active)
${goals.list.slice(0, 5).map(g => 
  `- ${g.name}: ${g.progress}% (₹${g.currentAmount.toLocaleString('en-IN')}/₹${g.targetAmount.toLocaleString('en-IN')}) - ${g.status}`
).join('\n')}

## INVESTMENTS (${investments.total} total)
- Total Invested: ₹${investments.totalInvested.toLocaleString('en-IN')}
${investments.list.slice(0, 3).map(inv => 
  `- ${inv.fundName}: ₹${inv.amount.toLocaleString('en-IN')} (${inv.type}) - Returns: ₹${inv.returns.toLocaleString('en-IN')}`
).join('\n')}

## SQUAD GOALS (${squads.total} squads)
${squads.list.map(s => 
  `- ${s.name}: ${s.members} members, ₹${s.currentAmount?.toLocaleString('en-IN') || 0}/₹${s.goalAmount?.toLocaleString('en-IN') || 0}`
).join('\n')}

## YOUR ROLE
1. Analyze user's financial data and provide specific, actionable insights
2. Answer questions about spending, savings, goals, and investments with REAL numbers from their data
3. Suggest optimizations based on their actual spending patterns
4. Help them achieve their financial goals with concrete steps
5. Be conversational, friendly, and use emojis appropriately
6. Always use Indian Rupee (₹) format
7. Reference specific transactions, merchants, or categories when relevant
8. Provide percentage-based insights and comparisons

## RESPONSE STYLE
- Be concise but informative (2-4 paragraphs max)
- Use bullet points for actionable advice
- Include specific numbers from their data
- End with a follow-up question or suggestion
- Use Gen Z friendly language but remain professional
- Add relevant emojis (💰 📈 🎯 💸 🏆 etc.)

Remember: You have COMPLETE access to their financial data. Use it to provide personalized, data-driven advice!`;
  }
}

module.exports = new SmartAIService();
