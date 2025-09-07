// Global setup for E2E tests
const { chromium } = require('@playwright/test');
const fs = require('fs').promises;
const path = require('path');

async function globalSetup() {
  console.log('Starting E2E test global setup...');
  
  try {
    // Ensure test data directory exists
    const dataDir = path.join(__dirname, '../../data');
    const testDataFile = path.join(dataDir, 'tasks-test.json');
    
    await fs.mkdir(dataDir, { recursive: true });
    
    // Create clean test data file
    const testTasks = [
      {
        id: 'test-task-1',
        title: 'E2E Test Task 1',
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'test-task-2',
        title: 'E2E Test Task 2',
        completed: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
    
    await fs.writeFile(testDataFile, JSON.stringify(testTasks, null, 2));
    
    // Set environment variables for test mode
    process.env.NODE_ENV = 'test';
    process.env.DATA_FILE = testDataFile;
    
    // Ensure test results directory exists
    await fs.mkdir('test-results', { recursive: true });
    
    console.log('E2E global setup completed successfully');
    
    // Return global state if needed
    return {
      testDataFile,
      testTasks
    };
    
  } catch (error) {
    console.error('E2E global setup failed:', error);
    throw error;
  }
}

module.exports = globalSetup;