// Jest setup file to mock email service during testing
const emailService = require('../services/emailService');
const mongoose = require('mongoose');
const connectDB = require('../config/database');
const { clearDatabase } = require('../utils/dbUtils');

// Mock the email service to prevent actual email sending during tests
jest.mock('../services/emailService', () => ({
  sendWelcomeEmail: jest.fn().mockResolvedValue(true),
  sendEmail: jest.fn().mockResolvedValue(true),
}));

// Global setup - connect to database once for all tests
beforeAll(async () => {
  // Only connect if not already connected
  if (mongoose.connection.readyState === 0) {
    await connectDB();
  }
  
  // Ensure indexes are created
  const models = mongoose.modelNames();
  for (const modelName of models) {
    const model = mongoose.model(modelName);
    await model.ensureIndexes();
  }
});

// Global teardown - close database connection after all tests
afterAll(async () => {
  // Only close database if connected
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
});