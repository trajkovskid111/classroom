const request = require('supertest');
const app = require('../server');
const mongoose = require('mongoose');

describe('Error Handling', () => {
  afterAll(async () => {
    // Close the server
    if (app && app.close) {
      await new Promise((resolve) => app.close(resolve));
    }
    // Close database connection
    await mongoose.connection.close();
  });

  test('should return 404 for unknown route', async () => {
    const res = await request(app).get('/api/v1/unknown');
    
    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Cannot GET');
  });

  test('should handle rate limiting', async () => {
    // Make multiple requests quickly
    const requests = Array(550).fill().map(() => 
      request(app).get('/api/v1')
    );

    const responses = await Promise.all(requests);
    const rateLimited = responses.some(res => res.statusCode === 429);
    
    expect(rateLimited).toBe(true);
  });
});