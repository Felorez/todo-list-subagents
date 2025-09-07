// Integration test setup
const fs = require('fs').promises;
const path = require('path');

// Test data file for integration tests
const INTEGRATION_DATA_FILE = path.join(__dirname, '../fixtures/integration-tasks.json');

// Setup before all integration tests
beforeAll(async () => {
  // Ensure test data directory exists
  const testDir = path.dirname(INTEGRATION_DATA_FILE);
  try {
    await fs.access(testDir);
  } catch {
    await fs.mkdir(testDir, { recursive: true });
  }
  
  // Set test environment variables
  process.env.NODE_ENV = 'test';
  process.env.DATA_PATH = INTEGRATION_DATA_FILE;
  process.env.PORT = '0'; // Use random available port
  
  // Initialize empty test data file
  await fs.writeFile(INTEGRATION_DATA_FILE, JSON.stringify([], null, 2));
});

// Cleanup before each integration test
beforeEach(async () => {
  // Reset test data file
  await fs.writeFile(INTEGRATION_DATA_FILE, JSON.stringify([], null, 2));
  
  // Clear require cache for fresh module imports
  Object.keys(require.cache).forEach(key => {
    if (!key.includes('node_modules')) {
      delete require.cache[key];
    }
  });
});

// Cleanup after all integration tests
afterAll(async () => {
  // Clean up test data file
  try {
    await fs.unlink(INTEGRATION_DATA_FILE);
  } catch (error) {
    // File might not exist, ignore error
  }
  
  // Close any test servers
  if (global.integrationServer) {
    await new Promise((resolve) => {
      global.integrationServer.close(resolve);
    });
  }
});

// Global utilities for integration tests
global.integrationUtils = {
  // Get test data file path
  getDataPath: () => INTEGRATION_DATA_FILE,
  
  // Setup test data
  setupTestData: async (tasks = []) => {
    await fs.writeFile(INTEGRATION_DATA_FILE, JSON.stringify(tasks, null, 2));
  },
  
  // Wait for operations to complete
  waitFor: (ms) => new Promise(resolve => setTimeout(resolve, ms)),
  
  // Create test task for integration
  createIntegrationTask: (overrides = {}) => ({
    id: `integration-${Date.now()}-${Math.random()}`,
    title: 'Integration test task',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides
  }),
  
  // Verify test data persisted
  verifyDataPersisted: async (expectedTasks) => {
    const data = await fs.readFile(INTEGRATION_DATA_FILE, 'utf8');
    const tasks = JSON.parse(data);
    return tasks.length === expectedTasks.length;
  }
};