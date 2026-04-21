const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Squad = sequelize.define('Squad', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  creatorId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  targetAmount: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  currentAmount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  deadline: {
    type: DataTypes.DATE,
    allowNull: false
  },
  members: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: []
  },
  transactions: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: []
  },
  status: {
    type: DataTypes.ENUM('active', 'completed', 'cancelled'),
    defaultValue: 'active'
  }
}, {
  tableName: 'squads',
  timestamps: true,
  indexes: [
    {
      fields: ['creatorId']
    },
    {
      fields: ['status']
    }
  ]
});

module.exports = Squad;
