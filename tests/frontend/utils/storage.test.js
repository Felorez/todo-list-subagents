// Storage utility tests
import { storage } from '../../../src/utils/storage';
import { frontendUtils } from '../../setup/frontendSetup';

describe('Storage Utility', () => {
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
    frontendUtils.resetLocalStorage();
    jest.clearAllMocks();
    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    console.warn.mockRestore();
  });

  describe('getTasks', () => {
    test('returns empty array when no tasks in localStorage', () => {
      const tasks = storage.getTasks();
      
      expect(tasks).toEqual([]);
    });

    test('returns tasks from localStorage when available', () => {
      localStorage.setItem('mini-todo-tasks', JSON.stringify(mockTasks));
      
      const tasks = storage.getTasks();
      
      expect(tasks).toEqual(mockTasks);
    });

    test('returns empty array when localStorage contains invalid JSON', () => {
      localStorage.setItem('mini-todo-tasks', 'invalid-json');
      
      const tasks = storage.getTasks();
      
      expect(tasks).toEqual([]);
      expect(console.warn).toHaveBeenCalledWith(
        'Failed to load tasks from localStorage:',
        expect.any(Error)
      );
    });

    test('handles localStorage access errors gracefully', () => {
      const originalGetItem = localStorage.getItem;
      localStorage.getItem = jest.fn(() => {
        throw new Error('localStorage access denied');
      });
      
      const tasks = storage.getTasks();
      
      expect(tasks).toEqual([]);
      expect(console.warn).toHaveBeenCalledWith(
        'Failed to load tasks from localStorage:',
        expect.any(Error)
      );
      
      localStorage.getItem = originalGetItem;
    });

    test('handles null value from localStorage', () => {
      localStorage.setItem('mini-todo-tasks', null);
      
      const tasks = storage.getTasks();
      
      expect(tasks).toEqual([]);
    });

    test('handles empty string from localStorage', () => {
      localStorage.setItem('mini-todo-tasks', '');
      
      const tasks = storage.getTasks();
      
      expect(tasks).toEqual([]);
    });

    test('preserves complex task objects', () => {
      const complexTasks = [
        {
          id: 'complex-task',
          text: 'Complex task with special chars: !@#$%^&*()',
          completed: false,
          createdAt: '2024-01-01T00:00:00.123Z',
          updatedAt: '2024-01-01T00:00:00.123Z',
          metadata: {
            priority: 'high',
            tags: ['work', 'urgent'],
            nested: {
              deep: {
                value: 42
              }
            }
          }
        }
      ];
      
      localStorage.setItem('mini-todo-tasks', JSON.stringify(complexTasks));
      
      const tasks = storage.getTasks();
      
      expect(tasks).toEqual(complexTasks);
    });
  });

  describe('saveTasks', () => {
    test('saves tasks to localStorage successfully', () => {
      const result = storage.saveTasks(mockTasks);
      
      expect(result).toBe(true);
      expect(localStorage.getItem('mini-todo-tasks')).toBe(JSON.stringify(mockTasks));
    });

    test('saves empty array successfully', () => {
      const result = storage.saveTasks([]);
      
      expect(result).toBe(true);
      expect(localStorage.getItem('mini-todo-tasks')).toBe('[]');
    });

    test('handles localStorage write errors gracefully', () => {
      const originalSetItem = localStorage.setItem;
      localStorage.setItem = jest.fn(() => {
        throw new Error('localStorage write failed');
      });
      
      const result = storage.saveTasks(mockTasks);
      
      expect(result).toBe(false);
      expect(console.warn).toHaveBeenCalledWith(
        'Failed to save tasks to localStorage:',
        expect.any(Error)
      );
      
      localStorage.setItem = originalSetItem;
    });

    test('overwrites existing tasks', () => {
      // Save initial tasks
      storage.saveTasks(mockTasks);
      expect(JSON.parse(localStorage.getItem('mini-todo-tasks'))).toHaveLength(2);
      
      // Save different tasks
      const newTasks = [{ id: 'new-task', text: 'New task', completed: false }];
      storage.saveTasks(newTasks);
      
      expect(JSON.parse(localStorage.getItem('mini-todo-tasks'))).toEqual(newTasks);
    });

    test('handles circular reference objects gracefully', () => {
      const circularTask = { id: 'circular', text: 'Circular task' };
      circularTask.self = circularTask;
      
      const result = storage.saveTasks([circularTask]);
      
      expect(result).toBe(false);
      expect(console.warn).toHaveBeenCalled();
    });

    test('saves large task arrays', () => {
      const largeTasks = Array.from({ length: 1000 }, (_, i) => ({
        id: `task-${i}`,
        text: `Task ${i}`,
        completed: i % 2 === 0,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }));
      
      const result = storage.saveTasks(largeTasks);
      
      expect(result).toBe(true);
      expect(JSON.parse(localStorage.getItem('mini-todo-tasks'))).toHaveLength(1000);
    });

    test('handles undefined tasks parameter', () => {
      const result = storage.saveTasks(undefined);
      
      expect(result).toBe(true);
      expect(localStorage.getItem('mini-todo-tasks')).toBe('null');
    });

    test('handles null tasks parameter', () => {
      const result = storage.saveTasks(null);
      
      expect(result).toBe(true);
      expect(localStorage.getItem('mini-todo-tasks')).toBe('null');
    });
  });

  describe('clearTasks', () => {
    test('clears tasks from localStorage successfully', () => {
      // First save some tasks
      localStorage.setItem('mini-todo-tasks', JSON.stringify(mockTasks));
      expect(localStorage.getItem('mini-todo-tasks')).not.toBeNull();
      
      const result = storage.clearTasks();
      
      expect(result).toBe(true);
      expect(localStorage.getItem('mini-todo-tasks')).toBeNull();
    });

    test('succeeds even when no tasks exist', () => {
      expect(localStorage.getItem('mini-todo-tasks')).toBeNull();
      
      const result = storage.clearTasks();
      
      expect(result).toBe(true);
    });

    test('handles localStorage removal errors gracefully', () => {
      const originalRemoveItem = localStorage.removeItem;
      localStorage.removeItem = jest.fn(() => {
        throw new Error('localStorage removal failed');
      });
      
      const result = storage.clearTasks();
      
      expect(result).toBe(false);
      expect(console.warn).toHaveBeenCalledWith(
        'Failed to clear tasks from localStorage:',
        expect.any(Error)
      );
      
      localStorage.removeItem = originalRemoveItem;
    });
  });

  describe('isAvailable', () => {
    test('returns true when localStorage is available', () => {
      const result = storage.isAvailable();
      
      expect(result).toBe(true);
    });

    test('returns false when localStorage is not available', () => {
      const originalSetItem = localStorage.setItem;
      const originalRemoveItem = localStorage.removeItem;
      
      localStorage.setItem = jest.fn(() => {
        throw new Error('localStorage not available');
      });
      localStorage.removeItem = jest.fn();
      
      const result = storage.isAvailable();
      
      expect(result).toBe(false);
      
      localStorage.setItem = originalSetItem;
      localStorage.removeItem = originalRemoveItem;
    });

    test('cleans up test data after availability check', () => {
      const setItemSpy = jest.spyOn(localStorage, 'setItem');
      const removeItemSpy = jest.spyOn(localStorage, 'removeItem');
      
      storage.isAvailable();
      
      expect(setItemSpy).toHaveBeenCalledWith('__localStorage_test__', '__localStorage_test__');
      expect(removeItemSpy).toHaveBeenCalledWith('__localStorage_test__');
      
      setItemSpy.mockRestore();
      removeItemSpy.mockRestore();
    });

    test('returns false when removeItem fails', () => {
      const originalRemoveItem = localStorage.removeItem;
      
      localStorage.removeItem = jest.fn(() => {
        throw new Error('removeItem failed');
      });
      
      const result = storage.isAvailable();
      
      expect(result).toBe(false);
      
      localStorage.removeItem = originalRemoveItem;
    });
  });

  describe('Integration', () => {
    test('save and retrieve workflow works correctly', () => {
      // Save tasks
      const saveResult = storage.saveTasks(mockTasks);
      expect(saveResult).toBe(true);
      
      // Retrieve tasks
      const retrievedTasks = storage.getTasks();
      expect(retrievedTasks).toEqual(mockTasks);
    });

    test('clear and retrieve workflow works correctly', () => {
      // Save tasks first
      storage.saveTasks(mockTasks);
      expect(storage.getTasks()).toEqual(mockTasks);
      
      // Clear tasks
      const clearResult = storage.clearTasks();
      expect(clearResult).toBe(true);
      
      // Retrieve should return empty array
      const retrievedTasks = storage.getTasks();
      expect(retrievedTasks).toEqual([]);
    });

    test('multiple save operations work correctly', () => {
      // Save initial tasks
      storage.saveTasks(mockTasks);
      expect(storage.getTasks()).toHaveLength(2);
      
      // Add more tasks
      const moreTasks = [...mockTasks, {
        id: 'task-3',
        text: 'Third task',
        completed: false,
        createdAt: '2024-01-01T00:03:00Z',
        updatedAt: '2024-01-01T00:03:00Z'
      }];
      
      storage.saveTasks(moreTasks);
      expect(storage.getTasks()).toHaveLength(3);
      expect(storage.getTasks()).toEqual(moreTasks);
    });
  });

  describe('Data Integrity', () => {
    test('preserves task data types correctly', () => {
      const typedTasks = [
        {
          id: 'typed-task',
          text: 'Task with types',
          completed: true,
          number: 42,
          boolean: false,
          nullValue: null,
          array: [1, 2, 3],
          object: { nested: 'value' },
          date: '2024-01-01T00:00:00Z'
        }
      ];
      
      storage.saveTasks(typedTasks);
      const retrieved = storage.getTasks();
      
      expect(retrieved).toEqual(typedTasks);
      expect(typeof retrieved[0].number).toBe('number');
      expect(typeof retrieved[0].boolean).toBe('boolean');
      expect(retrieved[0].nullValue).toBeNull();
      expect(Array.isArray(retrieved[0].array)).toBe(true);
      expect(typeof retrieved[0].object).toBe('object');
    });

    test('handles unicode characters correctly', () => {
      const unicodeTasks = [
        {
          id: 'unicode-task',
          text: '🚀 Task with emojis 🎉 and unicode: café, naïve, 中文',
          completed: false
        }
      ];
      
      storage.saveTasks(unicodeTasks);
      const retrieved = storage.getTasks();
      
      expect(retrieved).toEqual(unicodeTasks);
      expect(retrieved[0].text).toBe('🚀 Task with emojis 🎉 and unicode: café, naïve, 中文');
    });

    test('handles very long text content', () => {
      const longText = 'A'.repeat(10000);
      const longTasks = [
        {
          id: 'long-task',
          text: longText,
          completed: false
        }
      ];
      
      storage.saveTasks(longTasks);
      const retrieved = storage.getTasks();
      
      expect(retrieved).toEqual(longTasks);
      expect(retrieved[0].text).toHaveLength(10000);
    });
  });

  describe('Error Recovery', () => {
    test('recovers from corrupted localStorage data', () => {
      // Manually corrupt the data
      localStorage.setItem('mini-todo-tasks', '{"corrupted": json}');
      
      // getTasks should return empty array and warn
      const tasks = storage.getTasks();
      expect(tasks).toEqual([]);
      expect(console.warn).toHaveBeenCalled();
      
      // Should be able to save new tasks after corruption
      const result = storage.saveTasks(mockTasks);
      expect(result).toBe(true);
      
      // And retrieve them successfully
      const retrieved = storage.getTasks();
      expect(retrieved).toEqual(mockTasks);
    });

    test('handles localStorage quota exceeded gracefully', () => {
      const originalSetItem = localStorage.setItem;
      
      localStorage.setItem = jest.fn(() => {
        const error = new Error('QuotaExceededError');
        error.name = 'QuotaExceededError';
        throw error;
      });
      
      const result = storage.saveTasks(mockTasks);
      
      expect(result).toBe(false);
      expect(console.warn).toHaveBeenCalled();
      
      localStorage.setItem = originalSetItem;
    });
  });
});