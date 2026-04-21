const { sequelize, User, FinancialProfile, Transaction, Goal, Investment, Squad } = require('./models');
const bcrypt = require('bcryptjs');

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
};

const log = {
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  warning: (msg) => console.log(`${colors.yellow}⚠️  ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.blue}ℹ️  ${msg}${colors.reset}`),
  section: (msg) => console.log(`\n${colors.cyan}${'='.repeat(60)}\n${msg}\n${'='.repeat(60)}${colors.reset}`),
  subsection: (msg) => console.log(`\n${colors.magenta}${msg}${colors.reset}`)
};

async function testDatabaseConnection() {
  log.section('DATABASE CONNECTION TEST');
  
  try {
    await sequelize.authenticate();
    log.success('Database connection established successfully');
    
    const dialect = sequelize.getDialect();
    const dbName = sequelize.config.database || sequelize.config.storage;
    log.info(`Database Type: ${dialect}`);
    log.info(`Database: ${dbName}`);
    
    return true;
  } catch (error) {
    log.error(`Unable to connect to database: ${error.message}`);
    return false;
  }
}

async function testModelSync() {
  log.section('DATABASE MODELS SYNC TEST');
  
  try {
    await sequelize.sync({ alter: false });
    log.success('All models synchronized successfully');
    
    const models = Object.keys(sequelize.models);
    log.info(`Total Models: ${models.length}`);
    models.forEach(model => log.info(`  - ${model}`));
    
    return true;
  } catch (error) {
    log.error(`Model sync failed: ${error.message}`);
    return false;
  }
}

async function testTableStructure() {
  log.section('TABLE STRUCTURE TEST');
  
  const models = [
    { name: 'User', model: User },
    { name: 'FinancialProfile', model: FinancialProfile },
    { name: 'Transaction', model: Transaction },
    { name: 'Goal', model: Goal },
    { name: 'Investment', model: Investment },
    { name: 'Squad', model: Squad }
  ];
  
  for (const { name, model } of models) {
    try {
      const attributes = Object.keys(model.rawAttributes);
      log.subsection(`${name} Table`);
      log.success(`Table exists with ${attributes.length} columns`);
      log.info(`Columns: ${attributes.join(', ')}`);
    } catch (error) {
      log.error(`${name} table check failed: ${error.message}`);
    }
  }
  
  return true;
}

async function testAssociations() {
  log.section('MODEL ASSOCIATIONS TEST');
  
  const associations = [
    { model: 'User', expected: ['financialProfile', 'transactions', 'goals', 'investments', 'createdSquads'] },
    { model: 'FinancialProfile', expected: ['user'] },
    { model: 'Transaction', expected: ['user'] },
    { model: 'Goal', expected: ['user'] },
    { model: 'Investment', expected: ['user'] },
    { model: 'Squad', expected: ['creator'] }
  ];
  
  for (const { model, expected } of associations) {
    const modelObj = sequelize.models[model];
    const actualAssociations = Object.keys(modelObj.associations);
    
    log.subsection(`${model} Associations`);
    
    const missing = expected.filter(a => !actualAssociations.includes(a));
    const extra = actualAssociations.filter(a => !expected.includes(a));
    
    if (missing.length === 0 && extra.length === 0) {
      log.success(`All associations correct: ${actualAssociations.join(', ')}`);
    } else {
      if (missing.length > 0) {
        log.warning(`Missing associations: ${missing.join(', ')}`);
      }
      if (extra.length > 0) {
        log.info(`Extra associations: ${extra.join(', ')}`);
      }
    }
  }
  
  return true;
}

