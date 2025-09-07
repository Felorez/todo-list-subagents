// TaskService unit tests
const TaskService = require('../../services/TaskService');
const Task = require('../../models/Task');
const fs = require('fs').promises;
const path = require('path');

// Mock the fs module
jest.mock('fs', () => ({
  promises: {
    access: jest.fn(),
    readFile: jest.fn(),
    writeFile: jest.fn()
  }
}));

describe('TaskService', () => {
  const mockTasks = [
    {
      id: 'task-1',
      title: 'Test task 1',
      completed: false,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z'
    },
    {
      id: 'task-2',
      title: 'Test task 2',
      completed: true,
      createdAt: '2024-01-01T00:01:00Z',
      updatedAt: '2024-01-01T00:02:00Z'
    }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    console.error.mockRestore();
  });

  describe('ensureDataFile', () => {
    test('does nothing when data file exists', async () => {
      fs.access.mockResolvedValue();

      await TaskService.ensureDataFile();

      expect(fs.access).toHaveBeenCalledWith(TaskService.dataFile);
      expect(fs.writeFile).not.toHaveBeenCalled();
    });

    test('creates data file when it does not exist', async () => {
      fs.access.mockRejectedValue(new Error('File not found'));
      fs.writeFile.mockResolvedValue();

      await TaskService.ensureDataFile();

      expect(fs.access).toHaveBeenCalledWith(TaskService.dataFile);
      expect(fs.writeFile).toHaveBeenCalledWith(
        TaskService.dataFile,
        JSON.stringify([], null, 2)
      );
    });
  });

  describe('readTasks', () => {
    test('reads and parses tasks from file successfully', async () => {
      fs.readFile.mockResolvedValue(JSON.stringify(mockTasks));

      const tasks = await TaskService.readTasks();

      expect(fs.readFile).toHaveBeenCalledWith(TaskService.dataFile, 'utf8');
      expect(tasks).toHaveLength(2);
      expect(tasks[0]).toBeInstanceOf(Task);
      expect(tasks[0].title).toBe('Test task 1');
      expect(tasks[1].title).toBe('Test task 2');
    });

    test('returns empty array when file read fails', async () => {
      fs.readFile.mockRejectedValue(new Error('File read error'));

      const tasks = await TaskService.readTasks();

      expect(tasks).toEqual([]);
      expect(console.error).toHaveBeenCalledWith('Error reading tasks:', expect.any(Error));
    });

    test('returns empty array when JSON parsing fails', async () => {
      fs.readFile.mockResolvedValue('invalid json');

      const tasks = await TaskService.readTasks();

      expect(tasks).toEqual([]);
      expect(console.error).toHaveBeenCalledWith('Error reading tasks:', expect.any(Error));
    });

    test('handles empty file gracefully', async () => {
      fs.readFile.mockResolvedValue('[]');

      const tasks = await TaskService.readTasks();

      expect(tasks).toEqual([]);
    });
  });

  describe('writeTasks', () => {
    test('writes tasks to file successfully', async () => {
      const tasks = mockTasks.map(data => new Task(data));
      fs.writeFile.mockResolvedValue();

      const result = await TaskService.writeTasks(tasks);

      expect(result).toBe(true);
      expect(fs.writeFile).toHaveBeenCalledWith(
        TaskService.dataFile,
        JSON.stringify(mockTasks, null, 2)
      );
    });

    test('throws error when file write fails', async () => {
      const tasks = mockTasks.map(data => new Task(data));
      fs.writeFile.mockRejectedValue(new Error('Write error'));

      await expect(TaskService.writeTasks(tasks)).rejects.toThrow('Failed to save tasks');
      expect(console.error).toHaveBeenCalledWith('Error writing tasks:', expect.any(Error));
    });

    test('handles empty tasks array', async () => {
      fs.writeFile.mockResolvedValue();

      const result = await TaskService.writeTasks([]);

      expect(result).toBe(true);
      expect(fs.writeFile).toHaveBeenCalledWith(
        TaskService.dataFile,
        JSON.stringify([], null, 2)
      );
    });
  });

  describe('getAllTasks', () => {
    test('returns all tasks', async () => {
      fs.readFile.mockResolvedValue(JSON.stringify(mockTasks));

      const tasks = await TaskService.getAllTasks();

      expect(tasks).toHaveLength(2);
      expect(tasks[0]).toBeInstanceOf(Task);
    });

    test('returns empty array when no tasks exist', async () => {
      fs.readFile.mockResolvedValue('[]');

      const tasks = await TaskService.getAllTasks();

      expect(tasks).toEqual([]);
    });
  });

  describe('getTaskById', () => {
    test('returns task when found', async () => {
      fs.readFile.mockResolvedValue(JSON.stringify(mockTasks));

      const task = await TaskService.getTaskById('task-1');

      expect(task).toBeInstanceOf(Task);
      expect(task.id).toBe('task-1');
      expect(task.title).toBe('Test task 1');
    });

    test('returns null when task not found', async () => {
      fs.readFile.mockResolvedValue(JSON.stringify(mockTasks));

      const task = await TaskService.getTaskById('non-existent');

      expect(task).toBeNull();
    });

    test('returns null when no tasks exist', async () => {
      fs.readFile.mockResolvedValue('[]');

      const task = await TaskService.getTaskById('task-1');

      expect(task).toBeNull();
    });
  });

  describe('createTask', () => {
    test('creates task with valid data', async () => {
      const taskData = { title: 'New task' };
      fs.readFile.mockResolvedValue('[]');
      fs.writeFile.mockResolvedValue();

      const newTask = await TaskService.createTask(taskData);

      expect(newTask).toBeInstanceOf(Task);
      expect(newTask.title).toBe('New task');
      expect(newTask.completed).toBe(false);
      expect(newTask.id).toBeDefined();
      expect(newTask.createdAt).toBeDefined();
      expect(newTask.updatedAt).toBeDefined();

      expect(fs.writeFile).toHaveBeenCalled();
    });

    test('creates task with completed status', async () => {
      const taskData = { title: 'Completed task', completed: true };
      fs.readFile.mockResolvedValue('[]');
      fs.writeFile.mockResolvedValue();

      const newTask = await TaskService.createTask(taskData);

      expect(newTask.completed).toBe(true);
    });

    test('adds task to existing tasks', async () => {
      const taskData = { title: 'New task' };
      fs.readFile.mockResolvedValue(JSON.stringify(mockTasks));
      fs.writeFile.mockResolvedValue();

      await TaskService.createTask(taskData);

      // Check that writeFile was called with existing tasks + new task
      const writtenData = JSON.parse(fs.writeFile.mock.calls[0][1]);
      expect(writtenData).toHaveLength(3);
      expect(writtenData[2].title).toBe('New task');
    });

    test('throws error for invalid task data', async () => {
      const invalidTaskData = {}; // Missing required title

      await expect(TaskService.createTask(invalidTaskData)).rejects.toThrow('Validation error');
    });

    test('throws error when title is too long', async () => {
      const taskData = { title: 'a'.repeat(501) };

      await expect(TaskService.createTask(taskData)).rejects.toThrow('Validation error');
    });

    test('trims whitespace from title', async () => {
      const taskData = { title: '  Trimmed task  ' };
      fs.readFile.mockResolvedValue('[]');
      fs.writeFile.mockResolvedValue();

      const newTask = await TaskService.createTask(taskData);

      expect(newTask.title).toBe('Trimmed task');
    });

    test('handles file write error during creation', async () => {
      const taskData = { title: 'New task' };
      fs.readFile.mockResolvedValue('[]');
      fs.writeFile.mockRejectedValue(new Error('Write failed'));

      await expect(TaskService.createTask(taskData)).rejects.toThrow('Failed to save tasks');
    });
  });

  describe('updateTask', () => {
    beforeEach(() => {
      fs.readFile.mockResolvedValue(JSON.stringify(mockTasks));
      fs.writeFile.mockResolvedValue();
    });

    test('updates task title', async () => {
      const updateData = { title: 'Updated title' };

      const updatedTask = await TaskService.updateTask('task-1', updateData);

      expect(updatedTask).toBeInstanceOf(Task);
      expect(updatedTask.title).toBe('Updated title');
      expect(updatedTask.id).toBe('task-1');
      expect(updatedTask.completed).toBe(false);
    });

    test('updates task completion status', async () => {
      const updateData = { completed: true };

      const updatedTask = await TaskService.updateTask('task-1', updateData);

      expect(updatedTask.completed).toBe(true);
      expect(updatedTask.title).toBe('Test task 1');
    });

    test('updates multiple fields', async () => {
      const updateData = { title: 'Updated title', completed: true };

      const updatedTask = await TaskService.updateTask('task-1', updateData);

      expect(updatedTask.title).toBe('Updated title');
      expect(updatedTask.completed).toBe(true);
    });

    test('updates timestamp on modification', async () => {
      const originalTimestamp = mockTasks[0].updatedAt;
      const updateData = { title: 'Updated title' };

      const updatedTask = await TaskService.updateTask('task-1', updateData);

      expect(updatedTask.updatedAt).not.toBe(originalTimestamp);
    });

    test('returns null when task not found', async () => {
      const updateData = { title: 'Updated title' };

      const result = await TaskService.updateTask('non-existent', updateData);

      expect(result).toBeNull();
    });

    test('throws error for invalid task ID', async () => {
      const updateData = { title: 'Updated title' };

      // Mock Task.validateId to return an error
      jest.spyOn(Task, 'validateId').mockReturnValue({ error: new Error('Invalid ID') });

      await expect(TaskService.updateTask('', updateData)).rejects.toThrow('Invalid task ID');

      Task.validateId.mockRestore();
    });

    test('throws error for invalid update data', async () => {
      const invalidUpdateData = { title: '' }; // Empty title

      await expect(TaskService.updateTask('task-1', invalidUpdateData)).rejects.toThrow('Validation error');
    });

    test('persists changes to file', async () => {
      const updateData = { title: 'Updated title' };

      await TaskService.updateTask('task-1', updateData);

      expect(fs.writeFile).toHaveBeenCalled();
      const writtenData = JSON.parse(fs.writeFile.mock.calls[0][1]);
      expect(writtenData[0].title).toBe('Updated title');
    });

    test('handles file write error during update', async () => {
      const updateData = { title: 'Updated title' };
      fs.writeFile.mockRejectedValue(new Error('Write failed'));

      await expect(TaskService.updateTask('task-1', updateData)).rejects.toThrow('Failed to save tasks');
    });
  });

  describe('deleteTask', () => {
    beforeEach(() => {
      fs.readFile.mockResolvedValue(JSON.stringify(mockTasks));
      fs.writeFile.mockResolvedValue();
    });

    test('deletes existing task', async () => {
      const deletedTask = await TaskService.deleteTask('task-1');

      expect(deletedTask).toBeInstanceOf(Task);
      expect(deletedTask.id).toBe('task-1');
      expect(deletedTask.title).toBe('Test task 1');

      // Verify task was removed from file
      expect(fs.writeFile).toHaveBeenCalled();
      const writtenData = JSON.parse(fs.writeFile.mock.calls[0][1]);
      expect(writtenData).toHaveLength(1);
      expect(writtenData[0].id).toBe('task-2');
    });

    test('returns null when task not found', async () => {
      const result = await TaskService.deleteTask('non-existent');

      expect(result).toBeNull();
      expect(fs.writeFile).not.toHaveBeenCalled();
    });

    test('throws error for invalid task ID', async () => {
      // Mock Task.validateId to return an error
      jest.spyOn(Task, 'validateId').mockReturnValue({ error: new Error('Invalid ID') });

      await expect(TaskService.deleteTask('')).rejects.toThrow('Invalid task ID');

      Task.validateId.mockRestore();
    });

    test('handles file write error during deletion', async () => {
      fs.writeFile.mockRejectedValue(new Error('Write failed'));

      await expect(TaskService.deleteTask('task-1')).rejects.toThrow('Failed to save tasks');
    });

    test('deletes only specified task', async () => {
      await TaskService.deleteTask('task-1');

      const writtenData = JSON.parse(fs.writeFile.mock.calls[0][1]);
      expect(writtenData).toHaveLength(1);
      expect(writtenData[0].id).toBe('task-2');
      expect(writtenData[0].title).toBe('Test task 2');
    });
  });

  describe('getTaskStats', () => {
    test('calculates statistics correctly', async () => {
      const tasksWithMixedStatus = [
        { ...mockTasks[0], completed: false },
        { ...mockTasks[1], completed: true },
        { id: 'task-3', title: 'Task 3', completed: false },
        { id: 'task-4', title: 'Task 4', completed: true }
      ];
      fs.readFile.mockResolvedValue(JSON.stringify(tasksWithMixedStatus));

      const stats = await TaskService.getTaskStats();

      expect(stats).toEqual({
        total: 4,
        completed: 2,
        pending: 2
      });
    });

    test('handles empty task list', async () => {
      fs.readFile.mockResolvedValue('[]');

      const stats = await TaskService.getTaskStats();

      expect(stats).toEqual({
        total: 0,
        completed: 0,
        pending: 0
      });
    });

    test('handles all completed tasks', async () => {
      const allCompleted = mockTasks.map(task => ({ ...task, completed: true }));
      fs.readFile.mockResolvedValue(JSON.stringify(allCompleted));

      const stats = await TaskService.getTaskStats();

      expect(stats).toEqual({
        total: 2,
        completed: 2,
        pending: 0
      });
    });

    test('handles all pending tasks', async () => {
      const allPending = mockTasks.map(task => ({ ...task, completed: false }));
      fs.readFile.mockResolvedValue(JSON.stringify(allPending));

      const stats = await TaskService.getTaskStats();

      expect(stats).toEqual({
        total: 2,
        completed: 0,
        pending: 2
      });
    });

    test('handles read error gracefully', async () => {
      fs.readFile.mockRejectedValue(new Error('Read failed'));

      const stats = await TaskService.getTaskStats();

      expect(stats).toEqual({
        total: 0,
        completed: 0,
        pending: 0
      });
    });
  });

  describe('Integration Tests', () => {
    test('create, update, and delete workflow', async () => {
      // Start with empty file
      fs.readFile.mockResolvedValue('[]');
      fs.writeFile.mockResolvedValue();

      // Create task
      const newTask = await TaskService.createTask({ title: 'Workflow task' });
      expect(newTask.title).toBe('Workflow task');

      // Mock file now contains the new task
      const tasksAfterCreate = [newTask.toJSON()];
      fs.readFile.mockResolvedValue(JSON.stringify(tasksAfterCreate));

      // Update task
      const updatedTask = await TaskService.updateTask(newTask.id, { completed: true });
      expect(updatedTask.completed).toBe(true);

      // Mock file now contains the updated task
      const tasksAfterUpdate = [updatedTask.toJSON()];
      fs.readFile.mockResolvedValue(JSON.stringify(tasksAfterUpdate));

      // Delete task
      const deletedTask = await TaskService.deleteTask(newTask.id);
      expect(deletedTask.id).toBe(newTask.id);

      // Verify all operations called writeFile
      expect(fs.writeFile).toHaveBeenCalledTimes(3);
    });

    test('handles multiple concurrent operations', async () => {
      fs.readFile.mockResolvedValue('[]');
      fs.writeFile.mockResolvedValue();

      const promises = [
        TaskService.createTask({ title: 'Task 1' }),
        TaskService.createTask({ title: 'Task 2' }),
        TaskService.createTask({ title: 'Task 3' })
      ];

      const results = await Promise.all(promises);

      expect(results).toHaveLength(3);
      results.forEach((task, index) => {
        expect(task.title).toBe(`Task ${index + 1}`);
      });
    });
  });

  describe('Error Handling', () => {
    test('handles corrupted data file gracefully', async () => {
      fs.readFile.mockResolvedValue('corrupted json data');

      const tasks = await TaskService.getAllTasks();

      expect(tasks).toEqual([]);
      expect(console.error).toHaveBeenCalled();
    });

    test('propagates validation errors correctly', async () => {
      const invalidData = { title: 'a'.repeat(501) };

      await expect(TaskService.createTask(invalidData)).rejects.toThrow(/validation error/i);
    });

    test('handles file system errors during operations', async () => {
      fs.readFile.mockRejectedValue(new Error('Permission denied'));

      const result = await TaskService.getAllTasks();
      expect(result).toEqual([]);

      await expect(TaskService.createTask({ title: 'Test' })).rejects.toThrow();
    });
  });
});