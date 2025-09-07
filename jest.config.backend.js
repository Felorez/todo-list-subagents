// Jest configuration for backend Node.js testing
module.exports = {
  // Test environment for Node.js
  testEnvironment: 'node',
  
  // Setup files
  setupFilesAfterEnv: [
    '<rootDir>/tests/setup/backendSetup.js'
  ],
  
  // Test paths - only backend tests
  testMatch: [
    '<rootDir>/tests/backend/**/*.test.js',
    '<rootDir>/tests/unit/**/*.test.js',
    '<rootDir>/routes/**/*.test.js',
    '<rootDir>/services/**/*.test.js',
    '<rootDir>/models/**/*.test.js',
    '<rootDir>/middleware/**/*.test.js'
  ],
  
  // Coverage configuration
  collectCoverageFrom: [
    'routes/**/*.js',
    'services/**/*.js', 
    'models/**/*.js',
    'middleware/**/*.js',
    'server.js',
    '!**/node_modules/**',
    '!**/tests/**'
  ],
  
  // Coverage thresholds for backend
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    },
    './routes/': {
      branches: 85,
      functions: 85,
      lines: 85,
      statements: 85
    },
    './services/': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90
    },
    './models/': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90
    }
  },
  
  // Transform configuration (minimal for Node.js)
  transform: {
    '^.+\\.js$': 'babel-jest'
  },
  
  // Global variables for tests
  globals: {
    'process.env.NODE_ENV': 'test'
  },
  
  // Clear mocks between tests
  clearMocks: true,
  
  // Restore mocks after each test
  restoreMocks: true,
  
  // Verbose output
  verbose: true,
  
  // Test timeout
  testTimeout: 15000,
  
  // Force exit after tests complete
  forceExit: true,
  
  // Detect open handles
  detectOpenHandles: true
};