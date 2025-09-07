// Jest configuration for security testing
module.exports = {
  // Test environment based on test type
  testEnvironment: 'jsdom',
  
  // Setup files
  setupFilesAfterEnv: [
    '<rootDir>/tests/setup/securitySetup.js'
  ],
  
  // Test paths - only security tests
  testMatch: [
    '<rootDir>/tests/security/**/*.test.js'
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
  
  // Coverage configuration focused on security-sensitive areas
  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    'middleware/**/*.js',
    'routes/**/*.js',
    '!**/node_modules/**'
  ],
  
  // Clear mocks between tests
  clearMocks: true,
  
  // Restore mocks after each test
  restoreMocks: true,
  
  // Verbose output
  verbose: true,
  
  // Test timeout
  testTimeout: 15000,
  
  // Global variables for security tests
  globals: {
    'process.env.NODE_ENV': 'test',
    'process.env.SECURITY_TEST': 'true'
  }
};