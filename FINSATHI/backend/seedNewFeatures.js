require('dotenv').config();
const { sequelize, User, Transaction, Investment, Loan, Squad } = require('./models');

async function seedNewFeatures() {
  try {
    console.log('🌱 Seeding new features data...');

    // Sync database (create new tables)
    await sequelize.sync({ alter: true });
    console.log('✅ Database synced');

    // Find or create demo user
    let demoUser = await User.findOne({ where: { email: 'demo@finsathi.com' } });
    
    if (!demoUser) {
      console.log('Creating demo user...');
      demoUser = await User.create({
        email: 'demo@finsathi.com',
        password: 'demo123',
        firstName: 'Demo',
        lastName: 'User',
        phoneNumber: '9999999999',
        walletBalance: 50000,
        finsathiScore: 750,
        roundupEnabled: true,
        kycStatus: 'verified'
      });
      console.log('✅ Demo user created');
    } else {
      // Update existing user with new fields
      await demoUser.update({
        walletBalance: demoUser.walletBalance || 50000,
        finsathiScore: demoUser.finsathiScore || 750,
        roundupEnabled: demoUser.roundupEnabled !== undefined ? demoUser.roundupEnabled : true,
        kycStatus: demoUser.kycStatus || 'verified',
        gamification: {
          streak: 5,
          lastActivityDate: new Date().toISOString(),
          achievements: [],
          totalRewards: 0
        }
      });
      console.log('✅ Demo user updated with new fields');
    }

    console.log('\n📱 Demo User Credentials:');
    console.log('Email: demo@finsathi.com');
    console.log('Password: demo123');
    console.log(`UPI ID: ${demoUser.upiId}`);
    console.log(`Referral Code: ${demoUser.referralCode}`);
    console.log(`Wallet Balance: ₹${demoUser.walletBalance}`);
    console.log(`FINSathi Score: ${demoUser.finsathiScore}`);

    // Create sample payment transactions
    console.log('\n💸 Creating sample payment transactions...');
    const paymentTransactions = [
      {
        userId: demoUser.id,
        type: 'receive',
        amount: 5000,
        category: 'transfer',
        description: 'Salary received',
        note: 'Monthly salary',
        status: 'success',
        transactionDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
      },
      {
        userId: demoUser.id,
        type: 'send',
        amount: 500,
        category: 'food',
        description: 'Dinner at restaurant',
        note: 'Dinner with friends',
        counterparty: { name: 'Restaurant', upiId: 'restaurant@paytm' },
        status: 'success',
        transactionDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
      },
      {
        userId: demoUser.id,
        type: 'send',
        amount: 200,
        category: 'transport',
        description: 'Uber ride',
        note: 'Ride to office',
        counterparty: { name: 'Uber', upiId: 'uber@paytm' },
        status: 'success',
        transactionDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        userId: demoUser.id,
        type: 'addmoney',
        amount: 10000,
        category: 'transfer',
        description: 'Added to wallet',
        note: 'Bank transfer',
        status: 'success',
        transactionDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      }
    ];

    for (const txn of paymentTransactions) {
      await Transaction.create(txn);
    }
    console.log(`✅ Created ${paymentTransactions.length} payment transactions`);

    // Create sample investments
    console.log('\n📈 Creating sample investments...');
    const investments = [
      {
        userId: demoUser.id,
        fundName: 'Axis Bluechip Fund',
        fundCode: 'AXIS001',
        units: 100,
        buyPrice: 45.32,
        currentPrice: 48.50,
        roundupEnabled: true
      },
      {
        userId: demoUser.id,
        fundName: 'HDFC Index Fund',
        fundCode: 'HDFC001',
        units: 50,
        buyPrice: 78.90,
        currentPrice: 82.15,
        sipActive: true,
        sipAmount: 1000,
        sipDate: 5
      }
    ];

    for (const inv of investments) {
      await Investment.create(inv);
    }
    console.log(`✅ Created ${investments.length} investments`);

    // Create sample loan
    console.log('\n💰 Creating sample loan...');
    const emiSchedule = [];
    const emiAmount = 1100;
    for (let i = 1; i <= 10; i++) {
      const dueDate = new Date();
      dueDate.setMonth(dueDate.getMonth() + i);
      emiSchedule.push({
        id: `emi_${i}`,
        dueDate: dueDate.toISOString(),
        amount: emiAmount.toFixed(2),
        status: i <= 2 ? 'paid' : 'pending',
        paidAt: i <= 2 ? new Date().toISOString() : null
      });
    }

    await Loan.create({
      userId: demoUser.id,
      amount: 10000,
      purpose: 'gadget',
      interestRate: 0,
      tenure: 10,
      emiAmount,
      emiSchedule,
      status: 'active'
    });
    console.log('✅ Created sample loan');

    // Create sample squad
    console.log('\n👥 Creating sample squad...');
    await Squad.create({
      name: 'Trip to Goa 🏖️',
      creatorId: demoUser.id,
      targetAmount: 50000,
      currentAmount: 15000,
      deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
      members: [
        {
          userId: demoUser.id,
          targetContribution: 15000,
          paid: 15000
        }
      ],
      transactions: [
        {
          userId: demoUser.id,
          amount: 15000,
          createdAt: new Date().toISOString()
        }
      ],
      status: 'active'
    });
    console.log('✅ Created sample squad');

    console.log('\n✅ All new features seeded successfully!');
    console.log('\n📊 Summary:');
    console.log('- Payment transactions: ✅');
    console.log('- Investments (Loot Mode): ✅');
    console.log('- Loans: ✅');
    console.log('- Squad Goals: ✅');
    console.log('- FINSathi Score: ✅');
    console.log('- Gamification: ✅');
    console.log('- Sathi AI Chat: ✅ (Ready to use)');

    console.log('\n🚀 You can now test all features!');
    console.log('\n📝 API Endpoints:');
    console.log('- Wallet: /api/wallet/*');
    console.log('- Investing: /api/invest/*');
    console.log('- Loans: /api/loans/*');
    console.log('- Squad Goals: /api/squad/*');
    console.log('- FINSathi Score: /api/score/*');
    console.log('- Sathi AI: /api/sathi/*');
    console.log('- Gamification: /api/gamification/*');
    console.log('- Referrals: /api/referral/*');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
}

seedNewFeatures();
