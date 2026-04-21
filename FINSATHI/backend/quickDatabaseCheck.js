const { sequelize, User, FinancialProfile, Transaction, Goal, Investment, Squad } = require('./models');

console.log('\n🔍 Quick Database Health Check\n');
console.log('='.repeat(50));

async function quickCheck() {
  try {
    // 1. Connection Test
    console.log('\n1️⃣  Testing database connection...');
    await sequelize.authenticate();
    console.log('   ✅ Connected to database');
    console.log(`   📊 Type: ${sequelize.getDialect()}`);
    
    // 2. Count Records
    console.log('\n2️⃣  Counting records...');
    const counts = {
      users: await User.count(),
      profiles: await FinancialProfile.count(),
      transactions: await Transaction.count(),
      goals: await Goal.count(),
      investments: await Investment.count(),
      squads: await Squad.count()
    };
    
    console.log(`   👥 Users: ${counts.users}`);
    console.log(`   💼 Financial Profiles: ${counts.profiles}`);
    console.log(`   💳 Transactions: ${counts.transactions}`);
    console.log(`   🎯 Goals: ${counts.goals}`);
    console.log(`   📈 Investments: ${counts.investments}`);
    console.log(`   👫 Squads: ${counts.squads}`);
    
    // 3. Test Create & Delete
    console.log('\n3️⃣  Testing create/read/delete...');
    const testUser = await User.create({
      email: `healthcheck_${Date.now()}@test.com`,
      password: 'Test123!',
      firstName: 'Health',
      lastName: 'Check'
    });
    console.log('   ✅ User created');
    
    const found = await User.findByPk(testUser.id);
    console.log(`   ✅ User found: ${found.email}`);
    
    await testUser.destroy();
    console.log('   ✅ User deleted');
    
    // 4. Test Relationships
    console.log('\n4️⃣  Testing relationships...');
    const userWithData = await User.findOne({
      include: [
        { model: FinancialProfile, as: 'financialProfile' },
        { model: Transaction, as: 'transactions', limit: 1 },
        { model: Goal, as: 'goals', limit: 1 }
      ]
    });
    
    if (userWithData) {
      console.log(`   ✅ Found user: ${userWithData.email}`);
      console.log(`   ✅ Relationships working`);
    } else {
      console.log('   ⚠️  No users found (database is empty)');
    }
    
    console.log('\n' + '='.repeat(50));
    console.log('✅ DATABASE IS WORKING PROPERLY!');
    console.log('='.repeat(50) + '\n');
    
    await sequelize.close();
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    console.error('\n' + '='.repeat(50));
    console.error('❌ DATABASE HAS ISSUES!');
    console.error('='.repeat(50) + '\n');
    await sequelize.close();
    process.exit(1);
  }
}

quickCheck();
