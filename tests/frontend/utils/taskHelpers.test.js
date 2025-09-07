// TaskHelpers utility tests
import { 
  FILTER_TYPES,
  filterTasks, 
  getTaskCounts, 
  validateTaskText, 
  createTask, 
  updateTask 
} from '../../../src/utils/taskHelpers';

// Mock crypto.randomUUID for consistent testing
const mockUUID = 'mock-uuid-123';
Object.defineProperty(global, 'crypto', {
  value: {
    randomUUID: jest.fn(() => mockUUID)
  }
});

describe('TaskHelpers Utilities', () => {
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
    },
    {
      id: 'task-3',
      text: 'Third task',
      completed: false,
      createdAt: '2024-01-01T00:02:00Z',
      updatedAt: '2024-01-01T00:02:00Z'
    }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock Date.now for consistent timestamps
    jest.spyOn(Date.prototype, 'toISOString').mockReturnValue('2024-01-01T00:00:00.000Z');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('FILTER_TYPES Constants', () => {
    test('exports correct filter type constants', () => {
      expect(FILTER_TYPES.ALL).toBe('all');
      expect(FILTER_TYPES.ACTIVE).toBe('active');
      expect(FILTER_TYPES.COMPLETED).toBe('completed');
    });

    test('filter types are strings', () => {
      Object.values(FILTER_TYPES).forEach(filterType => {
        expect(typeof filterType).toBe('string');
      });
    });
  });

  describe('filterTasks', () => {
    test('returns all tasks for ALL filter', () => {
      const filtered = filterTasks(mockTasks, FILTER_TYPES.ALL);
      
      expect(filtered).toEqual(mockTasks);
      expect(filtered).toHaveLength(3);
    });

    test('returns only active tasks for ACTIVE filter', () => {
      const filtered = filterTasks(mockTasks, FILTER_TYPES.ACTIVE);
      
      expect(filtered).toHaveLength(2);
      expect(filtered.every(task => !task.completed)).toBe(true);
      expect(filtered.map(t => t.id)).toEqual(['task-1', 'task-3']);
    });

    test('returns only completed tasks for COMPLETED filter', () => {
      const filtered = filterTasks(mockTasks, FILTER_TYPES.COMPLETED);
      
      expect(filtered).toHaveLength(1);
      expect(filtered.every(task => task.completed)).toBe(true);
      expect(filtered[0].id).toBe('task-2');
    });

    test('returns empty array for empty input', () => {
      const filtered = filterTasks([], FILTER_TYPES.ALL);
      
      expect(filtered).toEqual([]);
    });

    test('returns empty array when no tasks match filter', () => {
      const allCompletedTasks = mockTasks.map(task => ({ ...task, completed: true }));
      
      const filtered = filterTasks(allCompletedTasks, FILTER_TYPES.ACTIVE);
      
      expect(filtered).toEqual([]);
    });

    test('handles unknown filter type by returning all tasks', () => {
      const filtered = filterTasks(mockTasks, 'unknown-filter');
      
      expect(filtered).toEqual(mockTasks);
    });

    test('handles null filter by returning all tasks', () => {
      const filtered = filterTasks(mockTasks, null);
      
      expect(filtered).toEqual(mockTasks);
    });

    test('handles undefined filter by returning all tasks', () => {
      const filtered = filterTasks(mockTasks, undefined);
      
      expect(filtered).toEqual(mockTasks);
    });

    test('does not mutate original tasks array', () => {
      const originalTasks = [...mockTasks];
      
      filterTasks(mockTasks, FILTER_TYPES.ACTIVE);
      
      expect(mockTasks).toEqual(originalTasks);
    });

    test('handles tasks with missing completed property', () => {
      const tasksWithMissingCompleted = [
        { id: 'task-1', text: 'Task without completed' },
        { id: 'task-2', text: 'Task with completed', completed: true }
      ];
      
      const activeFiltered = filterTasks(tasksWithMissingCompleted, FILTER_TYPES.ACTIVE);
      const completedFiltered = filterTasks(tasksWithMissingCompleted, FILTER_TYPES.COMPLETED);
      
      // Tasks without completed property should be treated as falsy (active)
      expect(activeFiltered).toHaveLength(1);
      expect(completedFiltered).toHaveLength(1);
    });
  });

  describe('getTaskCounts', () => {
    test('calculates counts correctly for mixed tasks', () => {
      const counts = getTaskCounts(mockTasks);
      
      expect(counts).toEqual({
        total: 3,
        active: 2,
        completed: 1
      });
    });

    test('handles empty array', () => {
      const counts = getTaskCounts([]);
      
      expect(counts).toEqual({
        total: 0,
        active: 0,
        completed: 0
      });
    });

    test('handles all completed tasks', () => {
      const allCompleted = mockTasks.map(task => ({ ...task, completed: true }));
      const counts = getTaskCounts(allCompleted);
      
      expect(counts).toEqual({
        total: 3,
        active: 0,
        completed: 3
      });
    });

    test('handles all active tasks', () => {
      const allActive = mockTasks.map(task => ({ ...task, completed: false }));
      const counts = getTaskCounts(allActive);
      
      expect(counts).toEqual({
        total: 3,
        active: 3,
        completed: 0
      });
    });

    test('handles single task', () => {
      const singleTask = [mockTasks[0]];
      const counts = getTaskCounts(singleTask);
      
      expect(counts).toEqual({
        total: 1,
        active: 1,
        completed: 0
      });
    });

    test('handles tasks with missing completed property', () => {
      const tasksWithMissing = [
        { id: 'task-1' }, // No completed property
        { id: 'task-2', completed: true },
        { id: 'task-3', completed: false }
      ];
      
      const counts = getTaskCounts(tasksWithMissing);
      
      expect(counts).toEqual({
        total: 3,
        active: 2, // Missing completed treated as falsy
        completed: 1
      });
    });

    test('handles large number of tasks', () => {
      const largeTasks = Array.from({ length: 1000 }, (_, i) => ({
        id: `task-${i}`,
        completed: i % 3 === 0
      }));
      
      const counts = getTaskCounts(largeTasks);
      
      expect(counts.total).toBe(1000);
      expect(counts.completed).toBe(334); // Every 3rd task is completed
      expect(counts.active).toBe(666);
    });
  });

  describe('validateTaskText', () => {
    test('validates non-empty text', () => {
      const result = validateTaskText('Valid task text');
      
      expect(result).toEqual({
        isValid: true,
        message: ''
      });
    });

    test('rejects empty string', () => {
      const result = validateTaskText('');
      
      expect(result).toEqual({
        isValid: false,
        message: 'Task cannot be empty'
      });
    });

    test('rejects whitespace-only text', () => {
      const result = validateTaskText('   ');
      
      expect(result).toEqual({
        isValid: false,
        message: 'Task cannot be empty'
      });
    });

    test('rejects text that exceeds maximum length', () => {
      const longText = 'a'.repeat(501);
      const result = validateTaskText(longText);
      
      expect(result).toEqual({
        isValid: false,
        message: 'Task cannot exceed 500 characters'
      });
    });

    test('accepts text at maximum length', () => {
      const maxText = 'a'.repeat(500);
      const result = validateTaskText(maxText);
      
      expect(result).toEqual({
        isValid: true,
        message: ''
      });
    });

    test('validates text with leading/trailing whitespace', () => {
      const result = validateTaskText('  Valid task  ');
      
      expect(result).toEqual({
        isValid: true,
        message: ''
      });
    });

    test('handles special characters', () => {
      const specialText = 'Task with special chars: !@#$%^&*()_+-=[]{}|;:,.<>?';
      const result = validateTaskText(specialText);
      
      expect(result).toEqual({
        isValid: true,
        message: ''
      });
    });

    test('handles unicode characters', () => {
      const unicodeText = '🚀 Task with emojis 🎉 and unicode: café, naïve, 中文';
      const result = validateTaskText(unicodeText);
      
      expect(result).toEqual({
        isValid: true,
        message: ''
      });
    });

    test('handles newlines and tabs', () => {
      const textWithWhitespace = 'Task\nwith\tnewlines';
      const result = validateTaskText(textWithWhitespace);
      
      expect(result).toEqual({
        isValid: true,
        message: ''
      });
    });

    test('handles null input', () => {
      expect(() => validateTaskText(null)).toThrow();
    });

    test('handles undefined input', () => {
      expect(() => validateTaskText(undefined)).toThrow();
    });

    test('handles numeric input', () => {
      expect(() => validateTaskText(123)).toThrow();
    });

    test('validates exact boundary cases', () => {
      // Test text at exactly 500 characters
      const exactMaxText = 'a'.repeat(500);
      const exactMaxResult = validateTaskText(exactMaxText);
      expect(exactMaxResult.isValid).toBe(true);
      
      // Test text at 501 characters
      const overMaxText = 'a'.repeat(501);
      const overMaxResult = validateTaskText(overMaxText);
      expect(overMaxResult.isValid).toBe(false);
    });
  });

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

    test('generates unique IDs', () => {
      // Reset the mock to return different values
      crypto.randomUUID
        .mockReturnValueOnce('uuid-1')
        .mockReturnValueOnce('uuid-2');
      
      const task1 = createTask('Task 1');
      const task2 = createTask('Task 2');
      
      expect(task1.id).toBe('uuid-1');
      expect(task2.id).toBe('uuid-2');
      expect(task1.id).not.toEqual(task2.id);
    });

    test('trims whitespace from task text', () => {
      const task = createTask('  Trimmed task  ');
      
      expect(task.text).toBe('Trimmed task');
    });

    test('sets completed to false by default', () => {
      const task = createTask('Test task');
      
      expect(task.completed).toBe(false);
    });

    test('creates valid ISO timestamps', () => {
      const task = createTask('Test task');
      
      expect(task.createdAt).toBe('2024-01-01T00:00:00.000Z');
      expect(task.updatedAt).toBe('2024-01-01T00:00:00.000Z');
      
      // Verify they are valid ISO strings
      expect(() => new Date(task.createdAt)).not.toThrow();
      expect(() => new Date(task.updatedAt)).not.toThrow();
    });

    test('handles empty string text', () => {
      const task = createTask('');
      
      expect(task.text).toBe('');
    });

    test('handles whitespace-only text', () => {
      const task = createTask('   ');
      
      expect(task.text).toBe('');
    });

    test('handles special characters', () => {
      const specialText = 'Task with special chars: !@#$%^&*()';
      const task = createTask(specialText);
      
      expect(task.text).toBe(specialText);
    });

    test('handles unicode characters', () => {
      const unicodeText = '🚀 Unicode task 中文';
      const task = createTask(unicodeText);
      
      expect(task.text).toBe(unicodeText);
    });

    test('falls back to timestamp-based ID when crypto.randomUUID is not available', () => {
      // Temporarily remove crypto.randomUUID
      const originalCrypto = global.crypto;
      global.crypto = {};
      
      // Mock Date.now for predictable timestamp
      const mockTimestamp = 1234567890;
      jest.spyOn(Date, 'now').mockReturnValue(mockTimestamp);
      
      const task = createTask('Test task');
      
      expect(task.id).toBe('1234567890');
      
      // Restore
      global.crypto = originalCrypto;
      Date.now.mockRestore();
    });
  });

  describe('updateTask', () => {
    const originalTask = {
      id: 'original-id',
      text: 'Original task',
      completed: false,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z'
    };

    test('updates task properties while preserving others', () => {
      const updatedTask = updateTask(originalTask, { text: 'Updated task' });
      
      expect(updatedTask.text).toBe('Updated task');
      expect(updatedTask.id).toBe(originalTask.id);
      expect(updatedTask.completed).toBe(originalTask.completed);
      expect(updatedTask.createdAt).toBe(originalTask.createdAt);
      expect(updatedTask.updatedAt).toBe('2024-01-01T00:00:00.000Z');
    });

    test('updates completion status', () => {
      const updatedTask = updateTask(originalTask, { completed: true });
      
      expect(updatedTask.completed).toBe(true);
      expect(updatedTask.text).toBe(originalTask.text);
      expect(updatedTask.updatedAt).not.toBe(originalTask.updatedAt);
    });

    test('updates multiple properties', () => {
      const updatedTask = updateTask(originalTask, { 
        text: 'New text', 
        completed: true 
      });
      
      expect(updatedTask.text).toBe('New text');
      expect(updatedTask.completed).toBe(true);
      expect(updatedTask.id).toBe(originalTask.id);
      expect(updatedTask.createdAt).toBe(originalTask.createdAt);
    });

    test('always updates the updatedAt timestamp', () => {
      const updatedTask = updateTask(originalTask, {});
      
      expect(updatedTask.updatedAt).not.toBe(originalTask.updatedAt);
      expect(updatedTask.updatedAt).toBe('2024-01-01T00:00:00.000Z');
    });

    test('does not mutate original task', () => {
      const originalTaskCopy = { ...originalTask };
      
      updateTask(originalTask, { text: 'Updated task' });
      
      expect(originalTask).toEqual(originalTaskCopy);
    });

    test('handles empty updates object', () => {
      const updatedTask = updateTask(originalTask, {});
      
      expect(updatedTask.id).toBe(originalTask.id);
      expect(updatedTask.text).toBe(originalTask.text);
      expect(updatedTask.completed).toBe(originalTask.completed);
      expect(updatedTask.createdAt).toBe(originalTask.createdAt);
      expect(updatedTask.updatedAt).not.toBe(originalTask.updatedAt);
    });

    test('handles additional properties in updates', () => {
      const updatedTask = updateTask(originalTask, { 
        text: 'Updated task',
        priority: 'high',
        tags: ['work', 'urgent']
      });
      
      expect(updatedTask.text).toBe('Updated task');
      expect(updatedTask.priority).toBe('high');
      expect(updatedTask.tags).toEqual(['work', 'urgent']);
    });

    test('overwrites existing properties', () => {
      const taskWithExtra = { 
        ...originalTask, 
        priority: 'low',
        tags: ['personal'] 
      };
      
      const updatedTask = updateTask(taskWithExtra, { 
        priority: 'high',
        tags: ['work'] 
      });
      
      expect(updatedTask.priority).toBe('high');
      expect(updatedTask.tags).toEqual(['work']);
    });

    test('handles null and undefined updates', () => {
      const updatedWithNull = updateTask(originalTask, { text: null });
      const updatedWithUndefined = updateTask(originalTask, { text: undefined });
      
      expect(updatedWithNull.text).toBeNull();
      expect(updatedWithUndefined.text).toBeUndefined();
    });

    test('preserves object reference integrity', () => {
      const updatedTask = updateTask(originalTask, { text: 'Updated' });
      
      // Should be a new object
      expect(updatedTask).not.toBe(originalTask);
      
      // But should have the same structure
      expect(Object.keys(updatedTask)).toContain('id');
      expect(Object.keys(updatedTask)).toContain('text');
      expect(Object.keys(updatedTask)).toContain('completed');
      expect(Object.keys(updatedTask)).toContain('createdAt');
      expect(Object.keys(updatedTask)).toContain('updatedAt');
    });
  });

  describe('Integration', () => {
    test('createTask and updateTask work together', () => {
      const newTask = createTask('Initial task');
      expect(newTask.completed).toBe(false);
      
      const completedTask = updateTask(newTask, { completed: true });
      expect(completedTask.completed).toBe(true);
      expect(completedTask.id).toBe(newTask.id);
      expect(completedTask.createdAt).toBe(newTask.createdAt);
      expect(completedTask.updatedAt).not.toBe(newTask.updatedAt);
    });

    test('filterTasks and getTaskCounts work together', () => {
      const activeTasks = filterTasks(mockTasks, FILTER_TYPES.ACTIVE);
      const activeCounts = getTaskCounts(activeTasks);
      
      expect(activeCounts.total).toBe(2);
      expect(activeCounts.active).toBe(2);
      expect(activeCounts.completed).toBe(0);
    });

    test('validateTaskText and createTask work together', () => {
      const validText = 'Valid task';
      const validation = validateTaskText(validText);
      
      if (validation.isValid) {
        const task = createTask(validText);
        expect(task.text).toBe(validText);
      }
      
      const invalidText = '';
      const invalidValidation = validateTaskText(invalidText);
      
      expect(invalidValidation.isValid).toBe(false);
      // Should not create task with invalid text in real usage
    });
  });
});