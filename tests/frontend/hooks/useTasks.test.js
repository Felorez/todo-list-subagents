// useTasks hook tests
import { renderHook, act } from '@testing-library/react';
import { useTasks } from '../../../src/hooks/useTasks';
import { frontendUtils } from '../../setup/frontendSetup';

// Mock the storage and taskHelpers modules
jest.mock('../../../src/utils/storage', () => ({
  storage: {
    getTasks: jest.fn(() => []),
    saveTasks: jest.fn(() => true)
  }
}));

jest.mock('../../../src/utils/taskHelpers', () => ({
  createTask: jest.fn((text) => ({
    id: `mock-id-${Date.now()}`,
    text: text.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  })),
  updateTask: jest.fn((task, updates) => ({
    ...task,
    ...updates,
    updatedAt: new Date().toISOString()
  })),
  validateTaskText: jest.fn((text) => {
    const trimmed = text.trim();
    if (!trimmed) return { isValid: false, message: 'Task cannot be empty' };
    if (trimmed.length > 500) return { isValid: false, message: 'Task cannot exceed 500 characters' };
    return { isValid: true, message: '' };
  })
}));

// Import mocked modules
import { storage } from '../../../src/utils/storage';
import { createTask, updateTask, validateTaskText } from '../../../src/utils/taskHelpers';

