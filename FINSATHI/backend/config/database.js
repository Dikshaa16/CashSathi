const { Sequelize } = require('sequelize');
require('dotenv').config();

// Determine database dialect
const dialect = process.env.DB_DIALECT || 'sqlite';

let sequelize;

if (dialect === 'sqlite') {
  // SQLite configuration (for development)
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: './database.sqlite',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    dialectOptions: {
      // Enable foreign key constraints in SQLite
      foreignKeys: true
    }
  });
  
  // Enable foreign keys for SQLite
  sequelize.query('PRAGMA foreign_keys = ON;').catch(err => {
    console.warn('Warning: Could not enable foreign keys:', err.message);
  });
} else {
  // PostgreSQL configuration (for production)
  sequelize = new Sequelize(
    process.env.DATABASE_URL || {
      database: process.env.DB_NAME || 'fintech_db',
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      dialect: 'postgres',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
      }
    }
  );
}

module.exports = sequelize;