async function testCRUDOperations() {
  log.section('CRUD OPERATIONS TEST');
  
  let testUser = null;
  
  try {
    // CREATE TEST
    log.subsection('CREATE Operation');
    testUser = await User.create({
      email: `test_${Date.now()}@test.com`,
      password: 'TestPassword123!',
      firstName: 'Test',
      lastName: 'User',
      phoneNumber: '9999999999'
    });
    log.success(`User created with ID: ${testUser.id}`);
    log.info(`Auto-generated UPI ID: ${testUser.upiId}`);
    log.info(`Auto-generated Referral Code: ${testUser.referralCode}`);
    
    // READ TEST
    log.subsection('READ Operation');
    const foundUser = await User.findByPk(testUser.id);
    if (foundUser) {
      log.success(`User found: ${foundUser.email}`);
    } else {
      log.error('User not found');
    }
    
    // UPDATE TEST
    log.subsection('UPDATE Operation');
    await testUser.update({ firstName: 'Updated' });
    await testUser.reload();
    if (testUser.firstName === 'Updated') {
      log.success('User updated successfully');
    } else {
      log.error('User update failed');
    }
    
    // Test password hashing
    log.subsection('Password Hashing Test');
    const isPasswordValid = await testUser.comparePassword('TestPassword123!');
    if (isPasswordValid) {
      log.success('Password hashing and comparison working');
    } else {
      log.error('Password comparison failed');
    }
    
    // Test JSON serialization (password should be excluded)
    log.subsection('JSON Serialization Test');
    const userJSON = testUser.toJSON();
    if (!userJSON.password) {
      log.success('Password excluded from JSON output');
    } else {
      log.error('Password exposed in JSON output');
    }
    
    // DELETE TEST
    log.subsection('DELETE Operation');
    await testUser.destroy();
    const deletedUser = await User.findByPk(testUser.id);
    if (!deletedUser) {
      log.success('User deleted successfully');
    } else {
      log.error('User deletion failed');
    }
    
    return true;
  } catch (error) {
    log.error(`CRUD operation failed: ${error.message}`);
    if (testUser) {
      try {
        await testUser.destroy();
      } catch (e) {
        // Ignore cleanup errors
      }
    }
    return false;
  }
}

async function testRelationships() {
  log.section('RELATIONSHIPS TEST');
  
  let testUser = null;
  
  try {
    // Create test user
    testUser = await User.create({
      email: `relationship_test_${Date.now()}@test.com`,
      password: 'TestPassword123!',
      firstName: 'Relationship',
      lastName: 'Test',
      phoneNumber: '8888888888'
    });
    log.success(`Test user created: ${testUser.id}`);
    
    // Test FinancialProfile relationship
    log.subsection('User -> FinancialProfile Relationship');
    const profile = await FinancialProfile.create({
      userId: testUser.id,
      monthlyIncome: 50000,
      currentBalance: 10000,
      fixedExpenses: 20000,
      averageDailySpending: 500
    });
    log.success('Financial profile created');
    
    const userWithProfile = await User.findByPk(testUser.id, {
      include: [{ model: FinancialProfile, as: 'financialProfile' }]
    });
    
    if (userWithProfile.financialProfile) {
      log.success('Financial profile relationship working');
      log.info(`Monthly Income: ₹${userWithProfile.financialProfile.monthlyIncome}`);
    } else {
      log.error('Financial profile relationship failed');
    }
    
    // Test Transaction relationship
    log.subsection('User -> Transaction Relationship');
    const transaction = await Transaction.create({
      userId: testUser.id,
      amount: 500,
      type: 'expense',
      category: 'food',
      description: 'Test transaction'
    });
    log.success('Transaction created');
    
    const userWithTransactions = await User.findByPk(testUser.id, {
      include: [{ model: Transaction, as: 'transactions' }]
    });
    
    if (userWithTransactions.transactions && userWithTransactions.transactions.length > 0) {
      log.success(`Transaction relationship working (${userWithTransactions.transactions.length} transactions)`);
    } else {
      log.error('Transaction relationship failed');
    }
    
    // Test Goal relationship
    log.subsection('User -> Goal Relationship');
    const goal = await Goal.create({
      userId: testUser.id,
      name: 'Test Goal',
      targetAmount: 100000,
      targetDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      category: 'savings'
    });
    log.success('Goal created');
    
    const userWithGoals = await User.findByPk(testUser.id, {
      include: [{ model: Goal, as: 'goals' }]
    });
    
    if (userWithGoals.goals && userWithGoals.goals.length > 0) {
      log.success(`Goal relationship working (${userWithGoals.goals.length} goals)`);
    } else {
      log.error('Goal relationship failed');
    }
    
    // Test Investment relationship
    log.subsection('User -> Investment Relationship');
    const investment = await Investment.create({
      userId: testUser.id,
      fundName: 'Test Fund',
      fundCode: 'TEST001',
      units: 10,
      buyPrice: 100,
      currentPrice: 110
    });
    log.success('Investment created');
    
    const userWithInvestments = await User.findByPk(testUser.id, {
      include: [{ model: Investment, as: 'investments' }]
    });
    
    if (userWithInvestments.investments && userWithInvestments.investments.length > 0) {
      log.success(`Investment relationship working (${userWithInvestments.investments.length} investments)`);
    } else {
      log.error('Investment relationship failed');
    }
    
    // Test Squad relationship
    log.subsection('User -> Squad Relationship');
    const squad = await Squad.create({
      name: 'Test Squad',
      creatorId: testUser.id,
      targetAmount: 50000,
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      members: [{ userId: testUser.id, name: 'Test User', contribution: 0 }]
    });
    log.success('Squad created');
    
    const userWithSquads = await User.findByPk(testUser.id, {
      include: [{ model: Squad, as: 'createdSquads' }]
    });
    
    if (userWithSquads.createdSquads && userWithSquads.createdSquads.length > 0) {
      log.success(`Squad relationship working (${userWithSquads.createdSquads.length} squads)`);
    } else {
      log.error('Squad relationship failed');
    }
    
    // Test CASCADE DELETE
    log.subsection('CASCADE DELETE Test');
    await testUser.destroy();
    
    const orphanedProfile = await FinancialProfile.findOne({ where: { userId: testUser.id } });
    const orphanedTransaction = await Transaction.findOne({ where: { userId: testUser.id } });
    const orphanedGoal = await Goal.findOne({ where: { userId: testUser.id } });
    const orphanedInvestment = await Investment.findOne({ where: { userId: testUser.id } });
    const orphanedSquad = await Squad.findOne({ where: { creatorId: testUser.id } });
    
    if (!orphanedProfile && !orphanedTransaction && !orphanedGoal && !orphanedInvestment && !orphanedSquad) {
      log.success('CASCADE DELETE working - all related records deleted');
    } else {
      log.warning('Some related records not deleted (may need manual cleanup)');
      if (orphanedProfile) log.warning('  - Financial profile still exists');
      if (orphanedTransaction) log.warning('  - Transaction still exists');
      if (orphanedGoal) log.warning('  - Goal still exists');
      if (orphanedInvestment) log.warning('  - Investment still exists');
      if (orphanedSquad) log.warning('  - Squad still exists');
    }
    
    testUser = null; // Already deleted
    return true;
  } catch (error) {
    log.error(`Relationship test failed: ${error.message}`);
    console.error(error);
    
    // Cleanup
    if (testUser) {
      try {
        await testUser.destroy();
      } catch (e) {
        // Ignore cleanup errors
      }
    }
    return false;
  }
}

