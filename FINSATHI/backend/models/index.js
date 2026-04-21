const sequelize = require('../config/database');
const User = require('./User');
const FinancialProfile = require('./FinancialProfile');
const Transaction = require('./Transaction');
const Goal = require('./Goal');
const Investment = require('./Investment');
const Squad = require('./Squad');

// Define associations
User.hasOne(FinancialProfile, { 
  foreignKey: 'userId', 
  as: 'financialProfile',
  onDelete: 'CASCADE'
});
FinancialProfile.belongsTo(User, { 
  foreignKey: 'userId', 
  as: 'user' 
});

User.hasMany(Transaction, { 
  foreignKey: 'userId', 
  as: 'transactions',
  onDelete: 'CASCADE'
});
Transaction.belongsTo(User, { 
  foreignKey: 'userId', 
  as: 'user' 
});

User.hasMany(Goal, { 
  foreignKey: 'userId', 
  as: 'goals',
  onDelete: 'CASCADE'
});
Goal.belongsTo(User, { 
  foreignKey: 'userId', 
  as: 'user' 
});

User.hasMany(Investment, { 
  foreignKey: 'userId', 
  as: 'investments',
  onDelete: 'CASCADE'
});
Investment.belongsTo(User, { 
  foreignKey: 'userId', 
  as: 'user' 
});

User.hasMany(Squad, { 
  foreignKey: 'creatorId', 
  as: 'createdSquads',
  onDelete: 'CASCADE'
});
Squad.belongsTo(User, { 
  foreignKey: 'creatorId', 
  as: 'creator' 
});

module.exports = {
  sequelize,
  User,
  FinancialProfile,
  Transaction,
  Goal,
  Investment,
  Squad
};