describe('useTasks Hook', () => {
  const mockTasks = [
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
    }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    frontendUtils.resetLocalStorage();
    storage.getTasks.mockReturnValue([]);
    storage.saveTasks.mockReturnValue(true);
    
    // Reset console methods
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    console.error.mockRestore();
  });

  describe('Initialization', () => {
    test('initializes with empty tasks by default', () => {
      const { result } = renderHook(() => useTasks());
      
      expect(result.current.tasks).toEqual([]);
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBeNull();
    });

    test('loads tasks from storage on mount', async () => {
      storage.getTasks.mockReturnValue(mockTasks);
      
      const { result } = renderHook(() => useTasks());
      
      // Wait for useEffect to complete
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      
      expect(result.current.tasks).toEqual(mockTasks);
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBeNull();
      expect(storage.getTasks).toHaveBeenCalled();
    });

    test('handles storage loading errors gracefully', async () => {
      storage.getTasks.mockImplementation(() => {
        throw new Error('Storage error');
      });
      
      const { result } = renderHook(() => useTasks());
      
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      
      expect(result.current.tasks).toEqual([]);
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe('Failed to load tasks');
      expect(console.error).toHaveBeenCalledWith('Error loading tasks:', expect.any(Error));
    });

    test('starts with loading state initially', () => {
      const { result } = renderHook(() => useTasks());
      
      // Should start with loading true before useEffect completes
      expect(result.current.loading).toBe(true);
    });
  });

  describe('Adding Tasks', () => {
    test('adds a new task successfully', () => {
      const { result } = renderHook(() => useTasks());
      
      const newTask = {
        id: 'new-task',
        text: 'New task',
        completed: false,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      };
      
      createTask.mockReturnValue(newTask);
      validateTaskText.mockReturnValue({ isValid: true, message: '' });
      
      let result_response;
      act(() => {
        result_response = result.current.addTask('New task');
      });
      
      expect(result_response).toEqual({ success: true, message: 'Task added successfully' });
      expect(result.current.tasks).toContainEqual(newTask);
      expect(result.current.error).toBeNull();
      expect(validateTaskText).toHaveBeenCalledWith('New task');
      expect(createTask).toHaveBeenCalledWith('New task');
      expect(storage.saveTasks).toHaveBeenCalledWith([newTask]);
    });

    test('validates task text before adding', () => {
      const { result } = renderHook(() => useTasks());
      
      validateTaskText.mockReturnValue({ isValid: false, message: 'Task cannot be empty' });
      
      let result_response;
      act(() => {
        result_response = result.current.addTask('');
      });
      
      expect(result_response).toEqual({ success: false, message: 'Task cannot be empty' });
      expect(result.current.tasks).toEqual([]);
      expect(createTask).not.toHaveBeenCalled();
      expect(storage.saveTasks).not.toHaveBeenCalled();
    });

    test('handles add task errors gracefully', () => {
      const { result } = renderHook(() => useTasks());
      
      validateTaskText.mockReturnValue({ isValid: true, message: '' });
      createTask.mockImplementation(() => {
        throw new Error('Create task error');
      });
      
      let result_response;
      act(() => {
        result_response = result.current.addTask('New task');
      });
      
      expect(result_response).toEqual({ success: false, message: 'Failed to add task' });
      expect(result.current.error).toBe('Failed to add task');
    });

    test('adds task to existing tasks list', () => {
      storage.getTasks.mockReturnValue(mockTasks);
      
      const { result } = renderHook(() => useTasks());
      
      const newTask = {
        id: 'new-task',
        text: 'New task',
        completed: false,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      };
      
      createTask.mockReturnValue(newTask);
      validateTaskText.mockReturnValue({ isValid: true, message: '' });
      
      act(() => {
        result.current.addTask('New task');
      });
      
      expect(result.current.tasks).toHaveLength(3);
      expect(result.current.tasks).toContain(newTask);
    });
  });

  describe('Toggling Tasks', () => {
    test('toggles task completion status', () => {
      storage.getTasks.mockReturnValue(mockTasks);
      
      const { result } = renderHook(() => useTasks());
      
      const updatedTask = { ...mockTasks[0], completed: true };
      updateTask.mockReturnValue(updatedTask);
      
      act(() => {
        result.current.toggleTask('task-1');
      });
      
      expect(updateTask).toHaveBeenCalledWith(mockTasks[0], { completed: true });
      expect(result.current.tasks.find(t => t.id === 'task-1').completed).toBe(true);
      expect(storage.saveTasks).toHaveBeenCalled();
    });

    test('does not affect other tasks when toggling', () => {
      storage.getTasks.mockReturnValue(mockTasks);
      
      const { result } = renderHook(() => useTasks());
      
      const updatedTask = { ...mockTasks[0], completed: true };
      updateTask.mockReturnValue(updatedTask);
      
      act(() => {
        result.current.toggleTask('task-1');
      });
      
      const otherTask = result.current.tasks.find(t => t.id === 'task-2');
      expect(otherTask).toEqual(mockTasks[1]);
    });

    test('handles non-existent task ID gracefully', () => {
      storage.getTasks.mockReturnValue(mockTasks);
      
      const { result } = renderHook(() => useTasks());
      
      act(() => {
        result.current.toggleTask('non-existent');
      });
      
      expect(result.current.tasks).toEqual(mockTasks);
      expect(updateTask).not.toHaveBeenCalled();
    });
  });

  describe('Updating Task Text', () => {
    test('updates task text successfully', () => {
      storage.getTasks.mockReturnValue(mockTasks);
      
      const { result } = renderHook(() => useTasks());
      
      const updatedTask = { ...mockTasks[0], text: 'Updated task' };
      updateTask.mockReturnValue(updatedTask);
      validateTaskText.mockReturnValue({ isValid: true, message: '' });
      
      let result_response;
      act(() => {
        result_response = result.current.updateTaskText('task-1', 'Updated task');
      });
      
      expect(result_response).toEqual({ success: true, message: 'Task updated successfully' });
      expect(updateTask).toHaveBeenCalledWith(mockTasks[0], { text: 'Updated task' });
      expect(result.current.tasks.find(t => t.id === 'task-1').text).toBe('Updated task');
      expect(result.current.error).toBeNull();
    });

    test('validates task text before updating', () => {
      storage.getTasks.mockReturnValue(mockTasks);
      
      const { result } = renderHook(() => useTasks());
      
      validateTaskText.mockReturnValue({ isValid: false, message: 'Task cannot be empty' });
      
      let result_response;
      act(() => {
        result_response = result.current.updateTaskText('task-1', '');
      });
      
      expect(result_response).toEqual({ success: false, message: 'Task cannot be empty' });
      expect(result.current.tasks.find(t => t.id === 'task-1')).toEqual(mockTasks[0]);
      expect(updateTask).not.toHaveBeenCalled();
    });

    test('trims whitespace from task text', () => {
      storage.getTasks.mockReturnValue(mockTasks);
      
      const { result } = renderHook(() => useTasks());
      
      const updatedTask = { ...mockTasks[0], text: 'Trimmed task' };
      updateTask.mockReturnValue(updatedTask);
      validateTaskText.mockReturnValue({ isValid: true, message: '' });
      
      act(() => {
        result.current.updateTaskText('task-1', '  Trimmed task  ');
      });
      
      expect(updateTask).toHaveBeenCalledWith(mockTasks[0], { text: 'Trimmed task' });
    });

    test('handles update errors gracefully', () => {
      storage.getTasks.mockReturnValue(mockTasks);
      
      const { result } = renderHook(() => useTasks());
      
      validateTaskText.mockReturnValue({ isValid: true, message: '' });
      updateTask.mockImplementation(() => {
        throw new Error('Update error');
      });
      
      let result_response;
      act(() => {
        result_response = result.current.updateTaskText('task-1', 'Updated task');
      });
      
      expect(result_response).toEqual({ success: false, message: 'Failed to update task' });
      expect(result.current.error).toBe('Failed to update task');
    });

    test('handles non-existent task ID gracefully', () => {
      storage.getTasks.mockReturnValue(mockTasks);
      
      const { result } = renderHook(() => useTasks());
      
      validateTaskText.mockReturnValue({ isValid: true, message: '' });
      
      let result_response;
      act(() => {
        result_response = result.current.updateTaskText('non-existent', 'Updated task');
      });
      
      expect(result_response).toEqual({ success: true, message: 'Task updated successfully' });
      expect(result.current.tasks).toEqual(mockTasks);
    });
  });

  describe('Deleting Tasks', () => {
    test('deletes a task successfully', () => {
      storage.getTasks.mockReturnValue(mockTasks);
      
      const { result } = renderHook(() => useTasks());
      
      act(() => {
        result.current.deleteTask('task-1');
      });
      
      expect(result.current.tasks).toHaveLength(1);
      expect(result.current.tasks.find(t => t.id === 'task-1')).toBeUndefined();
      expect(result.current.tasks[0]).toEqual(mockTasks[1]);
      expect(storage.saveTasks).toHaveBeenCalledWith([mockTasks[1]]);
    });

    test('handles non-existent task ID gracefully', () => {
      storage.getTasks.mockReturnValue(mockTasks);
      
      const { result } = renderHook(() => useTasks());
      
      act(() => {
        result.current.deleteTask('non-existent');
      });
      
      expect(result.current.tasks).toEqual(mockTasks);
    });

    test('deletes from empty list gracefully', () => {
      const { result } = renderHook(() => useTasks());
      
      act(() => {
        result.current.deleteTask('any-id');
      });
      
      expect(result.current.tasks).toEqual([]);
    });
  });

  describe('Clearing Tasks', () => {
    test('clears completed tasks only', () => {
      storage.getTasks.mockReturnValue(mockTasks);
      
      const { result } = renderHook(() => useTasks());
      
      act(() => {
        result.current.clearCompleted();
      });
      
      expect(result.current.tasks).toHaveLength(1);
      expect(result.current.tasks[0]).toEqual(mockTasks[0]); // Only incomplete task remains
      expect(storage.saveTasks).toHaveBeenCalledWith([mockTasks[0]]);
    });

    test('clears all tasks', () => {
      storage.getTasks.mockReturnValue(mockTasks);
      
      const { result } = renderHook(() => useTasks());
      
      act(() => {
        result.current.clearAll();
      });
      
      expect(result.current.tasks).toEqual([]);
      expect(storage.saveTasks).toHaveBeenCalledWith([]);
    });

    test('clears completed tasks when none are completed', () => {
      const incompleteTasks = mockTasks.map(task => ({ ...task, completed: false }));
      storage.getTasks.mockReturnValue(incompleteTasks);
      
      const { result } = renderHook(() => useTasks());
      
      act(() => {
        result.current.clearCompleted();
      });
      
      expect(result.current.tasks).toEqual(incompleteTasks);
    });

    test('clears all tasks when list is empty', () => {
      const { result } = renderHook(() => useTasks());
      
      act(() => {
        result.current.clearAll();
      });
      
      expect(result.current.tasks).toEqual([]);
      expect(storage.saveTasks).toHaveBeenCalledWith([]);
    });
  });

  describe('Storage Integration', () => {
    test('saves tasks after each mutation', () => {
      const { result } = renderHook(() => useTasks());
      
      const newTask = {
        id: 'new-task',
        text: 'New task',
        completed: false,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      };
      
      createTask.mockReturnValue(newTask);
      validateTaskText.mockReturnValue({ isValid: true, message: '' });
      
      act(() => {
        result.current.addTask('New task');
      });
      
      expect(storage.saveTasks).toHaveBeenCalledWith([newTask]);
    });

    test('handles storage save failures gracefully', () => {
      storage.saveTasks.mockReturnValue(false);
      
      const { result } = renderHook(() => useTasks());
      
      const newTask = {
        id: 'new-task',
        text: 'New task',
        completed: false,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      };
      
      createTask.mockReturnValue(newTask);
      validateTaskText.mockReturnValue({ isValid: true, message: '' });
      
      act(() => {
        result.current.addTask('New task');
      });
      
      // Task should still be added to state
      expect(result.current.tasks).toContainEqual(newTask);
      // But error should be set
      expect(result.current.error).toBe('Failed to save tasks');
    });

    test('does not save during loading', () => {
      const { result } = renderHook(() => useTasks());
      
      // During initial loading, saveTasks should not be called
      expect(storage.saveTasks).not.toHaveBeenCalled();
    });
  });

  describe('Error Handling', () => {
    test('clears error when successful operation occurs', () => {
      storage.getTasks.mockImplementation(() => {
        throw new Error('Storage error');
      });
      
      const { result } = renderHook(() => useTasks());
      
      // Should have error from failed load
      expect(result.current.error).toBe('Failed to load tasks');
      
      // Successful add should clear the error
      const newTask = {
        id: 'new-task',
        text: 'New task',
        completed: false,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      };
      
      createTask.mockReturnValue(newTask);
      validateTaskText.mockReturnValue({ isValid: true, message: '' });
      
      act(() => {
        result.current.addTask('New task');
      });
      
      expect(result.current.error).toBeNull();
    });

    test('preserves tasks state when storage operations fail', () => {
      storage.getTasks.mockReturnValue(mockTasks);
      storage.saveTasks.mockReturnValue(false);
      
      const { result } = renderHook(() => useTasks());
      
      const newTask = {
        id: 'new-task',
        text: 'New task',
        completed: false,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      };
      
      createTask.mockReturnValue(newTask);
      validateTaskText.mockReturnValue({ isValid: true, message: '' });
      
      act(() => {
        result.current.addTask('New task');
      });
      
      // Task should still be in state even if save failed
      expect(result.current.tasks).toHaveLength(3);
      expect(result.current.tasks).toContainEqual(newTask);
    });
  });

  describe('Edge Cases', () => {
    test('handles undefined tasks from storage', () => {
      storage.getTasks.mockReturnValue(undefined);
      
      const { result } = renderHook(() => useTasks());
      
      expect(result.current.tasks).toEqual([]);
    });

    test('handles null tasks from storage', () => {
      storage.getTasks.mockReturnValue(null);
      
      const { result } = renderHook(() => useTasks());
      
      expect(result.current.tasks).toEqual([]);
    });

    test('handles very long task text validation', () => {
      const { result } = renderHook(() => useTasks());
      
      const longText = 'a'.repeat(501);
      validateTaskText.mockReturnValue({ isValid: false, message: 'Task cannot exceed 500 characters' });
      
      let result_response;
      act(() => {
        result_response = result.current.addTask(longText);
      });
      
      expect(result_response).toEqual({ success: false, message: 'Task cannot exceed 500 characters' });
      expect(result.current.tasks).toEqual([]);
    });

    test('handles rapid consecutive operations', () => {
      const { result } = renderHook(() => useTasks());
      
      validateTaskText.mockReturnValue({ isValid: true, message: '' });
      createTask.mockImplementation((text) => ({
        id: `task-${text}`,
        text,
        completed: false,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }));
      
      act(() => {
        result.current.addTask('Task 1');
        result.current.addTask('Task 2');
        result.current.addTask('Task 3');
      });
      
      expect(result.current.tasks).toHaveLength(3);
      expect(result.current.tasks.map(t => t.text)).toEqual(['Task 1', 'Task 2', 'Task 3']);
    });
  });

  describe('Hook Stability', () => {
    test('function references remain stable across re-renders', () => {
      const { result, rerender } = renderHook(() => useTasks());
      
      const initialFunctions = {
        addTask: result.current.addTask,
        toggleTask: result.current.toggleTask,
        updateTaskText: result.current.updateTaskText,
        deleteTask: result.current.deleteTask,
        clearCompleted: result.current.clearCompleted,
        clearAll: result.current.clearAll
      };
      
      rerender();
      
      expect(result.current.addTask).toBe(initialFunctions.addTask);
      expect(result.current.toggleTask).toBe(initialFunctions.toggleTask);
      expect(result.current.updateTaskText).toBe(initialFunctions.updateTaskText);
      expect(result.current.deleteTask).toBe(initialFunctions.deleteTask);
      expect(result.current.clearCompleted).toBe(initialFunctions.clearCompleted);
      expect(result.current.clearAll).toBe(initialFunctions.clearAll);
    });
  });
});