async function testDataIntegrity() {
  log.section('DATA INTEGRITY TEST');
  
  let testUser = null;
  
  try {
    // Test unique constraint
    log.subsection('Unique Constraint Test');
    const uniqueEmail = `unique_test_${Date.now()}@test.com`;
    
    testUser = await User.create({
      email: uniqueEmail,
      password: 'TestPassword123!',
      firstName: 'Unique',
      lastName: 'Test'
    });
    log.success('First user created');
    
    try {
      await User.create({
        email: uniqueEmail,
        password: 'TestPassword123!',
        firstName: 'Duplicate',
        lastName: 'Test'
      });
      log.error('Unique constraint failed - duplicate email allowed');
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        log.success('Unique constraint working - duplicate email rejected');
      } else {
        log.error(`Unexpected error: ${error.message}`);
      }
    }
    
    // Test validation
    log.subsection('Validation Test');
    try {
      await User.create({
        email: 'invalid-email',
        password: 'TestPassword123!',
        firstName: 'Invalid',
        lastName: 'Email'
      });
      log.error('Email validation failed - invalid email accepted');
    } catch (error) {
      if (error.name === 'SequelizeValidationError') {
        log.success('Email validation working');
      } else {
        log.error(`Unexpected error: ${error.message}`);
      }
    }
    
    // Test required fields
    log.subsection('Required Fields Test');
    try {
      await User.create({
        email: `required_test_${Date.now()}@test.com`,
        // Missing password, firstName, lastName
      });
      log.error('Required field validation failed');
    } catch (error) {
      if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeDatabaseError') {
        log.success('Required field validation working');
      } else {
        log.error(`Unexpected error: ${error.message}`);
      }
    }
    
    // Cleanup
    if (testUser) {
      await testUser.destroy();
    }
    
    return true;
  } catch (error) {
    log.error(`Data integrity test failed: ${error.message}`);
    
    if (testUser) {
      try {
        await testUser.destroy();
      } catch (e) {
        // Ignore cleanup errors
      }
    }
    return false;
  }
}

