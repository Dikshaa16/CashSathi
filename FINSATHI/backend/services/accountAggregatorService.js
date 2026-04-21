/**
 * Account Aggregator Service
 * Integrates with India's Account Aggregator framework (Sahamati)
 * Supports: Finvu, Onemoney, CAMS Finserv, etc.
 */

const axios = require('axios');
const crypto = require('crypto');
const { User, Transaction } = require('../models');

class AccountAggregatorService {
  constructor() {
    // Use Finvu as AA provider (most popular in India)
    this.baseURL = process.env.AA_BASE_URL || 'https://api.finvu.in/v1';
    this.apiKey = process.env.AA_API_KEY;
    this.apiSecret = process.env.AA_API_SECRET;
    this.fiuId = process.env.AA_FIU_ID || 'finsathi-fiu';
  }

  /**
   * Step 1: Initiate account linking
   * User will be redirected to their bank to approve
   */
  async initiateAccountLinking(userId, mobileNumber) {
    try {
      const user = await User.findByPk(userId);
      if (!user) throw new Error('User not found');

      // Generate consent request
      const consentRequest = {
        ver: '1.0',
        timestamp: new Date().toISOString(),
        txnid: this.generateTxnId(),
        ConsentDetail: {
          consentStart: new Date().toISOString(),
          consentExpiry: this.getConsentExpiry(),
          consentMode: 'VIEW',
          fetchType: 'PERIODIC',
          consentTypes: ['TRANSACTIONS', 'PROFILE', 'SUMMARY'],
          fiTypes: ['DEPOSIT', 'CREDIT_CARD', 'RECURRING_DEPOSIT'],
          DataConsumer: {
            id: this.fiuId
          },
          Customer: {
            id: `${mobileNumber}@finvu`
          },
          Purpose: {
            code: '101',
            refUri: 'https://api.rebit.org.in/aa/purpose/101.xml',
            text: 'Personal Finance Management',
            Category: {
              type: 'Personal Finance'
            }
          },
          FIDataRange: {
            from: this.getDataRangeFrom(),
            to: new Date().toISOString()
          },
          DataLife: {
            unit: 'MONTH',
            value: 12
          },
          Frequency: {
            unit: 'DAY',
            value: 1
          }
        }
      };

      // In production, call actual AA API
      if (this.apiKey && this.apiSecret) {
        const response = await axios.post(
          `${this.baseURL}/Consent`,
          consentRequest,
          {
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': this.apiKey,
              'x-api-secret': this.apiSecret
            }
          }
        );

        return {
          success: true,
          consentHandle: response.data.ConsentHandle,
          redirectUrl: response.data.redirectUrl,
          message: 'Please approve consent in your banking app'
        };
      }

      // Demo mode - simulate consent
      return {
        success: true,
        consentHandle: `CONSENT-${Date.now()}`,
        redirectUrl: `https://demo-bank.finvu.in/consent?txn=${this.generateTxnId()}`,
        message: 'Demo mode: Consent would be requested from your bank',
        demo: true
      };

    } catch (error) {
      console.error('Account linking error:', error);
      throw error;
    }
  }

  /**
   * Step 2: Check consent status
   */
  async checkConsentStatus(consentHandle) {
    try {
      if (this.apiKey && this.apiSecret) {
        const response = await axios.get(
          `${this.baseURL}/Consent/${consentHandle}`,
          {
            headers: {
              'x-api-key': this.apiKey,
              'x-api-secret': this.apiSecret
            }
          }
        );

        return {
          status: response.data.ConsentStatus,
          consentId: response.data.ConsentId
        };
      }

      // Demo mode
      return {
        status: 'ACTIVE',
        consentId: `CONSENT-ID-${Date.now()}`,
        demo: true
      };

    } catch (error) {
      console.error('Consent status error:', error);
      throw error;
    }
  }

  /**
   * Step 3: Fetch account data
   */
  async fetchAccountData(userId, consentId) {
    try {
      const user = await User.findByPk(userId);
      if (!user) throw new Error('User not found');

      if (this.apiKey && this.apiSecret) {
        // Create FI data request
        const fiRequest = {
          ver: '1.0',
          timestamp: new Date().toISOString(),
          txnid: this.generateTxnId(),
          FIDataRange: {
            from: this.getDataRangeFrom(),
            to: new Date().toISOString()
          },
          Consent: {
            id: consentId
          }
        };

        const response = await axios.post(
          `${this.baseURL}/FI/request`,
          fiRequest,
          {
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': this.apiKey,
              'x-api-secret': this.apiSecret
            }
          }
        );

        const sessionId = response.data.sessionId;

        // Poll for data (usually takes 5-30 seconds)
        const accountData = await this.pollForData(sessionId);
        
        // Process and save data
        await this.processAccountData(userId, accountData);

        return {
          success: true,
          accounts: accountData.accounts,
          message: 'Bank data synced successfully'
        };
      }

      // Demo mode - return sample data
      const demoData = this.generateDemoData();
      await this.processAccountData(userId, demoData);

      return {
        success: true,
        accounts: demoData.accounts,
        message: 'Demo data synced (connect real bank for actual data)',
        demo: true
      };

    } catch (error) {
      console.error('Fetch account data error:', error);
      throw error;
    }
  }

  /**
   * Poll for FI data (AA framework is async)
   */
  async pollForData(sessionId, maxAttempts = 10) {
    for (let i = 0; i < maxAttempts; i++) {
      await this.sleep(3000); // Wait 3 seconds

      const response = await axios.get(
        `${this.baseURL}/FI/fetch/${sessionId}`,
        {
          headers: {
            'x-api-key': this.apiKey,
            'x-api-secret': this.apiSecret
          }
        }
      );

      if (response.data.status === 'COMPLETED') {
        return this.decryptFIData(response.data.encryptedData);
      }

      if (response.data.status === 'FAILED') {
        throw new Error('Failed to fetch bank data');
      }
    }

    throw new Error('Timeout waiting for bank data');
  }

  /**
   * Process and save account data to database
   */
  async processAccountData(userId, accountData) {
    try {
      const user = await User.findByPk(userId);

      // Update user balance (sum of all accounts)
      const totalBalance = accountData.accounts.reduce((sum, acc) => 
        sum + acc.currentBalance, 0
      );

      await user.update({
        walletBalance: totalBalance
      });

      // Update financial profile
      if (user.financialProfile) {
        await user.financialProfile.update({
          currentBalance: totalBalance,
          monthlyIncome: accountData.monthlyIncome || user.financialProfile.monthlyIncome
        });
      }

      // Import transactions
      for (const account of accountData.accounts) {
        for (const txn of account.transactions) {
          // Check if transaction already exists
          const existing = await Transaction.findOne({
            where: {
              userId,
              amount: txn.amount,
              transactionDate: txn.date,
              description: txn.description
            }
          });

          if (!existing) {
            await Transaction.create({
              userId,
              amount: Math.abs(txn.amount),
              type: txn.type,
              category: this.categorizeTransaction(txn.description),
              description: txn.description,
              merchant: txn.merchant,
              transactionDate: txn.date,
              source: 'bank_sync'
            });
          }
        }
      }

      console.log(`✅ Synced ${accountData.accounts.length} accounts for user ${userId}`);

    } catch (error) {
      console.error('Process account data error:', error);
      throw error;
    }
  }

  /**
   * Auto-categorize transactions
   */
  categorizeTransaction(description) {
    const desc = description.toLowerCase();
    
    if (desc.includes('swiggy') || desc.includes('zomato') || desc.includes('food')) return 'food';
    if (desc.includes('uber') || desc.includes('ola') || desc.includes('metro')) return 'transport';
    if (desc.includes('amazon') || desc.includes('flipkart') || desc.includes('myntra')) return 'shopping';
    if (desc.includes('netflix') || desc.includes('prime') || desc.includes('spotify')) return 'entertainment';
    if (desc.includes('electricity') || desc.includes('water') || desc.includes('gas')) return 'utilities';
    if (desc.includes('salary') || desc.includes('credit')) return 'income';
    
    return 'other';
  }

  /**
   * Generate demo data for testing
   */
  generateDemoData() {
    const now = new Date();
    const transactions = [];

    // Generate 30 days of transactions
    for (let i = 0; i < 30; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);

      // Random transactions per day
      const txnCount = Math.floor(Math.random() * 3) + 1;
      for (let j = 0; j < txnCount; j++) {
        transactions.push({
          date: date.toISOString(),
          amount: -(Math.random() * 1000 + 50),
          type: 'expense',
          description: this.getRandomMerchant(),
          merchant: this.getRandomMerchant()
        });
      }
    }

    // Add some income
    transactions.push({
      date: new Date(now.getFullYear(), now.getMonth(), 1).toISOString(),
      amount: 50000,
      type: 'income',
      description: 'Salary Credit',
      merchant: 'Employer'
    });

    return {
      accounts: [
        {
          accountNumber: 'XXXX1234',
          ifsc: 'HDFC0001234',
          bankName: 'HDFC Bank',
          accountType: 'SAVINGS',
          currentBalance: 45230,
          transactions: transactions.slice(0, 15)
        },
        {
          accountNumber: 'XXXX5678',
          ifsc: 'ICIC0005678',
          bankName: 'ICICI Bank',
          accountType: 'SAVINGS',
          currentBalance: 12500,
          transactions: transactions.slice(15)
        }
      ],
      monthlyIncome: 50000
    };
  }

  getRandomMerchant() {
    const merchants = [
      'Swiggy', 'Zomato', 'Amazon', 'Flipkart', 'Uber', 'Ola',
      'Netflix', 'Spotify', 'Big Bazaar', 'DMart', 'Reliance Fresh'
    ];
    return merchants[Math.floor(Math.random() * merchants.length)];
  }

  // Utility functions
  generateTxnId() {
    return `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  getConsentExpiry() {
    const date = new Date();
    date.setFullYear(date.getFullYear() + 1);
    return date.toISOString();
  }

  getDataRangeFrom() {
    const date = new Date();
    date.setMonth(date.getMonth() - 6); // Last 6 months
    return date.toISOString();
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  decryptFIData(encryptedData) {
    // In production, decrypt using your private key
    // For now, return as-is
    return encryptedData;
  }
}

module.exports = new AccountAggregatorService();
