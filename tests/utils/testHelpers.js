// Enhanced utility functions for testing
const { render, waitFor, within } = require('@testing-library/react');
const userEvent = require('@testing-library/user-event');

// Test data factories
const TaskFactory = {
  build: (overrides = {}) => ({
    id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    text: 'Default task text',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides
  }),

  buildList: (count = 3, overrides = {}) => {
    return Array.from({ length: count }, (_, index) => 
      TaskFactory.build({
        text: `Task ${index + 1}`,
        completed: index % 2 === 0,
        ...overrides
      })
    );
  },

  buildCompleted: (overrides = {}) => 
    TaskFactory.build({ completed: true, ...overrides }),

  buildActive: (overrides = {}) => 
    TaskFactory.build({ completed: false, ...overrides }),

  buildLongText: (overrides = {}) => 
    TaskFactory.build({ 
      text: 'This is a very long task text that might cause display issues if not handled properly. '.repeat(3),
      ...overrides 
    }),

  buildSpecialChars: (overrides = {}) => 
    TaskFactory.build({ 
      text: 'Special chars: <>&"\'émojis 🎉',
      ...overrides 
    })
};

// API response factories
const ApiResponseFactory = {
  success: (data, message = 'Operation successful') => ({
    success: true,
    data,
    message,
    timestamp: new Date().toISOString()
  }),

  error: (message = 'Operation failed', status = 400) => ({
    error: true,
    message,
    timestamp: new Date().toISOString(),
    status
  }),

  tasksList: (tasks = []) => ApiResponseFactory.success({
    tasks: tasks.map(task => TaskFactory.build(task)),
    stats: {
      total: tasks.length,
      completed: tasks.filter(t => t.completed).length,
      pending: tasks.filter(t => !t.completed).length
    }
  }),

  validationError: (details = []) => ({
    error: true,
    message: 'Validation error',
    details,
    timestamp: new Date().toISOString()
  })
};

// Mock generators
const MockGenerators = {
  useTasks: (overrides = {}) => ({
    tasks: [],
    loading: false,
    error: null,
    addTask: jest.fn(() => ({ success: true })),
    toggleTask: jest.fn(),
    updateTaskText: jest.fn(() => ({ success: true })),
    deleteTask: jest.fn(),
    clearCompleted: jest.fn(),
    clearAll: jest.fn(),
    ...overrides
  }),

  useLocalStorage: (value = 'ALL', setter = jest.fn()) => [value, setter]
};

// User interaction helpers
const UserActions = {
  async addTask(input, button, taskText) {
    const user = userEvent.setup();
    await user.clear(input);
    await user.type(input, taskText);
    await user.click(button);
    return user;
  },

  async addTaskWithEnter(input, taskText) {
    const user = userEvent.setup();
    await user.clear(input);
    await user.type(input, taskText);
    await user.keyboard('{Enter}');
    return user;
  },

  async editTask(taskInput, newText) {
    const user = userEvent.setup();
    await user.click(taskInput);
    await user.clear(taskInput);
    await user.type(taskInput, newText);
    await user.keyboard('{Enter}');
    return user;
  },

  async toggleTask(checkbox) {
    const user = userEvent.setup();
    await user.click(checkbox);
    return user;
  },

  async deleteTask(deleteButton) {
    const user = userEvent.setup();
    await user.click(deleteButton);
    return user;
  }
};

// Assertion helpers
const Assertions = {
  async expectTaskToBePresent(screen, taskText) {
    await waitFor(() => {
      expect(screen.getByDisplayValue(taskText)).toBeInTheDocument();
    });
  },

  async expectTaskToBeAbsent(screen, taskText) {
    await waitFor(() => {
      expect(screen.queryByDisplayValue(taskText)).not.toBeInTheDocument();
    });
  },

  expectErrorMessage(screen, message) {
    const errorElement = screen.getByRole('alert');
    expect(errorElement).toBeInTheDocument();
    if (message) {
      expect(errorElement).toHaveTextContent(message);
    }
  },

  expectLoadingState(screen, isLoading = true) {
    const input = screen.getByLabelText('New task description');
    const button = screen.getByLabelText('Add new task');
    
    if (isLoading) {
      expect(input).toBeDisabled();
      expect(button).toBeDisabled();
    } else {
      expect(input).not.toBeDisabled();
      expect(button).not.toBeDisabled();
    }
  }
};