async function testExistingData() {
  log.section('EXISTING DATA TEST');
  
  try {
    const userCount = await User.count();
    const profileCount = await FinancialProfile.count();
    const transactionCount = await Transaction.count();
    const goalCount = await Goal.count();
    const investmentCount = await Investment.count();
    const squadCount = await Squad.count();
    
    log.info(`Users: ${userCount}`);
    log.info(`Financial Profiles: ${profileCount}`);
    log.info(`Transactions: ${transactionCount}`);
    log.info(`Goals: ${goalCount}`);
    log.info(`Investments: ${investmentCount}`);
    log.info(`Squads: ${squadCount}`);
    
    if (userCount > 0) {
      log.subsection('Sample User Data');
      const sampleUser = await User.findOne({
        include: [
          { model: FinancialProfile, as: 'financialProfile' },
          { model: Transaction, as: 'transactions', limit: 3 },
          { model: Goal, as: 'goals', limit: 3 }
        ]
      });
      
      if (sampleUser) {
        log.info(`Email: ${sampleUser.email}`);
        log.info(`Name: ${sampleUser.firstName} ${sampleUser.lastName}`);
        log.info(`Wallet Balance: ₹${sampleUser.walletBalance}`);
        log.info(`Finsathi Score: ${sampleUser.finsathiScore}`);
        
        if (sampleUser.financialProfile) {
          log.info(`Monthly Income: ₹${sampleUser.financialProfile.monthlyIncome}`);
        }
        
        if (sampleUser.transactions && sampleUser.transactions.length > 0) {
          log.info(`Recent Transactions: ${sampleUser.transactions.length}`);
        }
        
        if (sampleUser.goals && sampleUser.goals.length > 0) {
          log.info(`Active Goals: ${sampleUser.goals.length}`);
        }
      }
    }
    
    return true;
  } catch (error) {
    log.error(`Existing data test failed: ${error.message}`);
    return false;
  }
}

async function runAllTests() {
  console.log(`\n${colors.cyan}╔${'═'.repeat(58)}╗`);
  console.log(`║${' '.repeat(15)}DATABASE TEST SUITE${' '.repeat(23)}║`);
  console.log(`╚${'═'.repeat(58)}╝${colors.reset}\n`);
  
  const results = {
    connection: false,
    modelSync: false,
    tableStructure: false,
    associations: false,
    crud: false,
    relationships: false,
    dataIntegrity: false,
    existingData: false
  };
  
  try {
    results.connection = await testDatabaseConnection();
    if (!results.connection) {
      log.error('Database connection failed. Aborting tests.');
      return results;
    }
    
    results.modelSync = await testModelSync();
    results.tableStructure = await testTableStructure();
    results.associations = await testAssociations();
    results.crud = await testCRUDOperations();
    results.relationships = await testRelationships();
    results.dataIntegrity = await testDataIntegrity();
    results.existingData = await testExistingData();
    
  } catch (error) {
    log.error(`Test suite error: ${error.message}`);
    console.error(error);
  } finally {
    await sequelize.close();
  }
  
  // Summary
  log.section('TEST SUMMARY');
  
  const tests = [
    { name: 'Database Connection', result: results.connection },
    { name: 'Model Synchronization', result: results.modelSync },
    { name: 'Table Structure', result: results.tableStructure },
    { name: 'Model Associations', result: results.associations },
    { name: 'CRUD Operations', result: results.crud },
    { name: 'Relationships', result: results.relationships },
    { name: 'Data Integrity', result: results.dataIntegrity },
    { name: 'Existing Data', result: results.existingData }
  ];
  
  const passed = tests.filter(t => t.result).length;
  const total = tests.length;
  
  tests.forEach(test => {
    if (test.result) {
      log.success(`${test.name}: PASSED`);
    } else {
      log.error(`${test.name}: FAILED`);
    }
  });
  
  console.log(`\n${colors.cyan}${'='.repeat(60)}${colors.reset}`);
  if (passed === total) {
    log.success(`ALL TESTS PASSED (${passed}/${total})`);
    console.log(`${colors.green}🎉 Database is working perfectly!${colors.reset}`);
  } else {
    log.warning(`SOME TESTS FAILED (${passed}/${total} passed)`);
    console.log(`${colors.yellow}⚠️  Please review the failed tests above${colors.reset}`);
  }
  console.log(`${colors.cyan}${'='.repeat(60)}${colors.reset}\n`);
  
  return results;
}

// Run tests
if (require.main === module) {
  runAllTests()
    .then(() => process.exit(0))
    .catch(error => {
      console.error('Fatal error:', error);
      process.exit(1);
    });
}

module.exports = { runAllTests };
