// Jest configuration for accessibility testing
module.exports = {
  // Test environment for React components
  testEnvironment: 'jsdom',
  
  // Setup files
  setupFilesAfterEnv: [
    '<rootDir>/tests/setup/a11ySetup.js'
  ],
  
  // Test paths - only accessibility tests
  testMatch: [
    '<rootDir>/tests/accessibility/**/*.test.js',
    '<rootDir>/src/**/*.a11y.test.js'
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
  
  // Coverage configuration (focused on components)
  collectCoverageFrom: [
    'src/components/**/*.{js,jsx}',
    'src/App.js'
  ],
  
  // Test environment options
  testEnvironmentOptions: {
    url: 'http://localhost:3000'
  },
  
  // Clear mocks between tests
  clearMocks: true,
  
  // Restore mocks after each test
  restoreMocks: true,
  
  // Verbose output
  verbose: true,
  
  // Test timeout (accessibility tests can be slower)
  testTimeout: 15000
};