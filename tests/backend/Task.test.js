// Task model unit tests
const Task = require('../../models/Task');

// Mock uuid for consistent testing
jest.mock('uuid', () => ({
  v4: jest.fn(() => 'mock-uuid-123')
}));

describe('Task Model', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock Date for consistent timestamps
    jest.spyOn(Date.prototype, 'toISOString').mockReturnValue('2024-01-01T00:00:00.000Z');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Constructor', () => {
    test('creates task with default values', () => {
      const task = new Task();

      expect(task.id).toBe('mock-uuid-123');
      expect(task.title).toBe('');
      expect(task.completed).toBe(false);
      expect(task.createdAt).toBe('2024-01-01T00:00:00.000Z');
      expect(task.updatedAt).toBe('2024-01-01T00:00:00.000Z');
    });

    test('creates task with provided data', () => {
      const taskData = {
        id: 'custom-id',
        title: 'Custom task',
        completed: true,
        createdAt: '2023-12-31T23:59:59.000Z',
        updatedAt: '2024-01-01T00:01:00.000Z'
      };

      const task = new Task(taskData);

      expect(task.id).toBe('custom-id');
      expect(task.title).toBe('Custom task');
      expect(task.completed).toBe(true);
      expect(task.createdAt).toBe('2023-12-31T23:59:59.000Z');
      expect(task.updatedAt).toBe('2024-01-01T00:01:00.000Z');
    });

    test('creates task with partial data', () => {
      const taskData = {
        title: 'Partial task'
      };

      const task = new Task(taskData);

      expect(task.id).toBe('mock-uuid-123');
      expect(task.title).toBe('Partial task');
      expect(task.completed).toBe(false);
      expect(task.createdAt).toBe('2024-01-01T00:00:00.000Z');
      expect(task.updatedAt).toBe('2024-01-01T00:00:00.000Z');
    });

    test('handles null and undefined values', () => {
      const taskData = {
        title: null,
        completed: undefined
      };

      const task = new Task(taskData);

      expect(task.title).toBeNull();
      expect(task.completed).toBe(false); // Should use default
    });
  });

  describe('update method', () => {
    test('updates allowed fields', () => {
      const task = new Task({
        id: 'test-id',
        title: 'Original task',
        completed: false,
        createdAt: '2023-12-31T23:59:59.000Z',
        updatedAt: '2023-12-31T23:59:59.000Z'
      });

      // Mock different timestamp for update
      Date.prototype.toISOString.mockReturnValue('2024-01-01T00:02:00.000Z');

      const updatedTask = task.update({
        title: 'Updated task',
        completed: true
      });

      expect(updatedTask).toBe(task); // Should return same instance
      expect(task.title).toBe('Updated task');
      expect(task.completed).toBe(true);
      expect(task.id).toBe('test-id'); // Should not change
      expect(task.createdAt).toBe('2023-12-31T23:59:59.000Z'); // Should not change
      expect(task.updatedAt).toBe('2024-01-01T00:02:00.000Z'); // Should update
    });

    test('only updates provided fields', () => {
      const task = new Task({
        title: 'Original task',
        completed: false
      });

      task.update({ title: 'Updated title' });

      expect(task.title).toBe('Updated title');
      expect(task.completed).toBe(false); // Should remain unchanged
    });

    test('ignores non-allowed fields', () => {
      const task = new Task({
        id: 'original-id',
        title: 'Original task'
      });

      task.update({
        id: 'new-id',
        title: 'Updated task',
        createdAt: 'new-created-at',
        unauthorizedField: 'should be ignored'
      });

      expect(task.id).toBe('original-id'); // Should not change
      expect(task.title).toBe('Updated task'); // Should change
      expect(task.createdAt).not.toBe('new-created-at'); // Should not change
      expect(task.unauthorizedField).toBeUndefined(); // Should not be set
    });

    test('updates timestamp on every call', () => {
      const task = new Task();
      const originalUpdatedAt = task.updatedAt;

      // Mock different timestamp
      Date.prototype.toISOString.mockReturnValue('2024-01-01T00:01:00.000Z');

      task.update({});

      expect(task.updatedAt).not.toBe(originalUpdatedAt);
      expect(task.updatedAt).toBe('2024-01-01T00:01:00.000Z');
    });

    test('handles empty update object', () => {
      const task = new Task({
        title: 'Test task',
        completed: false
      });
      const originalValues = {
        title: task.title,
        completed: task.completed,
        updatedAt: task.updatedAt
      };

      // Mock different timestamp
      Date.prototype.toISOString.mockReturnValue('2024-01-01T00:01:00.000Z');

      task.update({});

      expect(task.title).toBe(originalValues.title);
      expect(task.completed).toBe(originalValues.completed);
      expect(task.updatedAt).not.toBe(originalValues.updatedAt); // Should still update timestamp
    });

    test('handles null and undefined update values', () => {
      const task = new Task({
        title: 'Original task',
        completed: false
      });

      task.update({
        title: null,
        completed: undefined
      });

      expect(task.title).toBeNull();
      expect(task.completed).toBeUndefined();
    });
  });

  describe('toJSON method', () => {
    test('returns correct JSON representation', () => {
      const taskData = {
        id: 'json-test-id',
        title: 'JSON test task',
        completed: true,
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:01:00.000Z'
      };

      const task = new Task(taskData);
      const json = task.toJSON();

      expect(json).toEqual(taskData);
      expect(json).not.toBe(task); // Should be a new object
    });

    test('includes all required fields', () => {
      const task = new Task();
      const json = task.toJSON();

      expect(json).toHaveProperty('id');
      expect(json).toHaveProperty('title');
      expect(json).toHaveProperty('completed');
      expect(json).toHaveProperty('createdAt');
      expect(json).toHaveProperty('updatedAt');
    });

    test('does not include non-standard properties', () => {
      const task = new Task();
      task.extraProperty = 'should not appear';

      const json = task.toJSON();

      expect(json).not.toHaveProperty('extraProperty');
      expect(Object.keys(json)).toEqual(['id', 'title', 'completed', 'createdAt', 'updatedAt']);
    });

    test('handles null and undefined values correctly', () => {
      const task = new Task({
        title: null,
        completed: undefined
      });

      const json = task.toJSON();

      expect(json.title).toBeNull();
      expect(json.completed).toBeUndefined();
    });
  });

  describe('validate static method', () => {
    test('validates valid task data for creation', () => {
      const validData = {
        title: 'Valid task',
        completed: false
      };

      const { error, value } = Task.validate(validData);

      expect(error).toBeUndefined();
      expect(value.title).toBe('Valid task');
      expect(value.completed).toBe(false);
    });

    test('validates valid task data for update', () => {
      const validUpdateData = {
        title: 'Updated task'
      };

      const { error, value } = Task.validate(validUpdateData, true);

      expect(error).toBeUndefined();
      expect(value.title).toBe('Updated task');
    });

    test('applies default values for creation', () => {
      const minimalData = {
        title: 'Minimal task'
      };

      const { error, value } = Task.validate(minimalData);

      expect(error).toBeUndefined();
      expect(value.title).toBe('Minimal task');
      expect(value.completed).toBe(false); // Default value
    });

    test('rejects empty title for creation', () => {
      const invalidData = {
        title: ''
      };

      const { error } = Task.validate(invalidData);

      expect(error).toBeDefined();
      expect(error.details[0].message).toContain('empty');
    });

    test('rejects missing title for creation', () => {
      const invalidData = {
        completed: false
      };

      const { error } = Task.validate(invalidData);

      expect(error).toBeDefined();
      expect(error.details[0].message).toContain('required');
    });

    test('rejects title that is too long', () => {
      const invalidData = {
        title: 'a'.repeat(501)
      };

      const { error } = Task.validate(invalidData);

      expect(error).toBeDefined();
      expect(error.details[0].message).toContain('length');
    });

    test('accepts title at maximum length', () => {
      const validData = {
        title: 'a'.repeat(500)
      };

      const { error } = Task.validate(validData);

      expect(error).toBeUndefined();
    });

    test('trims whitespace from title', () => {
      const dataWithWhitespace = {
        title: '  Trimmed task  '
      };

      const { error, value } = Task.validate(dataWithWhitespace);

      expect(error).toBeUndefined();
      expect(value.title).toBe('Trimmed task');
    });

    test('rejects invalid completed value', () => {
      const invalidData = {
        title: 'Valid task',
        completed: 'not-boolean'
      };

      const { error } = Task.validate(invalidData);

      expect(error).toBeDefined();
      expect(error.details[0].message).toContain('boolean');
    });

    test('allows optional fields for update validation', () => {
      const updateData = {
        completed: true
      };

      const { error, value } = Task.validate(updateData, true);

      expect(error).toBeUndefined();
      expect(value.completed).toBe(true);
    });

    test('requires at least one field for update validation', () => {
      const emptyUpdateData = {};

      const { error } = Task.validate(emptyUpdateData, true);

      expect(error).toBeDefined();
      expect(error.details[0].message).toContain('at least');
    });

    test('rejects empty title for update validation', () => {
      const invalidUpdateData = {
        title: ''
      };

      const { error } = Task.validate(invalidUpdateData, true);

      expect(error).toBeDefined();
      expect(error.details[0].message).toContain('empty');
    });
  });

  describe('validateId static method', () => {
    test('validates valid string ID', () => {
      const { error } = Task.validateId('valid-id');

      expect(error).toBeUndefined();
    });

    test('rejects empty string ID', () => {
      const { error } = Task.validateId('');

      expect(error).toBeDefined();
    });

    test('rejects null ID', () => {
      const { error } = Task.validateId(null);

      expect(error).toBeDefined();
    });

    test('rejects undefined ID', () => {
      const { error } = Task.validateId(undefined);

      expect(error).toBeDefined();
    });

    test('rejects numeric ID', () => {
      const { error } = Task.validateId(123);

      expect(error).toBeDefined();
    });

    test('validates UUID format', () => {
      const uuidId = '123e4567-e89b-12d3-a456-426614174000';
      const { error } = Task.validateId(uuidId);

      expect(error).toBeUndefined();
    });

    test('validates custom string ID', () => {
      const customId = 'custom-task-id-123';
      const { error } = Task.validateId(customId);

      expect(error).toBeUndefined();
    });
  });

  describe('fromValidatedData static method', () => {
    test('creates task from validated data', () => {
      const validatedData = {
        title: 'Validated task',
        completed: true
      };

      const task = Task.fromValidatedData(validatedData);

      expect(task).toBeInstanceOf(Task);
      expect(task.title).toBe('Validated task');
      expect(task.completed).toBe(true);
    });

    test('creates task with generated ID and timestamps', () => {
      const validatedData = {
        title: 'New task'
      };

      const task = Task.fromValidatedData(validatedData);

      expect(task.id).toBe('mock-uuid-123');
      expect(task.createdAt).toBe('2024-01-01T00:00:00.000Z');
      expect(task.updatedAt).toBe('2024-01-01T00:00:00.000Z');
    });

    test('preserves provided ID and timestamps', () => {
      const validatedData = {
        id: 'existing-id',
        title: 'Existing task',
        createdAt: '2023-12-31T23:59:59.000Z',
        updatedAt: '2024-01-01T00:01:00.000Z'
      };

      const task = Task.fromValidatedData(validatedData);

      expect(task.id).toBe('existing-id');
      expect(task.createdAt).toBe('2023-12-31T23:59:59.000Z');
      expect(task.updatedAt).toBe('2024-01-01T00:01:00.000Z');
    });
  });

  describe('Edge Cases', () => {
    test('handles special characters in title', () => {
      const specialTitle = 'Task with special chars: !@#$%^&*()_+-=[]{}|;:,.<>?';
      const task = new Task({ title: specialTitle });

      expect(task.title).toBe(specialTitle);

      const json = task.toJSON();
      expect(json.title).toBe(specialTitle);
    });

    test('handles unicode characters in title', () => {
      const unicodeTitle = '🚀 Task with emojis 🎉 and unicode: café, naïve, 中文';
      const task = new Task({ title: unicodeTitle });

      expect(task.title).toBe(unicodeTitle);
    });

    test('handles newlines and tabs in title', () => {
      const titleWithWhitespace = 'Task\nwith\ttabs\nand newlines';
      const task = new Task({ title: titleWithWhitespace });

      expect(task.title).toBe(titleWithWhitespace);
    });

    test('handles very long but valid title', () => {
      const longTitle = 'a'.repeat(500);
      const task = new Task({ title: longTitle });

      expect(task.title).toBe(longTitle);
      expect(task.title.length).toBe(500);
    });

    test('preserves exact boolean values', () => {
      const task1 = new Task({ completed: true });
      const task2 = new Task({ completed: false });

      expect(task1.completed).toBe(true);
      expect(task2.completed).toBe(false);
      expect(typeof task1.completed).toBe('boolean');
      expect(typeof task2.completed).toBe('boolean');
    });
  });

  describe('Immutability and Side Effects', () => {
    test('update method does not affect original data object', () => {
      const originalData = {
        title: 'Original task',
        completed: false
      };
      const task = new Task(originalData);

      task.update({ title: 'Updated task' });

      expect(originalData.title).toBe('Original task'); // Should not change
    });

    test('toJSON returns new object each time', () => {
      const task = new Task({ title: 'Test task' });

      const json1 = task.toJSON();
      const json2 = task.toJSON();

      expect(json1).toEqual(json2);
      expect(json1).not.toBe(json2); // Should be different objects
    });

    test('modifying toJSON result does not affect task', () => {
      const task = new Task({ title: 'Test task' });
      const json = task.toJSON();

      json.title = 'Modified title';

      expect(task.title).toBe('Test task'); // Should not change
    });
  });
});