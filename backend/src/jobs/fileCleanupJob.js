const cron = require('node-cron');
const fileOrganization = require('../utils/fileOrganization');

// Run cleanup every day at 2 AM
const scheduleFileCleanup = () => {
  cron.schedule('0 2 * * *', async () => {
    console.log('Running scheduled file cleanup...');

    try {
      // Clean temp files older than 1 day
      await fileOrganization.cleanupTempFiles(1);
      console.log('Temp file cleanup completed');
    } catch (error) {
      console.error('Error during file cleanup:', error);
    }
  });

  console.log('File cleanup job scheduled');
};

module.exports = { scheduleFileCleanup };