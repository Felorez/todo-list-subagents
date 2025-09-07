// Jest configuration for performance testing
module.exports = {
  // Test environment can be either based on test type
  testEnvironment: 'jsdom',
  
  // Setup files
  setupFilesAfterEnv: [
    '<rootDir>/tests/setup/performanceSetup.js'
  ],
  
  // Test paths - only performance tests
  testMatch: [
    '<rootDir>/tests/performance/**/*.test.js'
  ],
  
  // Module name mapping for CSS and static assets
  moduleNameMapping: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '\\.(jpg|jpeg|png|gif|eot|otf|webp|svg|ttf|woff|woff2)$': '<rootDir>/tests/mocks/fileMock.js'
  },
  
  // Transform configuration
  transform: {
    '^.+\\.(js|jsx)$': 'babel-jest'
  },
  
  // No coverage collection for performance tests
  collectCoverage: false,
  
  // Clear mocks between tests
  clearMocks: true,
  
  // Restore mocks after each test
  restoreMocks: true,
  
  // Verbose output
  verbose: true,
  
  // Longer timeout for performance tests
  testTimeout: 30000,
  
  // Global variables for performance tracking
  globals: {
    'process.env.NODE_ENV': 'test',
    'process.env.PERFORMANCE_TEST': 'true'
  }
};