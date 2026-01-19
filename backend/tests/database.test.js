const mongoose = require('mongoose');
const connectDB = require('../src/config/database');
const { isConnected, getConnectionStatus, clearDatabase } = require('../src/utils/dbUtils');

describe('Database Connection', () => {
  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  test('should connect to database', () => {
    expect(isConnected()).toBe(true);
  });

  test('should return connection status', () => {
    const status = getConnectionStatus();
    expect(status).toBe('connected');
  });

  test('connection should have correct database name', () => {
    expect(mongoose.connection.name).toBe('classroom_test');
  });
});