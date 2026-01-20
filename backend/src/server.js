const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const connectDB = require('./config/database');
const validateEnv = require('./config/validateEnv');
const swaggerSpec = require('./config/swagger');
const errorHandler = require('./middleware/errorHandler');
const requestLogger = require('./middleware/requestLogger');
const sanitizeRequest = require('./middleware/sanitizer');
const { apiLimiter } = require('./middleware/rateLimiter');
const { NotFoundError } = require('./utils/customErrors');

// Load and validate environment
if (!process.env.MONGODB_URI) {
  dotenv.config({
    override: true // Allow command line env vars to override .env
  });
}
validateEnv();

// Connect to database only if this file is run directly
if (require.main === module) {
  connectDB().then(() => {
    // Schedule file cleanup job after database connection
    const { scheduleFileCleanup } = require('./jobs/fileCleanupJob');
    scheduleFileCleanup();
  });
}

// Initialize Express app
const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:5173',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:5173',
      'http://localhost:5000',
      'http://127.0.0.1:5000',
      process.env.CLIENT_URL
    ].filter(Boolean);
    
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Request parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Sanitize data
const sanitizers = sanitizeRequest();
if (sanitizers.length > 0) {
  app.use(sanitizers);
}

// Request logging
app.use(requestLogger);

// Rate limiting
app.use('/api', apiLimiter);

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }'
}));

// Health check route
app.get('/health', (req, res) => {
  const mongoose = require('mongoose');
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.status(200).json({
    success: true,
    message: 'Server is running',
    database: dbStatus,
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString()
  });
});

// API routes (will be added in next tasks)
app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/users', require('./routes/userRoutes'));
app.use('/api/v1/classrooms', require('./routes/classroomRoutes'));
app.use('/api/v1/assignments', require('./routes/assignmentRoutes'));
app.use('/api/v1/submissions', require('./routes/submissionRoutes'));
app.use('/api/v1/files', require('./routes/fileRoutes'));
app.use('/api/v1/students', require('./routes/studentsRoutes'));
app.use('/api/v1/example', require('./routes/exampleRoutes'));
app.get('/api/v1', (req, res) => {
  res.json({
    success: true,
    message: 'API v1',
    endpoints: {
      health: '/health',
      auth: '/api/v1/auth',
      users: '/api/v1/users',
      classrooms: '/api/v1/classrooms',
      assignments: '/api/v1/assignments'
    }
  });
});

// 404 handler
app.use((req, res, next) => {
  next(new NotFoundError(`Cannot ${req.method} ${req.originalUrl}`));
});

// Global error handler (must be last)
app.use(errorHandler);

// Start server function for production use
const startServer = () => {
  const PORT = process.env.PORT || 5000;
  const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
  });

  // Handle unhandled rejections
  process.on('unhandledRejection', (err) => {
    console.error('UNHANDLED REJECTION! 💥 Shutting down...');
    console.error(err.name, err.message);
    server.close(() => {
      process.exit(1);
    });
  });

  // Handle uncaught exceptions
  process.on('uncaughtException', (err) => {
    console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
    console.error(err.name, err.message);
    process.exit(1);
  });

  return server;
};

// Start server only if this file is run directly
if (require.main === module) {
  startServer();
}

module.exports = app;