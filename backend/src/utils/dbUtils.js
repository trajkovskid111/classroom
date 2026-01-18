const mongoose = require('mongoose');

/**
 * Check if database is connected
 */
const isConnected = () => {
  return mongoose.connection.readyState === 1;
};

/**
 * Get database connection status
 */
const getConnectionStatus = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };
  return states[mongoose.connection.readyState] || 'unknown';
};

/**
 * Clear all collections (for testing)
 */
const clearDatabase = async () => {
  if (process.env.NODE_ENV !== 'test') {
    throw new Error('clearDatabase can only be used in test environment');
  }

  const collections = mongoose.connection.collections;

  for (const key in collections) {
    await collections[key].deleteMany({});
  }

  console.log('🗑️  Database cleared');
};

/**
 * Close database connection
 */
const closeDatabase = async () => {
  await mongoose.connection.close();
  console.log('Database connection closed');
};

/**
 * Drop database (for testing)
 */
const dropDatabase = async () => {
  if (process.env.NODE_ENV !== 'test') {
    throw new Error('dropDatabase can only be used in test environment');
  }

  await mongoose.connection.dropDatabase();
  console.log('Database dropped');
};

/**
 * Create indexes for all models
 */
const createIndexes = async () => {
  const models = mongoose.modelNames();

  for (const modelName of models) {
    const model = mongoose.model(modelName);
    await model.createIndexes();
    console.log(`✅ Indexes created for ${modelName}`);
  }
};

module.exports = {
  isConnected,
  getConnectionStatus,
  clearDatabase,
  closeDatabase,
  dropDatabase,
  createIndexes
};