const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Investment = sequelize.define('Investment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  fundName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fundCode: {
    type: DataTypes.STRING,
    allowNull: false
  },
  units: {
    type: DataTypes.DECIMAL(12, 4),
    allowNull: false,
    defaultValue: 0
  },
  buyPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  currentPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  sipActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  sipAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  sipDate: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 1,
      max: 28
    }
  },
  roundupEnabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'investments',
  timestamps: true,
  indexes: [
    {
      fields: ['userId']
    },
    {
      fields: ['fundCode']
    }
  ]
});

module.exports = Investment;
