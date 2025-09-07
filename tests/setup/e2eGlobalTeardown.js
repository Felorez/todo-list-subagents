// Global teardown for E2E tests
const fs = require('fs').promises;
const path = require('path');

async function globalTeardown() {
  console.log('Starting E2E test global teardown...');
  
  try {
    // Clean up test data file
    const testDataFile = path.join(__dirname, '../../data/tasks-test.json');
    
    try {
      await fs.unlink(testDataFile);
      console.log('Test data file cleaned up');
    } catch (error) {
      // File might not exist, which is fine
      if (error.code !== 'ENOENT') {
        console.warn('Could not clean up test data file:', error.message);
      }
    }
    
    // Reset environment variables
    delete process.env.DATA_FILE;
    
    console.log('E2E global teardown completed successfully');
    
  } catch (error) {
    console.error('E2E global teardown failed:', error);
    // Don't throw here to avoid breaking the test run
  }
}

module.exports = globalTeardown;