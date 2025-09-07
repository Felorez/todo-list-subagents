// Playwright configuration for end-to-end testing
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  // Test directory
  testDir: './tests/e2e',
  
  // Run tests in files in parallel
  fullyParallel: true,
  
  // Fail the build on CI if you accidentally left test.only in the source code
  forbidOnly: !!process.env.CI,
  
  // Retry on CI only
  retries: process.env.CI ? 2 : 0,
  
  // Opt out of parallel tests on CI
  workers: process.env.CI ? 1 : undefined,
  
  // Reporter to use
  reporter: [
    ['html', { outputFolder: 'test-results/playwright-report' }],
    ['json', { outputFile: 'test-results/playwright-results.json' }],
    ['junit', { outputFile: 'test-results/playwright-junit.xml' }],
    ['list']
  ],
  
  // Shared settings for all tests
  use: {
    // Base URL to use in actions like `await page.goto('/')`
    baseURL: 'http://localhost:3000',
    
    // Collect trace when retrying the failed test
    trace: 'on-first-retry',
    
    // Capture screenshot on failure
    screenshot: 'only-on-failure',
    
    // Record video on failure
    video: 'retain-on-failure',
    
    // Browser context options
    contextOptions: {
      // Ignore HTTPS errors
      ignoreHTTPSErrors: true,
      
      // Set viewport
      viewport: { width: 1280, height: 720 },
      
      // Enable JavaScript
      javaScriptEnabled: true,
      
      // Accept downloads
      acceptDownloads: true,
      
      // Set permissions
      permissions: ['clipboard-read', 'clipboard-write']
    },
    
    // Global test timeout
    actionTimeout: 10000,
    
    // Navigation timeout
    navigationTimeout: 30000
  },

  // Configure projects for major browsers
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    
    // Mobile browsers
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
    
    // Tablet
    {
      name: 'Tablet',
      use: { ...devices['iPad Pro'] },
    }
  ],

  // Test match patterns
  testMatch: [
    '**/*.e2e.js',
    '**/*.spec.js',
    '**/e2e/**/*.test.js'
  ],

  // Global setup and teardown
  globalSetup: require.resolve('./tests/setup/e2eGlobalSetup.js'),
  globalTeardown: require.resolve('./tests/setup/e2eGlobalTeardown.js'),

  // Web server configuration
  webServer: [
    // Frontend server
    {
      command: 'npm run dev',
      port: 3000,
      timeout: 120000,
      reuseExistingServer: !process.env.CI,
      env: {
        NODE_ENV: 'test'
      }
    },
    // Backend API server
    {
      command: 'npm run start',
      port: 3001,
      timeout: 120000,
      reuseExistingServer: !process.env.CI,
      env: {
        NODE_ENV: 'test',
        PORT: '3001'
      }
    }
  ],

  // Expect options
  expect: {
    // Timeout for expect() assertions
    timeout: 10000,
    
    // Screenshot options
    toHaveScreenshot: {
      mode: 'css',
      animations: 'disabled',
      caret: 'hide'
    },
    
    // Visual comparison threshold
    toMatchSnapshot: {
      threshold: 0.2,
      mode: 'css'
    }
  },

  // Output directory for test artifacts
  outputDir: 'test-results/',
  
  // Metadata
  metadata: {
    'test-type': 'e2e',
    'application': 'mini-todo',
    'environment': process.env.NODE_ENV || 'test'
  }
});