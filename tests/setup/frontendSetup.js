// Frontend test setup for React Testing Library
import '@testing-library/jest-dom';
import { cleanup, configure } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// Configure React Testing Library
configure({
  testIdAttribute: 'data-testid',
  // Increase timeout for async operations
  asyncUtilTimeout: 5000,
  // Show suggestions for better queries
  computedStyleSupportsPseudoElements: true
});

// Cleanup after each test
afterEach(() => {
  cleanup();
  // Clear any timers
  jest.clearAllTimers();
  // Reset modules
  jest.resetModules();
});

// Mock window methods that might not be available in jsdom
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock window.confirm and window.alert
Object.defineProperty(window, 'confirm', {
  writable: true,
  value: jest.fn(() => true),
});

Object.defineProperty(window, 'alert', {
  writable: true,
  value: jest.fn(),
});

// Mock localStorage
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: jest.fn((key) => store[key] || null),
    setItem: jest.fn((key, value) => {
      store[key] = value.toString();
    }),
    removeItem: jest.fn((key) => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      store = {};
    }),
    get length() {
      return Object.keys(store).length;
    },
    key: jest.fn((index) => {
      const keys = Object.keys(store);
      return keys[index] || null;
    })
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

// Mock sessionStorage
Object.defineProperty(window, 'sessionStorage', {
  value: localStorageMock
});

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
};

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
};

// Global test utilities for frontend
global.frontendUtils = {
  // Create user event instance
  createUser: () => userEvent.setup(),
  
  // Mock component props
  mockProps: {
    task: {
      id: '1',
      text: 'Test task',
      completed: false,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z'
    },
    taskCounts: {
      total: 3,
      active: 2,
      completed: 1,
      completionRate: 33.33
    },
    handlers: {
      onAddTask: jest.fn(() => ({ success: true })),
      onToggle: jest.fn(),
      onUpdate: jest.fn(() => ({ success: true })),
      onDelete: jest.fn(),
      onFilterChange: jest.fn(),
      onClearCompleted: jest.fn(),
      onClearAll: jest.fn()
    }
  },
  
  // Reset localStorage mock
  resetLocalStorage: () => {
    localStorageMock.clear();
    jest.clearAllMocks();
  }
};