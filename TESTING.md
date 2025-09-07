# Testing Documentation

[![Testing](https://img.shields.io/badge/testing-comprehensive-green)](https://github.com)
[![Coverage](https://img.shields.io/badge/coverage-85%25+-brightgreen)](https://github.com)
[![Jest](https://img.shields.io/badge/jest-ready-blue)](https://jestjs.io)

Comprehensive testing strategy and guidelines for the Mini ToDo application, covering unit tests, integration tests, end-to-end tests, and testing best practices.

## Table of Contents

- [Testing Philosophy](#testing-philosophy)
- [Testing Strategy](#testing-strategy)
- [Test Types](#test-types)
- [Frontend Testing](#frontend-testing)
- [Backend Testing](#backend-testing)
- [Integration Testing](#integration-testing)
- [End-to-End Testing](#end-to-end-testing)
- [Performance Testing](#performance-testing)
- [Security Testing](#security-testing)
- [Accessibility Testing](#accessibility-testing)
- [Testing Tools](#testing-tools)
- [Best Practices](#best-practices)

## Testing Philosophy

### Core Principles

1. **Test-Driven Development (TDD)**: Write tests before implementing features
2. **Comprehensive Coverage**: Aim for 85%+ code coverage with meaningful tests
3. **Fast Feedback**: Quick test execution for rapid development cycles
4. **Reliable Tests**: Consistent, deterministic test results
5. **Maintainable Tests**: Clear, readable, and easy to maintain test code
6. **Real-World Scenarios**: Tests that reflect actual user interactions

### Testing Pyramid

```mermaid
graph TB
    A[E2E Tests<br/>Few, High Value] --> B[Integration Tests<br/>Some, Key Workflows]
    B --> C[Unit Tests<br/>Many, Fast & Isolated]
    
    style A fill:#ff6b6b
    style B fill:#ffd93d
    style C fill:#6bcf7f
```

**Distribution:**
- **70% Unit Tests**: Fast, isolated, comprehensive coverage
- **20% Integration Tests**: Component interactions and API testing
- **10% E2E Tests**: Critical user journeys and workflows

## Testing Strategy

### Test Categories

```mermaid
graph LR
    subgraph "Frontend Testing"
        A[Component Tests]
        B[Hook Tests]
        C[Utility Tests]
        D[Visual Tests]
    end
    
    subgraph "Backend Testing"
        E[Unit Tests]
        F[API Tests]
        G[Service Tests]
        H[Middleware Tests]
    end
    
    subgraph "Cross-Cutting"
        I[Integration Tests]
        J[E2E Tests]
        K[Performance Tests]
        L[Security Tests]
    end
```

### Coverage Goals

| Test Type | Coverage Target | Focus Area |
|-----------|----------------|------------|
| Unit Tests | 90%+ | Business logic, utilities |
| Integration Tests | 80%+ | API endpoints, data flow |
| Component Tests | 85%+ | UI components, user interactions |
| E2E Tests | 70%+ | Critical user journeys |

## Test Types

### 1. Unit Tests
- **Scope**: Individual functions, methods, components
- **Speed**: Very fast (< 1ms each)
- **Isolation**: Completely isolated with mocks
- **Purpose**: Verify individual units work correctly

### 2. Integration Tests
- **Scope**: Multiple components working together
- **Speed**: Fast (< 100ms each)
- **Isolation**: Limited mocking, real integrations
- **Purpose**: Verify component interactions

### 3. End-to-End Tests
- **Scope**: Complete user workflows
- **Speed**: Slow (seconds)
- **Isolation**: No mocking, real environment
- **Purpose**: Verify system works as a whole

### 4. Performance Tests
- **Scope**: System performance and scalability
- **Speed**: Variable
- **Purpose**: Verify performance requirements

### 5. Security Tests
- **Scope**: Security vulnerabilities and attacks
- **Purpose**: Verify security measures work

## Frontend Testing

### Component Testing with React Testing Library

#### Basic Component Test
```javascript
// src/components/__tests__/TaskForm.test.js
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskForm from '../TaskForm';

const defaultProps = {
  onAddTask: jest.fn(),
  disabled: false
};

describe('TaskForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders input field and submit button', () => {
    render(<TaskForm {...defaultProps} />);
    
    expect(screen.getByLabelText('New task description')).toBeInTheDocument();
    expect(screen.getByLabelText('Add new task')).toBeInTheDocument();
  });

  test('calls onAddTask when form is submitted', async () => {
    const user = userEvent.setup();
    const mockOnAddTask = jest.fn().mockReturnValue({ success: true });
    
    render(<TaskForm onAddTask={mockOnAddTask} />);
    
    const input = screen.getByLabelText('New task description');
    const submitButton = screen.getByLabelText('Add new task');
    
    await user.type(input, 'New task');
    await user.click(submitButton);
    
    expect(mockOnAddTask).toHaveBeenCalledWith('New task');
  });

  test('clears input after successful submission', async () => {
    const user = userEvent.setup();
    const mockOnAddTask = jest.fn().mockReturnValue({ success: true });
    
    render(<TaskForm onAddTask={mockOnAddTask} />);
    
    const input = screen.getByLabelText('New task description');
    
    await user.type(input, 'New task');
    await user.keyboard('{Enter}');
    
    expect(input).toHaveValue('');
  });

  test('shows error message on failed submission', async () => {
    const user = userEvent.setup();
    const mockOnAddTask = jest.fn().mockReturnValue({ 
      success: false, 
      message: 'Task cannot be empty' 
    });
    
    render(<TaskForm onAddTask={mockOnAddTask} />);
    
    const input = screen.getByLabelText('New task description');
    await user.type(input, '   ');
    await user.keyboard('{Enter}');
    
    expect(screen.getByText('Task cannot be empty')).toBeInTheDocument();
  });

  test('clears input when Escape is pressed', async () => {
    const user = userEvent.setup();
    
    render(<TaskForm {...defaultProps} />);
    
    const input = screen.getByLabelText('New task description');
    
    await user.type(input, 'Some text');
    await user.keyboard('{Escape}');
    
    expect(input).toHaveValue('');
  });

  test('disables form when disabled prop is true', () => {
    render(<TaskForm {...defaultProps} disabled={true} />);
    
    const input = screen.getByLabelText('New task description');
    const submitButton = screen.getByLabelText('Add new task');
    
    expect(input).toBeDisabled();
    expect(submitButton).toBeDisabled();
  });

  test('shows loading state during submission', async () => {
    const user = userEvent.setup();
    let resolvePromise;
    const mockOnAddTask = jest.fn().mockImplementation(() => {
      return new Promise(resolve => {
        resolvePromise = resolve;
      });
    });
    
    render(<TaskForm onAddTask={mockOnAddTask} />);
    
    const input = screen.getByLabelText('New task description');
    await user.type(input, 'New task');
    await user.keyboard('{Enter}');
    
    expect(screen.getByText('Adding task...')).toBeInTheDocument();
    
    resolvePromise({ success: true });
    
    await waitFor(() => {
      expect(screen.queryByText('Adding task...')).not.toBeInTheDocument();
    });
  });
});
```

#### Advanced Component Testing
```javascript
// src/components/__tests__/TaskItem.test.js
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskItem from '../TaskItem';

const mockTask = {
  id: '1',
  text: 'Test task',
  completed: false,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z'
};

const mockHandlers = {
  onToggle: jest.fn(),
  onUpdate: jest.fn().mockReturnValue({ success: true }),
  onDelete: jest.fn()
};

describe('TaskItem', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    test('renders task information correctly', () => {
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      expect(screen.getByText('Test task')).toBeInTheDocument();
      expect(screen.getByText('1/1/2024')).toBeInTheDocument();
      expect(screen.getByRole('checkbox')).not.toBeChecked();
    });

    test('renders completed task with correct styling', () => {
      const completedTask = { ...mockTask, completed: true };
      
      render(<TaskItem task={completedTask} {...mockHandlers} />);
      
      const taskItem = screen.getByRole('listitem');
      expect(taskItem).toHaveClass('task-item--completed');
      expect(screen.getByRole('checkbox')).toBeChecked();
    });
  });

  describe('Task Completion', () => {
    test('toggles task completion when checkbox is clicked', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      await user.click(screen.getByRole('checkbox'));
      
      expect(mockHandlers.onToggle).toHaveBeenCalledWith('1');
    });

    test('has accessible checkbox label', () => {
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      const checkbox = screen.getByRole('checkbox');
      expect(checkbox).toHaveAccessibleName('Mark task "Test task" as complete');
    });
  });

  describe('Task Editing', () => {
    test('enters edit mode when text is clicked', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      await user.click(screen.getByText('Test task'));
      
      expect(screen.getByDisplayValue('Test task')).toBeInTheDocument();
      expect(screen.queryByText('Test task')).not.toBeInTheDocument();
    });

    test('saves edit when Enter is pressed', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      await user.click(screen.getByText('Test task'));
      
      const input = screen.getByDisplayValue('Test task');
      await user.clear(input);
      await user.type(input, 'Updated task');
      await user.keyboard('{Enter}');
      
      expect(mockHandlers.onUpdate).toHaveBeenCalledWith('1', 'Updated task');
    });

    test('cancels edit when Escape is pressed', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      await user.click(screen.getByText('Test task'));
      
      const input = screen.getByDisplayValue('Test task');
      await user.clear(input);
      await user.type(input, 'Updated task');
      await user.keyboard('{Escape}');
      
      expect(screen.getByText('Test task')).toBeInTheDocument();
      expect(mockHandlers.onUpdate).not.toHaveBeenCalled();
    });

    test('saves edit when input loses focus', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      await user.click(screen.getByText('Test task'));
      
      const input = screen.getByDisplayValue('Test task');
      await user.clear(input);
      await user.type(input, 'Updated task');
      await user.tab(); // Loses focus
      
      expect(mockHandlers.onUpdate).toHaveBeenCalledWith('1', 'Updated task');
    });

    test('shows error message when update fails', async () => {
      const user = userEvent.setup();
      const mockOnUpdate = jest.fn().mockReturnValue({ 
        success: false, 
        message: 'Update failed' 
      });
      
      render(<TaskItem task={mockTask} {...mockHandlers} onUpdate={mockOnUpdate} />);
      
      await user.click(screen.getByText('Test task'));
      await user.keyboard('{Enter}');
      
      expect(screen.getByText('Update failed')).toBeInTheDocument();
    });
  });

  describe('Task Deletion', () => {
    test('deletes task when delete button is clicked and confirmed', async () => {
      const user = userEvent.setup();
      window.confirm = jest.fn(() => true);
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      await user.click(screen.getByLabelText(/delete task/i));
      
      expect(window.confirm).toHaveBeenCalled();
      expect(mockHandlers.onDelete).toHaveBeenCalledWith('1');
    });

    test('does not delete task when deletion is cancelled', async () => {
      const user = userEvent.setup();
      window.confirm = jest.fn(() => false);
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      await user.click(screen.getByLabelText(/delete task/i));
      
      expect(window.confirm).toHaveBeenCalled();
      expect(mockHandlers.onDelete).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    test('has proper ARIA labels', () => {
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      expect(screen.getByLabelText('Edit task: Test task')).toBeInTheDocument();
      expect(screen.getByLabelText('Delete task: Test task')).toBeInTheDocument();
    });

    test('supports keyboard navigation', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      const editButton = screen.getByText('Test task');
      editButton.focus();
      
      await user.keyboard('{Enter}');
      
      expect(screen.getByDisplayValue('Test task')).toBeInTheDocument();
    });
  });

  describe('Disabled State', () => {
    test('disables all interactions when disabled prop is true', () => {
      render(<TaskItem task={mockTask} {...mockHandlers} disabled={true} />);
      
      const checkbox = screen.getByRole('checkbox');
      const editButton = screen.getByLabelText(/edit task/i);
      const deleteButton = screen.getByLabelText(/delete task/i);
      
      expect(checkbox).toBeDisabled();
      expect(editButton).toBeDisabled();
      expect(deleteButton).toBeDisabled();
    });
  });
});
```

### Hook Testing

```javascript
// src/hooks/__tests__/useTasks.test.js
import { renderHook, act } from '@testing-library/react';
import { useTasks } from '../useTasks';
import * as storage from '../../utils/storage';

// Mock the storage module
jest.mock('../../utils/storage');

const mockStorage = storage as jest.Mocked<typeof storage>;

describe('useTasks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockStorage.storage.getTasks.mockReturnValue([]);
    mockStorage.storage.saveTasks.mockReturnValue(true);
  });

  test('initializes with empty tasks', () => {
    const { result } = renderHook(() => useTasks());
    
    expect(result.current.tasks).toEqual([]);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  test('loads tasks from storage on mount', () => {
    const savedTasks = [
      { id: '1', text: 'Test task', completed: false, createdAt: '2024-01-01', updatedAt: '2024-01-01' }
    ];
    
    mockStorage.storage.getTasks.mockReturnValue(savedTasks);
    
    const { result } = renderHook(() => useTasks());
    
    expect(result.current.tasks).toEqual(savedTasks);
    expect(mockStorage.storage.getTasks).toHaveBeenCalled();
  });

  test('handles storage loading errors', () => {
    mockStorage.storage.getTasks.mockImplementation(() => {
      throw new Error('Storage error');
    });
    
    const { result } = renderHook(() => useTasks());
    
    expect(result.current.tasks).toEqual([]);
    expect(result.current.error).toBe('Failed to load tasks');
  });

  test('adds a new task', () => {
    const { result } = renderHook(() => useTasks());
    
    act(() => {
      const response = result.current.addTask('New task');
      expect(response.success).toBe(true);
    });
    
    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0].text).toBe('New task');
    expect(result.current.tasks[0].completed).toBe(false);
    expect(mockStorage.storage.saveTasks).toHaveBeenCalled();
  });

  test('validates task input when adding', () => {
    const { result } = renderHook(() => useTasks());
    
    act(() => {
      const response = result.current.addTask('');
      expect(response.success).toBe(false);
      expect(response.message).toContain('empty');
    });
    
    expect(result.current.tasks).toHaveLength(0);
  });

  test('toggles task completion', () => {
    const initialTasks = [
      { id: '1', text: 'Test task', completed: false, createdAt: '2024-01-01', updatedAt: '2024-01-01' }
    ];
    
    mockStorage.storage.getTasks.mockReturnValue(initialTasks);
    
    const { result } = renderHook(() => useTasks());
    
    act(() => {
      result.current.toggleTask('1');
    });
    
    expect(result.current.tasks[0].completed).toBe(true);
    expect(mockStorage.storage.saveTasks).toHaveBeenCalled();
  });

  test('updates task text', () => {
    const initialTasks = [
      { id: '1', text: 'Test task', completed: false, createdAt: '2024-01-01', updatedAt: '2024-01-01' }
    ];
    
    mockStorage.storage.getTasks.mockReturnValue(initialTasks);
    
    const { result } = renderHook(() => useTasks());
    
    act(() => {
      const response = result.current.updateTaskText('1', 'Updated task');
      expect(response.success).toBe(true);
    });
    
    expect(result.current.tasks[0].text).toBe('Updated task');
  });

  test('deletes a task', () => {
    const initialTasks = [
      { id: '1', text: 'Test task', completed: false, createdAt: '2024-01-01', updatedAt: '2024-01-01' }
    ];
    
    mockStorage.storage.getTasks.mockReturnValue(initialTasks);
    
    const { result } = renderHook(() => useTasks());
    
    act(() => {
      result.current.deleteTask('1');
    });
    
    expect(result.current.tasks).toHaveLength(0);
  });

  test('clears completed tasks', () => {
    const initialTasks = [
      { id: '1', text: 'Completed task', completed: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '2', text: 'Active task', completed: false, createdAt: '2024-01-01', updatedAt: '2024-01-01' }
    ];
    
    mockStorage.storage.getTasks.mockReturnValue(initialTasks);
    
    const { result } = renderHook(() => useTasks());
    
    act(() => {
      result.current.clearCompleted();
    });
    
    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0].text).toBe('Active task');
  });

  test('clears all tasks', () => {
    const initialTasks = [
      { id: '1', text: 'Task 1', completed: false, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '2', text: 'Task 2', completed: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' }
    ];
    
    mockStorage.storage.getTasks.mockReturnValue(initialTasks);
    
    const { result } = renderHook(() => useTasks());
    
    act(() => {
      result.current.clearAll();
    });
    
    expect(result.current.tasks).toHaveLength(0);
  });
});
```

### Utility Function Testing

```javascript
// src/utils/__tests__/taskHelpers.test.js
import { 
  createTask, 
  updateTask, 
  validateTaskText, 
  filterTasks, 
  getTaskCounts,
  FILTER_TYPES 
} from '../taskHelpers';

describe('taskHelpers', () => {
  describe('createTask', () => {
    test('creates task with correct structure', () => {
      const task = createTask('Test task');
      
      expect(task).toHaveProperty('id');
      expect(task).toHaveProperty('text', 'Test task');
      expect(task).toHaveProperty('completed', false);
      expect(task).toHaveProperty('createdAt');
      expect(task).toHaveProperty('updatedAt');
      expect(task.createdAt).toEqual(task.updatedAt);
    });

    test('generates unique IDs for different tasks', () => {
      const task1 = createTask('Task 1');
      const task2 = createTask('Task 2');
      
      expect(task1.id).not.toEqual(task2.id);
    });

    test('trims whitespace from task text', () => {
      const task = createTask('  Trimmed task  ');
      
      expect(task.text).toBe('Trimmed task');
    });
  });

  describe('updateTask', () => {
    const originalTask = {
      id: '1',
      text: 'Original task',
      completed: false,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z'
    };

    test('updates task properties while preserving others', () => {
      const updatedTask = updateTask(originalTask, { text: 'Updated task' });
      
      expect(updatedTask.text).toBe('Updated task');
      expect(updatedTask.id).toBe(originalTask.id);
      expect(updatedTask.createdAt).toBe(originalTask.createdAt);
      expect(updatedTask.updatedAt).not.toBe(originalTask.updatedAt);
    });

    test('updates completion status', () => {
      const updatedTask = updateTask(originalTask, { completed: true });
      
      expect(updatedTask.completed).toBe(true);
      expect(updatedTask.updatedAt).not.toBe(originalTask.updatedAt);
    });

    test('updates multiple properties', () => {
      const updatedTask = updateTask(originalTask, { 
        text: 'New text', 
        completed: true 
      });
      
      expect(updatedTask.text).toBe('New text');
      expect(updatedTask.completed).toBe(true);
    });
  });

  describe('validateTaskText', () => {
    test('validates non-empty text', () => {
      const result = validateTaskText('Valid task');
      
      expect(result.isValid).toBe(true);
      expect(result.message).toBe('');
    });

    test('rejects empty text', () => {
      const result = validateTaskText('');
      
      expect(result.isValid).toBe(false);
      expect(result.message).toContain('empty');
    });

    test('rejects whitespace-only text', () => {
      const result = validateTaskText('   ');
      
      expect(result.isValid).toBe(false);
      expect(result.message).toContain('empty');
    });

    test('rejects text that is too long', () => {
      const longText = 'a'.repeat(501);
      const result = validateTaskText(longText);
      
      expect(result.isValid).toBe(false);
      expect(result.message).toContain('too long');
    });

    test('accepts text at maximum length', () => {
      const maxText = 'a'.repeat(500);
      const result = validateTaskText(maxText);
      
      expect(result.isValid).toBe(true);
    });
  });

  describe('filterTasks', () => {
    const tasks = [
      { id: '1', text: 'Task 1', completed: false, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '2', text: 'Task 2', completed: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '3', text: 'Task 3', completed: false, createdAt: '2024-01-01', updatedAt: '2024-01-01' }
    ];

    test('returns all tasks for ALL filter', () => {
      const filtered = filterTasks(tasks, FILTER_TYPES.ALL);
      
      expect(filtered).toHaveLength(3);
    });

    test('returns only active tasks for ACTIVE filter', () => {
      const filtered = filterTasks(tasks, FILTER_TYPES.ACTIVE);
      
      expect(filtered).toHaveLength(2);
      expect(filtered.every(task => !task.completed)).toBe(true);
    });

    test('returns only completed tasks for COMPLETED filter', () => {
      const filtered = filterTasks(tasks, FILTER_TYPES.COMPLETED);
      
      expect(filtered).toHaveLength(1);
      expect(filtered.every(task => task.completed)).toBe(true);
    });

    test('returns empty array for empty input', () => {
      const filtered = filterTasks([], FILTER_TYPES.ALL);
      
      expect(filtered).toEqual([]);
    });
  });

  describe('getTaskCounts', () => {
    test('calculates counts correctly', () => {
      const tasks = [
        { id: '1', completed: false },
        { id: '2', completed: true },
        { id: '3', completed: false },
        { id: '4', completed: true }
      ];
      
      const counts = getTaskCounts(tasks);
      
      expect(counts.total).toBe(4);
      expect(counts.active).toBe(2);
      expect(counts.completed).toBe(2);
      expect(counts.completionRate).toBe(50);
    });

    test('handles empty array', () => {
      const counts = getTaskCounts([]);
      
      expect(counts.total).toBe(0);
      expect(counts.active).toBe(0);
      expect(counts.completed).toBe(0);
      expect(counts.completionRate).toBe(0);
    });

    test('handles all completed tasks', () => {
      const tasks = [
        { id: '1', completed: true },
        { id: '2', completed: true }
      ];
      
      const counts = getTaskCounts(tasks);
      
      expect(counts.completionRate).toBe(100);
    });

    test('handles all active tasks', () => {
      const tasks = [
        { id: '1', completed: false },
        { id: '2', completed: false }
      ];
      
      const counts = getTaskCounts(tasks);
      
      expect(counts.completionRate).toBe(0);
    });
  });
});
```

## Backend Testing

### API Testing

```javascript
// tests/integration/taskRoutes.test.js
const request = require('supertest');
const app = require('../../server');
const fs = require('fs').promises;
const path = require('path');

const testDataFile = path.join(__dirname, '../fixtures/test-tasks.json');

describe('/api/tasks', () => {
  beforeEach(async () => {
    // Reset test data before each test
    await fs.writeFile(testDataFile, JSON.stringify([], null, 2));
    // Mock the data file path
    process.env.DATA_PATH = testDataFile;
  });

  afterAll(async () => {
    // Clean up test file
    try {
      await fs.unlink(testDataFile);
    } catch (error) {
      // File might not exist
    }
  });

  describe('GET /api/tasks', () => {
    test('returns empty array when no tasks exist', async () => {
      const response = await request(app)
        .get('/api/tasks')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.tasks).toEqual([]);
      expect(response.body.data.stats).toEqual({
        total: 0,
        active: 0,
        completed: 0,
        completionRate: 0
      });
    });

    test('returns tasks with statistics', async () => {
      // Setup test data
      const testTasks = [
        { id: '1', title: 'Task 1', completed: false, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
        { id: '2', title: 'Task 2', completed: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' }
      ];
      
      await fs.writeFile(testDataFile, JSON.stringify(testTasks, null, 2));

      const response = await request(app)
        .get('/api/tasks')
        .expect(200);

      expect(response.body.data.tasks).toHaveLength(2);
      expect(response.body.data.stats).toEqual({
        total: 2,
        active: 1,
        completed: 1,
        completionRate: 50
      });
    });
  });

  describe('GET /api/tasks/:id', () => {
    test('returns specific task', async () => {
      const testTasks = [
        { id: '1', title: 'Task 1', completed: false, createdAt: '2024-01-01', updatedAt: '2024-01-01' }
      ];
      
      await fs.writeFile(testDataFile, JSON.stringify(testTasks, null, 2));

      const response = await request(app)
        .get('/api/tasks/1')
        .expect(200);

      expect(response.body.data.id).toBe('1');
      expect(response.body.data.title).toBe('Task 1');
    });

    test('returns 404 for non-existent task', async () => {
      const response = await request(app)
        .get('/api/tasks/non-existent')
        .expect(404);

      expect(response.body.error).toBe(true);
      expect(response.body.message).toBe('Task not found');
    });

    test('returns 400 for invalid task ID format', async () => {
      const response = await request(app)
        .get('/api/tasks/invalid-id-format')
        .expect(400);

      expect(response.body.error).toBe(true);
    });
  });

  describe('POST /api/tasks', () => {
    test('creates new task with valid data', async () => {
      const taskData = {
        title: 'New task',
        completed: false
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(taskData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('New task');
      expect(response.body.data.completed).toBe(false);
      expect(response.body.data.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    });

    test('creates task with default completed status', async () => {
      const taskData = { title: 'New task' };

      const response = await request(app)
        .post('/api/tasks')
        .send(taskData)
        .expect(201);

      expect(response.body.data.completed).toBe(false);
    });

    test('validates required title field', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({})
        .expect(400);

      expect(response.body.error).toBe(true);
      expect(response.body.message).toContain('title');
    });

    test('validates title length', async () => {
      const longTitle = 'a'.repeat(501);

      const response = await request(app)
        .post('/api/tasks')
        .send({ title: longTitle })
        .expect(400);

      expect(response.body.error).toBe(true);
    });

    test('trims whitespace from title', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({ title: '  Trimmed task  ' })
        .expect(201);

      expect(response.body.data.title).toBe('Trimmed task');
    });

    test('rejects empty title after trimming', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({ title: '   ' })
        .expect(400);

      expect(response.body.error).toBe(true);
    });
  });

  describe('PUT /api/tasks/:id', () => {
    beforeEach(async () => {
      const testTasks = [
        { id: '1', title: 'Task 1', completed: false, createdAt: '2024-01-01', updatedAt: '2024-01-01' }
      ];
      
      await fs.writeFile(testDataFile, JSON.stringify(testTasks, null, 2));
    });

    test('updates task title', async () => {
      const response = await request(app)
        .put('/api/tasks/1')
        .send({ title: 'Updated task' })
        .expect(200);

      expect(response.body.data.title).toBe('Updated task');
      expect(response.body.data.id).toBe('1');
    });

    test('updates task completion status', async () => {
      const response = await request(app)
        .put('/api/tasks/1')
        .send({ completed: true })
        .expect(200);

      expect(response.body.data.completed).toBe(true);
    });

    test('updates multiple fields', async () => {
      const response = await request(app)
        .put('/api/tasks/1')
        .send({ title: 'Updated task', completed: true })
        .expect(200);

      expect(response.body.data.title).toBe('Updated task');
      expect(response.body.data.completed).toBe(true);
    });

    test('returns 404 for non-existent task', async () => {
      const response = await request(app)
        .put('/api/tasks/non-existent')
        .send({ title: 'Updated' })
        .expect(404);

      expect(response.body.error).toBe(true);
    });

    test('validates at least one field is provided', async () => {
      const response = await request(app)
        .put('/api/tasks/1')
        .send({})
        .expect(400);

      expect(response.body.error).toBe(true);
    });

    test('updates updatedAt timestamp', async () => {
      const response = await request(app)
        .put('/api/tasks/1')
        .send({ title: 'Updated task' })
        .expect(200);

      expect(response.body.data.updatedAt).not.toBe('2024-01-01');
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    beforeEach(async () => {
      const testTasks = [
        { id: '1', title: 'Task 1', completed: false, createdAt: '2024-01-01', updatedAt: '2024-01-01' }
      ];
      
      await fs.writeFile(testDataFile, JSON.stringify(testTasks, null, 2));
    });

    test('deletes existing task', async () => {
      const response = await request(app)
        .delete('/api/tasks/1')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe('1');

      // Verify task is actually deleted
      await request(app)
        .get('/api/tasks/1')
        .expect(404);
    });

    test('returns 404 for non-existent task', async () => {
      const response = await request(app)
        .delete('/api/tasks/non-existent')
        .expect(404);

      expect(response.body.error).toBe(true);
    });
  });

  describe('Rate Limiting', () => {
    test('enforces rate limits', async () => {
      const requests = [];

      // Send many requests quickly
      for (let i = 0; i < 110; i++) {
        requests.push(
          request(app)
            .get('/api/tasks')
        );
      }

      const responses = await Promise.all(requests);
      const rateLimitedResponses = responses.filter(r => r.status === 429);

      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    }, 10000);
  });

  describe('Security Headers', () => {
    test('includes security headers in responses', async () => {
      const response = await request(app)
        .get('/api/tasks')
        .expect(200);

      expect(response.headers['x-frame-options']).toBeDefined();
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-xss-protection']).toBeDefined();
    });
  });
});
```

### Service Layer Testing

```javascript
// tests/unit/TaskService.test.js
const TaskService = require('../../services/TaskService');
const fs = require('fs').promises;
const path = require('path');

// Mock file system
jest.mock('fs', () => ({
  promises: {
    readFile: jest.fn(),
    writeFile: jest.fn(),
    access: jest.fn(),
    copyFile: jest.fn(),
    rename: jest.fn(),
    unlink: jest.fn()
  }
}));

const mockFs = fs;

describe('TaskService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllTasks', () => {
    test('returns empty array when file does not exist', async () => {
      mockFs.access.mockRejectedValue(new Error('File not found'));

      const tasks = await TaskService.getAllTasks();

      expect(tasks).toEqual([]);
    });

    test('returns parsed tasks from file', async () => {
      const testTasks = [
        { id: '1', title: 'Task 1', completed: false }
      ];

      mockFs.access.mockResolvedValue();
      mockFs.readFile.mockResolvedValue(JSON.stringify(testTasks));

      const tasks = await TaskService.getAllTasks();

      expect(tasks).toEqual(testTasks);
    });

    test('handles corrupted JSON file', async () => {
      mockFs.access.mockResolvedValue();
      mockFs.readFile.mockResolvedValue('invalid json');

      const tasks = await TaskService.getAllTasks();

      expect(tasks).toEqual([]);
    });
  });

  describe('createTask', () => {
    test('creates task with valid data', async () => {
      mockFs.access.mockRejectedValue(new Error('File not found'));
      mockFs.writeFile.mockResolvedValue();

      const taskData = { title: 'Test task' };
      const task = await TaskService.createTask(taskData);

      expect(task.title).toBe('Test task');
      expect(task.completed).toBe(false);
      expect(task.id).toBeDefined();
      expect(task.createdAt).toBeDefined();
      expect(task.updatedAt).toBeDefined();
    });

    test('validates required title', async () => {
      await expect(TaskService.createTask({}))
        .rejects.toThrow('title is required');
    });

    test('validates title length', async () => {
      const longTitle = 'a'.repeat(501);

      await expect(TaskService.createTask({ title: longTitle }))
        .rejects.toThrow('too long');
    });

    test('trims whitespace from title', async () => {
      mockFs.access.mockRejectedValue(new Error('File not found'));
      mockFs.writeFile.mockResolvedValue();

      const task = await TaskService.createTask({ title: '  Test task  ' });

      expect(task.title).toBe('Test task');
    });
  });

  describe('updateTask', () => {
    beforeEach(() => {
      const existingTasks = [
        { id: '1', title: 'Task 1', completed: false, createdAt: '2024-01-01', updatedAt: '2024-01-01' }
      ];

      mockFs.access.mockResolvedValue();
      mockFs.readFile.mockResolvedValue(JSON.stringify(existingTasks));
      mockFs.writeFile.mockResolvedValue();
    });

    test('updates existing task', async () => {
      const updateData = { title: 'Updated task' };
      const updatedTask = await TaskService.updateTask('1', updateData);

      expect(updatedTask.title).toBe('Updated task');
      expect(updatedTask.id).toBe('1');
      expect(updatedTask.updatedAt).not.toBe('2024-01-01');
    });

    test('returns null for non-existent task', async () => {
      const result = await TaskService.updateTask('non-existent', { title: 'Updated' });

      expect(result).toBeNull();
    });

    test('validates update data', async () => {
      await expect(TaskService.updateTask('1', { title: '' }))
        .rejects.toThrow();
    });
  });

  describe('deleteTask', () => {
    beforeEach(() => {
      const existingTasks = [
        { id: '1', title: 'Task 1', completed: false },
        { id: '2', title: 'Task 2', completed: true }
      ];

      mockFs.access.mockResolvedValue();
      mockFs.readFile.mockResolvedValue(JSON.stringify(existingTasks));
      mockFs.writeFile.mockResolvedValue();
    });

    test('deletes existing task', async () => {
      const deletedTask = await TaskService.deleteTask('1');

      expect(deletedTask.id).toBe('1');
      expect(mockFs.writeFile).toHaveBeenCalled();
    });

    test('returns null for non-existent task', async () => {
      const result = await TaskService.deleteTask('non-existent');

      expect(result).toBeNull();
    });
  });

  describe('getTaskStats', () => {
    test('calculates statistics correctly', async () => {
      const tasks = [
        { id: '1', completed: false },
        { id: '2', completed: true },
        { id: '3', completed: false },
        { id: '4', completed: true }
      ];

      mockFs.access.mockResolvedValue();
      mockFs.readFile.mockResolvedValue(JSON.stringify(tasks));

      const stats = await TaskService.getTaskStats();

      expect(stats).toEqual({
        total: 4,
        active: 2,
        completed: 2,
        completionRate: 50
      });
    });

    test('handles empty task list', async () => {
      mockFs.access.mockRejectedValue(new Error('File not found'));

      const stats = await TaskService.getTaskStats();

      expect(stats).toEqual({
        total: 0,
        active: 0,
        completed: 0,
        completionRate: 0
      });
    });
  });
});
```

## Integration Testing

### Full-Stack Integration Tests

```javascript
// tests/integration/fullStack.test.js
const request = require('supertest');
const app = require('../../server');

describe('Full Stack Integration', () => {
  describe('Task CRUD Workflow', () => {
    test('complete task management workflow', async () => {
      // 1. Create a task
      const createResponse = await request(app)
        .post('/api/tasks')
        .send({ title: 'Integration test task' })
        .expect(201);

      const taskId = createResponse.body.data.id;
      expect(taskId).toBeDefined();

      // 2. Get all tasks and verify the created task is there
      const getAllResponse = await request(app)
        .get('/api/tasks')
        .expect(200);

      expect(getAllResponse.body.data.tasks).toHaveLength(1);
      expect(getAllResponse.body.data.tasks[0].id).toBe(taskId);

      // 3. Get the specific task
      const getOneResponse = await request(app)
        .get(`/api/tasks/${taskId}`)
        .expect(200);

      expect(getOneResponse.body.data.title).toBe('Integration test task');

      // 4. Update the task
      const updateResponse = await request(app)
        .put(`/api/tasks/${taskId}`)
        .send({ title: 'Updated integration task', completed: true })
        .expect(200);

      expect(updateResponse.body.data.title).toBe('Updated integration task');
      expect(updateResponse.body.data.completed).toBe(true);

      // 5. Verify the update
      const getUpdatedResponse = await request(app)
        .get(`/api/tasks/${taskId}`)
        .expect(200);

      expect(getUpdatedResponse.body.data.title).toBe('Updated integration task');
      expect(getUpdatedResponse.body.data.completed).toBe(true);

      // 6. Delete the task
      const deleteResponse = await request(app)
        .delete(`/api/tasks/${taskId}`)
        .expect(200);

      expect(deleteResponse.body.data.id).toBe(taskId);

      // 7. Verify the task is deleted
      await request(app)
        .get(`/api/tasks/${taskId}`)
        .expect(404);

      // 8. Verify task list is empty
      const finalGetAllResponse = await request(app)
        .get('/api/tasks')
        .expect(200);

      expect(finalGetAllResponse.body.data.tasks).toHaveLength(0);
    });

    test('statistics update correctly throughout workflow', async () => {
      // Create multiple tasks
      await request(app)
        .post('/api/tasks')
        .send({ title: 'Task 1' });

      await request(app)
        .post('/api/tasks')
        .send({ title: 'Task 2' });

      await request(app)
        .post('/api/tasks')
        .send({ title: 'Task 3' });

      // Check initial stats
      let statsResponse = await request(app)
        .get('/api/tasks')
        .expect(200);

      expect(statsResponse.body.data.stats).toEqual({
        total: 3,
        active: 3,
        completed: 0,
        completionRate: 0
      });

      // Complete one task
      const tasks = statsResponse.body.data.tasks;
      await request(app)
        .put(`/api/tasks/${tasks[0].id}`)
        .send({ completed: true });

      // Check updated stats
      statsResponse = await request(app)
        .get('/api/tasks')
        .expect(200);

      expect(statsResponse.body.data.stats).toEqual({
        total: 3,
        active: 2,
        completed: 1,
        completionRate: 33.33
      });
    });
  });

  describe('Error Handling Integration', () => {
    test('handles validation errors consistently', async () => {
      // Test empty title
      const emptyResponse = await request(app)
        .post('/api/tasks')
        .send({ title: '' })
        .expect(400);

      expect(emptyResponse.body.error).toBe(true);
      expect(emptyResponse.body.message).toContain('title');

      // Test long title
      const longResponse = await request(app)
        .post('/api/tasks')
        .send({ title: 'a'.repeat(501) })
        .expect(400);

      expect(longResponse.body.error).toBe(true);

      // Test invalid ID format
      const invalidIdResponse = await request(app)
        .get('/api/tasks/invalid-id')
        .expect(400);

      expect(invalidIdResponse.body.error).toBe(true);
    });
  });
});
```

## End-to-End Testing

### Cypress E2E Tests

```javascript
// cypress/e2e/taskManagement.cy.js
describe('Task Management', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    cy.window().then((win) => {
      win.localStorage.clear();
    });
    
    cy.visit('/');
  });

  describe('Adding Tasks', () => {
    it('should add a new task', () => {
      const taskText = 'Learn Cypress testing';

      cy.get('[data-testid="task-input"]')
        .type(taskText);

      cy.get('[data-testid="add-task-button"]')
        .click();

      cy.get('[data-testid="task-list"]')
        .should('contain', taskText);

      cy.get('[data-testid="task-input"]')
        .should('have.value', '');
    });

    it('should add task using Enter key', () => {
      const taskText = 'Task added with Enter';

      cy.get('[data-testid="task-input"]')
        .type(taskText)
        .type('{enter}');

      cy.get('[data-testid="task-list"]')
        .should('contain', taskText);
    });

    it('should not add empty task', () => {
      cy.get('[data-testid="add-task-button"]')
        .should('be.disabled');

      cy.get('[data-testid="task-input"]')
        .type('   ')
        .blur();

      cy.get('[data-testid="add-task-button"]')
        .should('be.disabled');
    });

    it('should show error for invalid task', () => {
      const longTask = 'a'.repeat(501);

      cy.get('[data-testid="task-input"]')
        .type(longTask);

      cy.get('[data-testid="add-task-button"]')
        .click();

      cy.get('[data-testid="error-message"]')
        .should('be.visible')
        .and('contain', 'too long');
    });
  });

  describe('Task Completion', () => {
    beforeEach(() => {
      // Add a test task
      cy.get('[data-testid="task-input"]')
        .type('Test task for completion');
      
      cy.get('[data-testid="add-task-button"]')
        .click();
    });

    it('should toggle task completion', () => {
      cy.get('[data-testid="task-checkbox"]')
        .click();

      cy.get('[data-testid="task-item"]')
        .should('have.class', 'task-item--completed');

      cy.get('[data-testid="task-checkbox"]')
        .should('be.checked');

      // Toggle back
      cy.get('[data-testid="task-checkbox"]')
        .click();

      cy.get('[data-testid="task-item"]')
        .should('not.have.class', 'task-item--completed');

      cy.get('[data-testid="task-checkbox"]')
        .should('not.be.checked');
    });

    it('should update statistics when task is completed', () => {
      cy.get('[data-testid="stats-total"]')
        .should('contain', '1');

      cy.get('[data-testid="stats-active"]')
        .should('contain', '1');

      cy.get('[data-testid="stats-completed"]')
        .should('contain', '0');

      cy.get('[data-testid="task-checkbox"]')
        .click();

      cy.get('[data-testid="stats-active"]')
        .should('contain', '0');

      cy.get('[data-testid="stats-completed"]')
        .should('contain', '1');
    });
  });

  describe('Task Editing', () => {
    beforeEach(() => {
      cy.get('[data-testid="task-input"]')
        .type('Task to edit');
      
      cy.get('[data-testid="add-task-button"]')
        .click();
    });

    it('should edit task text', () => {
      cy.get('[data-testid="task-text"]')
        .click();

      cy.get('[data-testid="task-edit-input"]')
        .should('be.focused')
        .clear()
        .type('Edited task text')
        .type('{enter}');

      cy.get('[data-testid="task-text"]')
        .should('contain', 'Edited task text');
    });

    it('should cancel edit with Escape key', () => {
      cy.get('[data-testid="task-text"]')
        .click();

      cy.get('[data-testid="task-edit-input"]')
        .clear()
        .type('This will be cancelled')
        .type('{esc}');

      cy.get('[data-testid="task-text"]')
        .should('contain', 'Task to edit');
    });

    it('should save edit when input loses focus', () => {
      cy.get('[data-testid="task-text"]')
        .click();

      cy.get('[data-testid="task-edit-input"]')
        .clear()
        .type('Edited by blur')
        .blur();

      cy.get('[data-testid="task-text"]')
        .should('contain', 'Edited by blur');
    });
  });

  describe('Task Deletion', () => {
    beforeEach(() => {
      cy.get('[data-testid="task-input"]')
        .type('Task to delete');
      
      cy.get('[data-testid="add-task-button"]')
        .click();
    });

    it('should delete task when confirmed', () => {
      cy.window().then((win) => {
        cy.stub(win, 'confirm').returns(true);
      });

      cy.get('[data-testid="delete-task-button"]')
        .click();

      cy.get('[data-testid="task-list"]')
        .should('not.contain', 'Task to delete');

      cy.get('[data-testid="empty-message"]')
        .should('be.visible');
    });

    it('should not delete task when cancelled', () => {
      cy.window().then((win) => {
        cy.stub(win, 'confirm').returns(false);
      });

      cy.get('[data-testid="delete-task-button"]')
        .click();

      cy.get('[data-testid="task-list"]')
        .should('contain', 'Task to delete');
    });
  });

  describe('Task Filtering', () => {
    beforeEach(() => {
      // Add multiple tasks with different completion states
      cy.get('[data-testid="task-input"]')
        .type('Active task 1');
      cy.get('[data-testid="add-task-button"]')
        .click();

      cy.get('[data-testid="task-input"]')
        .type('Completed task');
      cy.get('[data-testid="add-task-button"]')
        .click();

      cy.get('[data-testid="task-input"]')
        .type('Active task 2');
      cy.get('[data-testid="add-task-button"]')
        .click();

      // Complete the middle task
      cy.get('[data-testid="task-checkbox"]')
        .eq(1)
        .click();
    });

    it('should filter active tasks', () => {
      cy.get('[data-testid="filter-active"]')
        .click();

      cy.get('[data-testid="task-item"]')
        .should('have.length', 2);

      cy.get('[data-testid="task-list"]')
        .should('contain', 'Active task 1')
        .and('contain', 'Active task 2')
        .and('not.contain', 'Completed task');
    });

    it('should filter completed tasks', () => {
      cy.get('[data-testid="filter-completed"]')
        .click();

      cy.get('[data-testid="task-item"]')
        .should('have.length', 1);

      cy.get('[data-testid="task-list"]')
        .should('contain', 'Completed task')
        .and('not.contain', 'Active task 1')
        .and('not.contain', 'Active task 2');
    });

    it('should show all tasks', () => {
      cy.get('[data-testid="filter-completed"]')
        .click();

      cy.get('[data-testid="filter-all"]')
        .click();

      cy.get('[data-testid="task-item"]')
        .should('have.length', 3);
    });
  });

  describe('Bulk Operations', () => {
    beforeEach(() => {
      // Add and complete multiple tasks
      ['Task 1', 'Task 2', 'Task 3'].forEach(task => {
        cy.get('[data-testid="task-input"]')
          .type(task);
        cy.get('[data-testid="add-task-button"]')
          .click();
      });

      // Complete first two tasks
      cy.get('[data-testid="task-checkbox"]')
        .eq(0)
        .click();
      cy.get('[data-testid="task-checkbox"]')
        .eq(1)
        .click();
    });

    it('should clear completed tasks', () => {
      cy.get('[data-testid="clear-completed-button"]')
        .click();

      cy.get('[data-testid="task-item"]')
        .should('have.length', 1);

      cy.get('[data-testid="task-list"]')
        .should('contain', 'Task 3')
        .and('not.contain', 'Task 1')
        .and('not.contain', 'Task 2');
    });

    it('should clear all tasks', () => {
      cy.window().then((win) => {
        cy.stub(win, 'confirm').returns(true);
      });

      cy.get('[data-testid="clear-all-button"]')
        .click();

      cy.get('[data-testid="empty-message"]')
        .should('be.visible');

      cy.get('[data-testid="task-item"]')
        .should('have.length', 0);
    });
  });

  describe('Persistence', () => {
    it('should persist tasks across page reloads', () => {
      const taskText = 'Persistent task';

      cy.get('[data-testid="task-input"]')
        .type(taskText);
      cy.get('[data-testid="add-task-button"]')
        .click();

      cy.reload();

      cy.get('[data-testid="task-list"]')
        .should('contain', taskText);
    });

    it('should persist task completion state', () => {
      cy.get('[data-testid="task-input"]')
        .type('Task to complete');
      cy.get('[data-testid="add-task-button"]')
        .click();

      cy.get('[data-testid="task-checkbox"]')
        .click();

      cy.reload();

      cy.get('[data-testid="task-checkbox"]')
        .should('be.checked');
      cy.get('[data-testid="task-item"]')
        .should('have.class', 'task-item--completed');
    });

    it('should persist filter selection', () => {
      cy.get('[data-testid="filter-active"]')
        .click();

      cy.reload();

      cy.get('[data-testid="filter-active"]')
        .should('have.class', 'filter-button--active');
    });
  });

  describe('Accessibility', () => {
    it('should be navigable with keyboard', () => {
      cy.get('body').tab();
      cy.focused().should('have.attr', 'data-testid', 'task-input');

      cy.focused().tab();
      cy.focused().should('have.attr', 'data-testid', 'add-task-button');
    });

    it('should announce task additions to screen readers', () => {
      cy.get('[data-testid="task-input"]')
        .type('Announced task');
      cy.get('[data-testid="add-task-button"]')
        .click();

      cy.get('[aria-live="polite"]')
        .should('contain', 'Task added');
    });

    it('should have proper ARIA labels', () => {
      cy.get('[data-testid="task-input"]')
        .should('have.attr', 'aria-label', 'New task description');

      cy.get('[data-testid="add-task-button"]')
        .should('have.attr', 'aria-label', 'Add new task');
    });
  });
});
```

## Performance Testing

### Frontend Performance Tests

```javascript
// tests/performance/frontend.test.js
describe('Frontend Performance', () => {
  test('renders large task list efficiently', () => {
    const largeTasks = Array.from({ length: 1000 }, (_, i) => ({
      id: `task-${i}`,
      text: `Task ${i}`,
      completed: i % 3 === 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));

    const startTime = performance.now();

    const { container } = render(
      <TaskList
        tasks={largeTasks}
        onToggle={jest.fn()}
        onUpdate={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    const endTime = performance.now();
    const renderTime = endTime - startTime;

    // Should render in less than 100ms
    expect(renderTime).toBeLessThan(100);

    // Should render all tasks
    expect(container.querySelectorAll('.task-item')).toHaveLength(1000);
  });

  test('handles frequent state updates efficiently', () => {
    const { result } = renderHook(() => useTasks());

    const startTime = performance.now();

    act(() => {
      // Add many tasks rapidly
      for (let i = 0; i < 100; i++) {
        result.current.addTask(`Task ${i}`);
      }
    });

    const endTime = performance.now();
    const updateTime = endTime - startTime;

    // Should complete in reasonable time
    expect(updateTime).toBeLessThan(50);
    expect(result.current.tasks).toHaveLength(100);
  });
});
```

### Backend Performance Tests

```javascript
// tests/performance/backend.test.js
const request = require('supertest');
const app = require('../../server');

describe('Backend Performance', () => {
  test('handles concurrent requests efficiently', async () => {
    const concurrentRequests = 50;
    const requests = [];

    const startTime = Date.now();

    for (let i = 0; i < concurrentRequests; i++) {
      requests.push(
        request(app)
          .post('/api/tasks')
          .send({ title: `Concurrent task ${i}` })
      );
    }

    const responses = await Promise.all(requests);
    const endTime = Date.now();
    const totalTime = endTime - startTime;

    // All requests should succeed
    responses.forEach(response => {
      expect(response.status).toBe(201);
    });

    // Should complete within reasonable time (2 seconds)
    expect(totalTime).toBeLessThan(2000);

    // Average response time should be reasonable
    const avgResponseTime = totalTime / concurrentRequests;
    expect(avgResponseTime).toBeLessThan(40); // 40ms average
  });

  test('maintains performance with large datasets', async () => {
    // Create many tasks
    const createRequests = [];
    for (let i = 0; i < 1000; i++) {
      createRequests.push(
        request(app)
          .post('/api/tasks')
          .send({ title: `Performance test task ${i}` })
      );
    }

    await Promise.all(createRequests);

    // Test retrieval performance
    const startTime = Date.now();

    const response = await request(app)
      .get('/api/tasks')
      .expect(200);

    const endTime = Date.now();
    const retrievalTime = endTime - startTime;

    expect(response.body.data.tasks).toHaveLength(1000);
    expect(retrievalTime).toBeLessThan(100); // 100ms for 1000 tasks
  });
});
```

## Security Testing

### Frontend Security Tests

```javascript
// tests/security/frontend.test.js
describe('Frontend Security', () => {
  test('prevents XSS attacks in task text', () => {
    const maliciousTask = {
      id: '1',
      text: '<script>alert("xss")</script>Malicious task',
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const { container } = render(
      <TaskItem
        task={maliciousTask}
        onToggle={jest.fn()}
        onUpdate={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    // Script tag should not be present in DOM
    expect(container.innerHTML).not.toContain('<script>');
    
    // Content should be safely escaped
    expect(container.textContent).toContain('Malicious task');
  });

  test('validates input length to prevent DoS', () => {
    const { result } = renderHook(() => useTasks());

    act(() => {
      const longInput = 'a'.repeat(1000);
      const response = result.current.addTask(longInput);
      
      expect(response.success).toBe(false);
      expect(response.message).toContain('too long');
    });

    expect(result.current.tasks).toHaveLength(0);
  });
});
```

## Accessibility Testing

### Automated A11y Tests

```javascript
// tests/accessibility/a11y.test.js
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

describe('Accessibility', () => {
  test('App component has no accessibility violations', async () => {
    const { container } = render(<App />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  test('TaskForm has proper labeling', () => {
    render(<TaskForm onAddTask={jest.fn()} />);

    expect(screen.getByLabelText('New task description')).toBeInTheDocument();
    expect(screen.getByLabelText('Add new task')).toBeInTheDocument();
  });

  test('TaskItem has proper ARIA attributes', () => {
    const task = {
      id: '1',
      text: 'Test task',
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    render(
      <TaskItem
        task={task}
        onToggle={jest.fn()}
        onUpdate={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toHaveAccessibleName(/mark task.*test task.*as complete/i);

    const editButton = screen.getByLabelText(/edit task.*test task/i);
    expect(editButton).toBeInTheDocument();

    const deleteButton = screen.getByLabelText(/delete task.*test task/i);
    expect(deleteButton).toBeInTheDocument();
  });

  test('supports keyboard navigation', async () => {
    const user = userEvent.setup();
    render(<TaskForm onAddTask={jest.fn()} />);

    const input = screen.getByLabelText('New task description');
    const button = screen.getByLabelText('Add new task');

    // Tab to input
    await user.tab();
    expect(input).toHaveFocus();

    // Tab to button
    await user.tab();
    expect(button).toHaveFocus();
  });
});
```

## Testing Tools

### Frontend Testing Stack

**Core Testing:**
- **Jest**: Test runner and assertion library
- **React Testing Library**: Component testing utilities
- **@testing-library/user-event**: User interaction simulation
- **@testing-library/jest-dom**: Custom Jest matchers

**Additional Tools:**
- **jest-axe**: Accessibility testing
- **MSW (Mock Service Worker)**: API mocking
- **Jest Environment JSDOM**: Browser environment simulation

### Backend Testing Stack

**Core Testing:**
- **Jest**: Test runner and assertion library
- **Supertest**: HTTP integration testing
- **Node.js Test Runner**: Native Node.js testing (alternative)

**Additional Tools:**
- **Nock**: HTTP request mocking
- **Sinon**: Spying, stubbing, and mocking
- **Artillery**: Load testing
- **Snyk**: Security vulnerability scanning

### E2E Testing Stack

**Primary Tool:**
- **Cypress**: Full-featured E2E testing framework

**Alternatives:**
- **Playwright**: Cross-browser testing
- **Puppeteer**: Chrome-specific testing

### Configuration Files

#### Jest Configuration
```javascript
// jest.config.js
module.exports = {
  // Test environment
  testEnvironment: 'jsdom',
  
  // Setup files
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  
  // Module mapping for CSS/assets
  moduleNameMapping: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '\\.(jpg|jpeg|png|gif|eot|otf|webp|svg|ttf|woff|woff2)$': '<rootDir>/__mocks__/fileMock.js'
  },
  
  // Coverage configuration
  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    '!src/index.js',
    '!src/reportWebVitals.js',
    '!**/node_modules/**'
  ],
  
  // Coverage thresholds
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  
  // Test paths
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.{js,jsx}',
    '<rootDir>/src/**/*.{test,spec}.{js,jsx}'
  ]
};
```

#### Cypress Configuration
```javascript
// cypress.config.js
const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3001',
    viewportWidth: 1280,
    viewportHeight: 720,
    video: false,
    screenshotOnRunFailure: true,
    
    setupNodeEvents(on, config) {
      // Implement node event listeners here
    },
  },
  
  component: {
    devServer: {
      framework: 'create-react-app',
      bundler: 'webpack',
    },
  },
});
```

## Best Practices

### Testing Best Practices

#### 1. Test Structure (AAA Pattern)
```javascript
test('should add a new task', () => {
  // Arrange
  const mockOnAddTask = jest.fn().mockReturnValue({ success: true });
  render(<TaskForm onAddTask={mockOnAddTask} />);
  
  // Act
  const input = screen.getByLabelText('New task description');
  userEvent.type(input, 'New task');
  userEvent.click(screen.getByLabelText('Add new task'));
  
  // Assert
  expect(mockOnAddTask).toHaveBeenCalledWith('New task');
});
```

#### 2. Descriptive Test Names
```javascript
// Good
test('should disable submit button when input is empty')
test('should show error message when task creation fails')
test('should persist tasks to localStorage after successful addition')

// Avoid
test('button disabled')
test('error handling')
test('persistence')
```

#### 3. Test Data Builders
```javascript
// Test data builder
const createTask = (overrides = {}) => ({
  id: '1',
  text: 'Default task',
  completed: false,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  ...overrides
});

// Usage
const completedTask = createTask({ completed: true });
const longTask = createTask({ text: 'a'.repeat(100) });
```

#### 4. Mocking Guidelines
```javascript
// Mock external dependencies, not internal logic
jest.mock('../utils/storage');

// Use factory functions for dynamic mocks
const createMockStorage = (initialTasks = []) => ({
  getTasks: jest.fn().mockReturnValue(initialTasks),
  saveTasks: jest.fn().mockReturnValue(true),
  clearTasks: jest.fn().mockReturnValue(true)
});
```

#### 5. Error Testing
```javascript
test('handles network errors gracefully', async () => {
  // Simulate network error
  fetch.mockRejectedValueOnce(new Error('Network error'));
  
  const { result } = renderHook(() => useTasks());
  
  await act(async () => {
    const response = await result.current.addTask('Test task');
    expect(response.success).toBe(false);
    expect(response.message).toContain('Network error');
  });
});
```

### Performance Testing Guidelines

#### 1. Benchmark Critical Paths
```javascript
test('task list renders within performance budget', () => {
  const tasks = generateLargeTasks(1000);
  
  const startTime = performance.now();
  render(<TaskList tasks={tasks} {...mockHandlers} />);
  const renderTime = performance.now() - startTime;
  
  expect(renderTime).toBeLessThan(100); // 100ms budget
});
```

#### 2. Memory Leak Detection
```javascript
test('does not create memory leaks', () => {
  const initialMemory = process.memoryUsage().heapUsed;
  
  // Perform operations that might leak
  for (let i = 0; i < 1000; i++) {
    const { unmount } = render(<TaskItem task={createTask()} {...mockHandlers} />);
    unmount();
  }
  
  global.gc(); // Force garbage collection
  const finalMemory = process.memoryUsage().heapUsed;
  const memoryIncrease = finalMemory - initialMemory;
  
  // Memory increase should be minimal
  expect(memoryIncrease).toBeLessThan(1024 * 1024); // 1MB
});
```

### Continuous Integration

#### GitHub Actions Workflow
```yaml
# .github/workflows/test.yml
name: Test Suite

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run linting
      run: npm run lint
    
    - name: Run unit tests
      run: npm test -- --coverage --watchAll=false
    
    - name: Run E2E tests
      run: npm run test:e2e
    
    - name: Upload coverage reports
      uses: codecov/codecov-action@v3
      with:
        file: ./coverage/lcov.info
```

---

## Summary

This comprehensive testing documentation provides:

- **Complete Testing Strategy**: Unit, integration, E2E, performance, security, and accessibility testing
- **Practical Examples**: Real-world test implementations for all components
- **Tool Configuration**: Setup and configuration for testing tools
- **Best Practices**: Guidelines for writing maintainable and effective tests
- **CI/CD Integration**: Automated testing in continuous integration pipelines

The testing approach ensures:
- **Quality Assurance**: Comprehensive coverage of functionality
- **Regression Prevention**: Catch bugs before they reach production
- **Documentation**: Tests serve as living documentation
- **Confidence**: Deploy with confidence knowing tests pass
- **Maintainability**: Clear, readable tests that are easy to maintain

**Testing Documentation Version**: 1.0.0  
**Last Updated**: January 2024  
**Status**: Complete and Production Ready