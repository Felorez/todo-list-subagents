// Test data fixtures for consistent testing
module.exports = {
  // Single task fixtures
  singleTask: {
    id: 'test-task-1',
    text: 'Test task',
    completed: false,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },

  completedTask: {
    id: 'test-task-2',
    text: 'Completed test task',
    completed: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:01:00Z'
  },

  // Multiple task fixtures
  multipleTasks: [
    {
      id: 'task-1',
      text: 'First task',
      completed: false,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z'
    },
    {
      id: 'task-2',
      text: 'Second task',
      completed: true,
      createdAt: '2024-01-01T00:01:00Z',
      updatedAt: '2024-01-01T00:02:00Z'
    },
    {
      id: 'task-3',
      text: 'Third task',
      completed: false,
      createdAt: '2024-01-01T00:02:00Z',
      updatedAt: '2024-01-01T00:02:00Z'
    }
  ],

  // Task counts fixture
  taskCounts: {
    total: 3,
    active: 2,
    completed: 1,
    completionRate: 33.33
  },

  // Empty state
  emptyTasks: [],
  emptyTaskCounts: {
    total: 0,
    active: 0,
    completed: 0,
    completionRate: 0
  },

  // Large dataset for performance testing
  largeTasks: Array.from({ length: 1000 }, (_, i) => ({
    id: `task-${i}`,
    text: `Task ${i}`,
    completed: i % 3 === 0,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  })),

  // Edge cases
  edgeCases: {
    longText: {
      id: 'long-task',
      text: 'A'.repeat(500), // Maximum length
      completed: false,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z'
    },
    
    specialCharacters: {
      id: 'special-task',
      text: 'Task with special chars: !@#$%^&*()_+-=[]{}|;:,.<>?',
      completed: false,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z'
    },

    unicode: {
      id: 'unicode-task',
      text: 'Task with unicode: 🚀 🎉 ✅ 📝 🌟',
      completed: false,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z'
    }
  },

  // API response fixtures
  apiResponses: {
    success: {
      success: true,
      data: null, // Will be filled by specific tests
      message: 'Operation completed successfully',
      timestamp: '2024-01-01T00:00:00Z'
    },

    error: {
      error: true,
      message: 'Operation failed',
      timestamp: '2024-01-01T00:00:00Z'
    },

    notFound: {
      error: true,
      message: 'Task not found',
      timestamp: '2024-01-01T00:00:00Z'
    },

    validationError: {
      error: true,
      message: 'Validation failed',
      details: ['Title is required'],
      timestamp: '2024-01-01T00:00:00Z'
    }
  },

  // Mock handlers
  mockHandlers: {
    onAddTask: jest.fn(() => ({ success: true })),
    onToggle: jest.fn(),
    onUpdate: jest.fn(() => ({ success: true })),
    onDelete: jest.fn(),
    onFilterChange: jest.fn(),
    onClearCompleted: jest.fn(),
    onClearAll: jest.fn()
  },

  // Factory functions
  createTask: (overrides = {}) => ({
    id: `task-${Date.now()}-${Math.random()}`,
    text: 'Test task',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides
  }),

  createMultipleTasks: (count = 3, overrides = {}) => {
    return Array.from({ length: count }, (_, i) => ({
      id: `task-${i}`,
      text: `Test task ${i + 1}`,
      completed: i % 2 === 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...overrides
    }));
  },

  createApiResponse: (data, success = true) => ({
    success,
    data,
    message: success ? 'Operation completed successfully' : 'Operation failed',
    timestamp: new Date().toISOString()
  })
};