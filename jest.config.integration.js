// Jest configuration for integration testing
module.exports = {
  // Test environment for integration tests
  testEnvironment: 'node',
  
  // Setup files
  setupFilesAfterEnv: [
    '<rootDir>/tests/setup/integrationSetup.js'
  ],
  
  // Test paths - only integration tests
  testMatch: [
    '<rootDir>/tests/integration/**/*.test.js'
  ],
  
  // Coverage configuration (minimal for integration tests)
  collectCoverageFrom: [
    'routes/**/*.js',
    'services/**/*.js',
    'server.js'
  ],
  
  // Coverage thresholds for integration
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70
    }
  },
  
  // Global variables for tests
  globals: {
    'process.env.NODE_ENV': 'test'
  },
  
  // Clear mocks between tests
  clearMocks: true,
  
  // Verbose output
  verbose: true,
  
  // Longer timeout for integration tests
  testTimeout: 30000,
  
  // Sequential test execution for integration tests
  maxWorkers: 1,
  
  // Force exit after tests complete
  forceExit: true,
  
  // Detect open handles
  detectOpenHandles: true
};