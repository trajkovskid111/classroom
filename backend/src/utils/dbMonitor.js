const mongoose = require('mongoose');

/**
 * Monitor database performance and connection health
 */
class DatabaseMonitor {
  constructor() {
    this.stats = {
      queries: 0,
      errors: 0,
      slowQueries: 0,
      startTime: Date.now()
    };

    this.setupMonitoring();
  }

  setupMonitoring() {
    // Monitor slow queries
    mongoose.set('debug', (collectionName, method, query, doc, options) => {
      const startTime = Date.now();

      return () => {
        const duration = Date.now() - startTime;
        this.stats.queries++;

        if (duration > 100) { // Slow query threshold: 100ms
          this.stats.slowQueries++;
          console.warn(`⚠️  Slow query detected: ${collectionName}.${method} (${duration}ms)`);
        }
      };
    });

    // Monitor connection events
    mongoose.connection.on('error', (err) => {
      this.stats.errors++;
      console.error(`Database error: ${err.message}`);
    });
  }

  getStats() {
    const uptime = Math.floor((Date.now() - this.stats.startTime) / 1000);

    return {
      ...this.stats,
      uptime: `${uptime}s`,
      averageQueriesPerSecond: (this.stats.queries / uptime).toFixed(2)
    };
  }

  reset() {
    this.stats = {
      queries: 0,
      errors: 0,
      slowQueries: 0,
      startTime: Date.now()
    };
  }
}

module.exports = new DatabaseMonitor();