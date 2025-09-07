// Global test setup for all Jest tests
const { TextEncoder, TextDecoder } = require('util');

// Polyfills for jsdom environment
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

// Mock console methods for cleaner test output
const originalError = console.error;
const originalWarn = console.warn;

beforeAll(() => {
  // Suppress console.error and console.warn during tests unless explicitly needed
  console.error = (...args) => {
    if (args[0] && typeof args[0] === 'string' && args[0].includes('Warning:')) {
      return;
    }
    originalError.call(console, ...args);
  };

  console.warn = (...args) => {
    if (args[0] && typeof args[0] === 'string' && args[0].includes('Warning:')) {
      return;
    }
    originalWarn.call(console, ...args);
  };
});

afterAll(() => {
  // Restore console methods
  console.error = originalError;
  console.warn = originalWarn;
});

// Global test utilities
global.testUtils = {
  // Wait for next tick
  nextTick: () => new Promise(resolve => process.nextTick(resolve)),
  
  // Wait for specified time
  wait: (ms) => new Promise(resolve => setTimeout(resolve, ms)),
  
  // Mock performance.now if not available
  mockPerformanceNow: () => {
    if (!global.performance) {
      global.performance = {};
    }
    if (!global.performance.now) {
      global.performance.now = jest.fn(() => Date.now());
    }
  },
  
  // Reset all mocks
  resetAllMocks: () => {
    jest.clearAllMocks();
    jest.resetAllMocks();
    jest.restoreAllMocks();
  }
};

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.DATA_PATH = 'tests/fixtures/test-tasks.json';