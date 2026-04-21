const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const http = require('http');
require('dotenv').config();

const { sequelize } = require('./models');
const { VoiceSocketHandler } = require('./websocket/voiceSocketHandler');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const transactionRoutes = require('./routes/transactions');
const goalRoutes = require('./routes/goals');
const affordabilityRoutes = require('./routes/affordability');
const simulationRoutes = require('./routes/simulation');
const autoFlowRoutes = require('./routes/autoflow');
const personalityRoutes = require('./routes/personality');
const smsRoutes = require('./routes/sms');
const voiceRoutes = require('./routes/voice');
const upiRoutes = require('./routes/upi');
const walletRoutes = require('./routes/wallet');
const investRoutes = require('./routes/invest');
const squadRoutes = require('./routes/squad');
const scoreRoutes = require('./routes/score');
const referralRoutes = require('./routes/referral');
const gamificationRoutes = require('./routes/gamification');
const smartAIRoutes = require('./routes/smartai');
const bankLinkRoutes = require('./routes/banklink');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// CORS configuration - Allow all origins in development for mobile testing
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or Postman)
    if (!origin) return callback(null, true);
    
    // In development, allow all origins
    if (process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    
    // In production, check against whitelist
    const allowedOrigins = process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : ['http://localhost:5173'];
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    voiceAssistant: {
      enabled: !!(process.env.GROQ_API_KEY && process.env.ELEVENLABS_API_KEY),
      groqConfigured: !!process.env.GROQ_API_KEY,
      elevenlabsConfigured: !!process.env.ELEVENLABS_API_KEY
    }
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/affordability', affordabilityRoutes);
app.use('/api/simulation', simulationRoutes);
app.use('/api/autoflow', autoFlowRoutes);
app.use('/api/personality', personalityRoutes);
app.use('/api/sms', smsRoutes);
app.use('/api/voice', voiceRoutes);
app.use('/api/upi', upiRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/invest', investRoutes);
app.use('/api/squad', squadRoutes);
app.use('/api/score', scoreRoutes);
app.use('/api/referral', referralRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/smartai', smartAIRoutes);
app.use('/api/banklink', bankLinkRoutes);

// Initialize Voice WebSocket Handler
let voiceSocketHandler;
if (process.env.VERCEL !== '1' && process.env.GROQ_API_KEY && process.env.ELEVENLABS_API_KEY) {
  try {
    voiceSocketHandler = new VoiceSocketHandler(server);
    console.log('✅ Voice Assistant WebSocket initialized');
  } catch (error) {
    console.warn('⚠️  Voice Assistant not initialized:', error.message);
    console.warn('   Add GROQ_API_KEY and ELEVENLABS_API_KEY to .env to enable voice assistant');
  }
} else if (process.env.VERCEL !== '1') {
  console.warn('⚠️  Voice Assistant disabled: Missing API keys');
  console.warn('   Add GROQ_API_KEY and ELEVENLABS_API_KEY to backend/.env');
}

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    path: req.originalUrl 
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  // Sequelize validation errors
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      error: 'Validation error',
      details: err.errors.map(e => ({
        field: e.path,
        message: e.message
      }))
    });
  }
  
  // Sequelize unique constraint errors
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      error: 'Resource already exists',
      field: err.errors[0]?.path
    });
  }
  
  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Invalid token' });
  }
  
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Token expired' });
  }
  
  // Default error
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : err.message
  });
});

// Database connection and server startup
async function startServer() {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    // Sync database models (in development)
    if (process.env.NODE_ENV === 'development') {
      // Don't alter tables if they already exist to avoid foreign key issues
      await sequelize.sync({ force: false });
      console.log('✅ Database models synchronized.');
    }
    
    // Start server only if not in Vercel environment
    if (process.env.VERCEL !== '1') {
      server.listen(PORT, '0.0.0.0', () => {
        console.log(`🚀 Server running on port ${PORT}`);
        console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`🔗 Local: http://localhost:${PORT}/health`);
        console.log(`📱 Network: http://10.107.61.226:${PORT}/health`);
        console.log(`🎤 Voice Assistant: http://localhost:${PORT}/api/voice/health`);
      });
    }
    
  } catch (error) {
    console.error('❌ Unable to start server:', error);
    if (process.env.VERCEL !== '1') {
      process.exit(1);
    }
  }
}

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...');
  await sequelize.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully...');
  await sequelize.close();
  process.exit(0);
});

// Initialize database connection
startServer();

// Export for Vercel serverless functions
module.exports = app;