module.exports = {
  TaskFactory,
  ApiResponseFactory,
  MockGenerators,
  UserActions,
  Assertions,

  // Custom render function with common providers
  renderWithProviders: (ui, options = {}) => {
    const { 
      initialState = {}, 
      ...renderOptions 
    } = options;

    // Add any global providers here (Context, Router, etc.)
    const Wrapper = ({ children }) => {
      // Add providers as needed
      return children;
    };

    return render(ui, { wrapper: Wrapper, ...renderOptions });
  },

  // User event setup with default options
  setupUser: (options = {}) => {
    return userEvent.setup({
      delay: null, // No delay for faster tests
      ...options
    });
  },

  // Wait for element to appear/disappear
  waitForElement: async (queryFunction, timeout = 5000) => {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeout) {
      try {
        const element = queryFunction();
        if (element) return element;
      } catch (error) {
        // Element not found yet
      }
      
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    
    throw new Error(`Element not found within ${timeout}ms`);
  },

  // Simulate network delay
  simulateNetworkDelay: (ms = 100) => {
    return new Promise(resolve => setTimeout(resolve, ms));
  },

  // Create mock function with return value
  createMockFn: (returnValue = undefined) => {
    return jest.fn(() => returnValue);
  },

  // Create mock async function
  createMockAsyncFn: (returnValue = undefined, delay = 0) => {
    return jest.fn(async () => {
      if (delay > 0) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }
      return returnValue;
    });
  },

  // Mock localStorage
  mockLocalStorage: () => {
    const store = {};
    
    return {
      getItem: jest.fn(key => store[key] || null),
      setItem: jest.fn((key, value) => {
        store[key] = value.toString();
      }),
      removeItem: jest.fn(key => {
        delete store[key];
      }),
      clear: jest.fn(() => {
        Object.keys(store).forEach(key => delete store[key]);
      }),
      get length() {
        return Object.keys(store).length;
      },
      key: jest.fn(index => {
        const keys = Object.keys(store);
        return keys[index] || null;
      }),
      _getStore: () => ({ ...store }) // For testing purposes
    };
  },

  // Mock console methods
  mockConsole: () => {
    const originalConsole = { ...console };
    const logs = [];
    
    const mockLog = (level) => (...args) => {
      logs.push({ level, args, timestamp: Date.now() });
    };

    console.log = mockLog('log');
    console.error = mockLog('error');
    console.warn = mockLog('warn');
    console.info = mockLog('info');

    return {
      getLogs: () => logs,
      getLogsByLevel: (level) => logs.filter(log => log.level === level),
      clearLogs: () => logs.length = 0,
      restore: () => {
        Object.assign(console, originalConsole);
      }
    };
  },

  // Create test server for integration tests
  createTestServer: (app) => {
    return new Promise((resolve, reject) => {
      const server = app.listen(0, (err) => {
        if (err) {
          reject(err);
        } else {
          const port = server.address().port;
          resolve({ server, port, baseURL: `http://localhost:${port}` });
        }
      });
    });
  },

  // Clean up test server
  closeTestServer: (server) => {
    return new Promise((resolve) => {
      server.close(resolve);
    });
  },

  // Assertions helpers
  expectToBeVisible: (element) => {
    expect(element).toBeInTheDocument();
    expect(element).toBeVisible();
  },

  expectToHaveAccessibleName: (element, name) => {
    expect(element).toHaveAccessibleName(name);
  },

  expectToBeDisabled: (element) => {
    expect(element).toBeDisabled();
    expect(element).toHaveAttribute('aria-disabled', 'true');
  },

  // Performance testing helpers
  measureTime: async (operation) => {
    const start = performance.now();
    const result = await operation();
    const end = performance.now();
    
    return {
      result,
      duration: end - start
    };
  },

  // Retry utility for flaky tests
  retry: async (operation, maxRetries = 3, delay = 100) => {
    let lastError;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    throw lastError;
  },

  // Snapshot testing helpers
  createSnapshot: (component) => {
    const { container } = render(component);
    return container.firstChild;
  },

  // Form testing helpers
  fillForm: async (user, formData) => {
    for (const [selector, value] of Object.entries(formData)) {
      const element = document.querySelector(selector);
      if (element) {
        if (element.type === 'checkbox') {
          if (value !== element.checked) {
            await user.click(element);
          }
        } else {
          await user.clear(element);
          await user.type(element, value);
        }
      }
    }
  },

  // Accessibility testing helpers
  getAccessibilityViolations: async (container) => {
    const { axe } = require('jest-axe');
    const results = await axe(container);
    return results.violations;
  }
};