// Backend test setup for Node.js testing
const fs = require('fs').promises;
const path = require('path');

// Test data file path
const TEST_DATA_FILE = path.join(__dirname, '../fixtures/test-tasks.json');

// Setup before all backend tests
beforeAll(async () => {
  // Ensure test data directory exists
  const testDir = path.dirname(TEST_DATA_FILE);
  try {
    await fs.access(testDir);
  } catch {
    await fs.mkdir(testDir, { recursive: true });
  }
  
  // Initialize empty test data file
  await fs.writeFile(TEST_DATA_FILE, JSON.stringify([], null, 2));
  
  // Set test environment variables
  process.env.NODE_ENV = 'test';
  process.env.DATA_PATH = TEST_DATA_FILE;
  process.env.PORT = '0'; // Use random available port
});

// Cleanup before each test
beforeEach(async () => {
  // Reset test data file
  await fs.writeFile(TEST_DATA_FILE, JSON.stringify([], null, 2));
  
  // Clear module cache to ensure fresh imports
  Object.keys(require.cache).forEach(key => {
    if (key.includes('services') || key.includes('models') || key.includes('routes')) {
      delete require.cache[key];
    }
  });
});

// Cleanup after all backend tests
afterAll(async () => {
  // Clean up test data file
  try {
    await fs.unlink(TEST_DATA_FILE);
  } catch (error) {
    // File might not exist, ignore error
  }
  
  // Close any open connections
  if (global.testServer) {
    await new Promise((resolve) => {
      global.testServer.close(resolve);
    });
  }
});

// Global test utilities for backend
global.backendUtils = {
  // Create test task data
  createTaskData: (overrides = {}) => ({
    title: 'Test task',
    completed: false,
    ...overrides
  }),
  
  // Create multiple test tasks
  createMultipleTasksData: (count = 3) => {
    return Array.from({ length: count }, (_, i) => ({
      title: `Test task ${i + 1}`,
      completed: i % 2 === 0,
      id: `test-id-${i + 1}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
  },
  
  // Write test data to file
  writeTestData: async (data) => {
    await fs.writeFile(TEST_DATA_FILE, JSON.stringify(data, null, 2));
  },
  
  // Read test data from file
  readTestData: async () => {
    try {
      const data = await fs.readFile(TEST_DATA_FILE, 'utf8');
      return JSON.parse(data);
    } catch {
      return [];
    }
  },
  
  // Get test data file path
  getTestDataPath: () => TEST_DATA_FILE,
  
  // Wait for async operations
  waitFor: (ms) => new Promise(resolve => setTimeout(resolve, ms))
};