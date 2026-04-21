const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  firstName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  lastName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  phoneNumber: {
    type: DataTypes.STRING,
    allowNull: true
  },
  dateOfBirth: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  profilePicture: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  lastLoginAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  upiId: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Default UPI ID (phone@finsathi format)'
  },
  linkedUpiId: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'User\'s real UPI ID linked to their account'
  },
  upiVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Whether the linked UPI ID has been verified'
  },
  walletBalance: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 10000,
    comment: 'User wallet balance for payments'
  },
  finsathiScore: {
    type: DataTypes.INTEGER,
    defaultValue: 650,
    validate: {
      min: 0,
      max: 850
    },
    comment: 'Credit score alternative (0-850)'
  },
  kycStatus: {
    type: DataTypes.ENUM('pending', 'verified', 'rejected'),
    defaultValue: 'pending'
  },
  referralCode: {
    type: DataTypes.STRING,
    allowNull: true
  },
  referredBy: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  roundupEnabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Enable round-up investing'
  },
  gamification: {
    type: DataTypes.JSON,
    defaultValue: {
      streak: 0,
      lastActivityDate: null,
      achievements: [],
      totalRewards: 0
    }
  }
}, {
  tableName: 'users',
  timestamps: true,
  hooks: {
    beforeCreate: async (user) => {
      if (user.password) {
        user.password = await bcrypt.hash(user.password, 12);
      }
      // Auto-generate UPI ID from phone number
      if (user.phoneNumber && !user.upiId) {
        user.upiId = `${user.phoneNumber}@finsathi`;
      }
      // Auto-generate referral code
      if (!user.referralCode) {
        user.referralCode = `FIN${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      }
    },
    beforeUpdate: async (user) => {
      if (user.changed('password')) {
        user.password = await bcrypt.hash(user.password, 12);
      }
    }
  }
});

// Instance methods
User.prototype.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

User.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  delete values.password;
  return values;
};

module.exports = User;