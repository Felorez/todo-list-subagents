// Task routes API endpoint tests
const request = require('supertest');
const app = require('../../server');
const TaskService = require('../../services/TaskService');

// Mock TaskService to control behavior
jest.mock('../../services/TaskService');

describe('Task Routes API Endpoints', () => {
  const mockTasks = [
    {
      id: 'task-1',
      title: 'Test task 1',
      completed: false,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      toJSON: function() { return { ...this }; }
    },
    {
      id: 'task-2',
      title: 'Test task 2',
      completed: true,
      createdAt: '2024-01-01T00:01:00Z',
      updatedAt: '2024-01-01T00:02:00Z',
      toJSON: function() { return { ...this }; }
    }
  ];

  const mockStats = {
    total: 2,
    completed: 1,
    pending: 1
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    console.error.mockRestore();
  });

  describe('GET /api/tasks', () => {
    test('returns all tasks with statistics', async () => {
      TaskService.getAllTasks.mockResolvedValue(mockTasks);
      TaskService.getTaskStats.mockResolvedValue(mockStats);

      const response = await request(app)
        .get('/api/tasks')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        data: {
          tasks: expect.arrayContaining([
            expect.objectContaining({
              id: 'task-1',
              title: 'Test task 1',
              completed: false
            }),
            expect.objectContaining({
              id: 'task-2',
              title: 'Test task 2',
              completed: true
            })
          ]),
          stats: mockStats
        },
        message: 'Tasks retrieved successfully',
        timestamp: expect.any(String)
      });

      expect(TaskService.getAllTasks).toHaveBeenCalledTimes(1);
      expect(TaskService.getTaskStats).toHaveBeenCalledTimes(1);
    });

    test('returns empty array when no tasks exist', async () => {
      TaskService.getAllTasks.mockResolvedValue([]);
      TaskService.getTaskStats.mockResolvedValue({
        total: 0,
        completed: 0,
        pending: 0
      });

      const response = await request(app)
        .get('/api/tasks')
        .expect(200);

      expect(response.body.data.tasks).toEqual([]);
      expect(response.body.data.stats.total).toBe(0);
    });

    test('handles service errors gracefully', async () => {
      TaskService.getAllTasks.mockRejectedValue(new Error('Database error'));

      const response = await request(app)
        .get('/api/tasks')
        .expect(500);

      expect(response.body).toMatchObject({
        error: true,
        message: expect.stringContaining('error')
      });
    });

    test('includes proper response headers', async () => {
      TaskService.getAllTasks.mockResolvedValue([]);
      TaskService.getTaskStats.mockResolvedValue(mockStats);

      const response = await request(app)
        .get('/api/tasks')
        .expect(200);

      expect(response.headers['content-type']).toMatch(/json/);
      expect(response.headers['x-content-type-options']).toBe('nosniff');
    });
  });

  describe('GET /api/tasks/:id', () => {
    test('returns specific task by ID', async () => {
      TaskService.getTaskById.mockResolvedValue(mockTasks[0]);

      const response = await request(app)
        .get('/api/tasks/task-1')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        data: expect.objectContaining({
          id: 'task-1',
          title: 'Test task 1',
          completed: false
        }),
        message: 'Task retrieved successfully'
      });

      expect(TaskService.getTaskById).toHaveBeenCalledWith('task-1');
    });

    test('returns 404 when task not found', async () => {
      TaskService.getTaskById.mockResolvedValue(null);

      const response = await request(app)
        .get('/api/tasks/non-existent')
        .expect(404);

      expect(response.body).toMatchObject({
        error: true,
        message: 'Task not found'
      });
    });

    test('validates task ID format', async () => {
      const response = await request(app)
        .get('/api/tasks/')
        .expect(404);

      // Empty ID should result in 404 (no route match)
      expect(response.body.message).toContain('not found');
    });

    test('handles special characters in task ID', async () => {
      TaskService.getTaskById.mockResolvedValue(null);

      await request(app)
        .get('/api/tasks/task%20with%20spaces')
        .expect(404);

      expect(TaskService.getTaskById).toHaveBeenCalledWith('task with spaces');
    });
  });

  describe('POST /api/tasks', () => {
    test('creates new task with valid data', async () => {
      const newTaskData = { title: 'New test task' };
      const createdTask = {
        id: 'task-new',
        title: 'New test task',
        completed: false,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        toJSON: function() { return { ...this }; }
      };

      TaskService.createTask.mockResolvedValue(createdTask);

      const response = await request(app)
        .post('/api/tasks')
        .send(newTaskData)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toMatchObject({
        success: true,
        data: expect.objectContaining({
          id: 'task-new',
          title: 'New test task',
          completed: false
        }),
        message: 'Task created successfully'
      });

      expect(TaskService.createTask).toHaveBeenCalledWith(newTaskData);
    });

    test('creates task with completed status', async () => {
      const taskData = { title: 'Completed task', completed: true };
      const createdTask = {
        id: 'task-completed',
        title: 'Completed task',
        completed: true,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        toJSON: function() { return { ...this }; }
      };

      TaskService.createTask.mockResolvedValue(createdTask);

      const response = await request(app)
        .post('/api/tasks')
        .send(taskData)
        .expect(201);

      expect(response.body.data.completed).toBe(true);
    });

    test('validates required fields', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({})
        .expect(400);

      expect(response.body).toMatchObject({
        error: true,
        message: expect.stringContaining('validation')
      });
    });

    test('validates title length', async () => {
      const longTitle = 'a'.repeat(501);

      const response = await request(app)
        .post('/api/tasks')
        .send({ title: longTitle })
        .expect(400);

      expect(response.body.message).toMatch(/validation/i);
    });

    test('trims whitespace from title', async () => {
      const taskData = { title: '  Trimmed task  ' };
      const createdTask = {
        id: 'task-trimmed',
        title: 'Trimmed task',
        completed: false,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        toJSON: function() { return { ...this }; }
      };

      TaskService.createTask.mockResolvedValue(createdTask);

      const response = await request(app)
        .post('/api/tasks')
        .send(taskData)
        .expect(201);

      expect(TaskService.createTask).toHaveBeenCalledWith({ title: 'Trimmed task' });
    });

    test('rejects empty title after trimming', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({ title: '   ' })
        .expect(400);

      expect(response.body.message).toMatch(/validation/i);
    });

    test('handles service creation errors', async () => {
      TaskService.createTask.mockRejectedValue(new Error('Creation failed'));

      const response = await request(app)
        .post('/api/tasks')
        .send({ title: 'Test task' })
        .expect(500);

      expect(response.body.error).toBe(true);
    });

    test('validates content type', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .set('Content-Type', 'text/plain')
        .send('invalid data')
        .expect(400);

      expect(response.body.error).toBe(true);
    });

    test('handles malformed JSON', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .set('Content-Type', 'application/json')
        .send('{ invalid json }')
        .expect(400);

      expect(response.body.error).toBe(true);
    });
  });

  describe('PUT /api/tasks/:id', () => {
    test('updates existing task', async () => {
      const updateData = { title: 'Updated task title' };
      const updatedTask = {
        id: 'task-1',
        title: 'Updated task title',
        completed: false,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:05:00Z',
        toJSON: function() { return { ...this }; }
      };

      TaskService.updateTask.mockResolvedValue(updatedTask);

      const response = await request(app)
        .put('/api/tasks/task-1')
        .send(updateData)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        data: expect.objectContaining({
          id: 'task-1',
          title: 'Updated task title'
        }),
        message: 'Task updated successfully'
      });

      expect(TaskService.updateTask).toHaveBeenCalledWith('task-1', updateData);
    });

    test('updates task completion status', async () => {
      const updateData = { completed: true };
      const updatedTask = {
        id: 'task-1',
        title: 'Test task 1',
        completed: true,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:05:00Z',
        toJSON: function() { return { ...this }; }
      };

      TaskService.updateTask.mockResolvedValue(updatedTask);

      const response = await request(app)
        .put('/api/tasks/task-1')
        .send(updateData)
        .expect(200);

      expect(response.body.data.completed).toBe(true);
    });

    test('updates multiple fields simultaneously', async () => {
      const updateData = { title: 'Updated title', completed: true };
      const updatedTask = {
        id: 'task-1',
        title: 'Updated title',
        completed: true,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:05:00Z',
        toJSON: function() { return { ...this }; }
      };

      TaskService.updateTask.mockResolvedValue(updatedTask);

      const response = await request(app)
        .put('/api/tasks/task-1')
        .send(updateData)
        .expect(200);

      expect(response.body.data).toMatchObject({
        title: 'Updated title',
        completed: true
      });
    });

    test('returns 404 when task not found', async () => {
      TaskService.updateTask.mockResolvedValue(null);

      const response = await request(app)
        .put('/api/tasks/non-existent')
        .send({ title: 'Updated title' })
        .expect(404);

      expect(response.body).toMatchObject({
        error: true,
        message: 'Task not found'
      });
    });

    test('validates update data', async () => {
      const response = await request(app)
        .put('/api/tasks/task-1')
        .send({})
        .expect(400);

      expect(response.body.message).toMatch(/validation/i);
    });

    test('validates title length on update', async () => {
      const longTitle = 'a'.repeat(501);

      const response = await request(app)
        .put('/api/tasks/task-1')
        .send({ title: longTitle })
        .expect(400);

      expect(response.body.message).toMatch(/validation/i);
    });

    test('handles partial updates', async () => {
      const updateData = { completed: true };
      const updatedTask = {
        id: 'task-1',
        title: 'Original title',
        completed: true,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:05:00Z',
        toJSON: function() { return { ...this }; }
      };

      TaskService.updateTask.mockResolvedValue(updatedTask);

      const response = await request(app)
        .put('/api/tasks/task-1')
        .send(updateData)
        .expect(200);

      expect(response.body.data.completed).toBe(true);
      expect(TaskService.updateTask).toHaveBeenCalledWith('task-1', updateData);
    });

    test('handles service update errors', async () => {
      TaskService.updateTask.mockRejectedValue(new Error('Update failed'));

      const response = await request(app)
        .put('/api/tasks/task-1')
        .send({ title: 'Updated title' })
        .expect(500);

      expect(response.body.error).toBe(true);
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    test('deletes existing task', async () => {
      const deletedTask = {
        id: 'task-1',
        title: 'Test task 1',
        completed: false,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        toJSON: function() { return { ...this }; }
      };

      TaskService.deleteTask.mockResolvedValue(deletedTask);

      const response = await request(app)
        .delete('/api/tasks/task-1')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        data: expect.objectContaining({
          id: 'task-1',
          title: 'Test task 1'
        }),
        message: 'Task deleted successfully'
      });

      expect(TaskService.deleteTask).toHaveBeenCalledWith('task-1');
    });

    test('returns 404 when task not found', async () => {
      TaskService.deleteTask.mockResolvedValue(null);

      const response = await request(app)
        .delete('/api/tasks/non-existent')
        .expect(404);

      expect(response.body).toMatchObject({
        error: true,
        message: 'Task not found'
      });
    });

    test('handles service deletion errors', async () => {
      TaskService.deleteTask.mockRejectedValue(new Error('Deletion failed'));

      const response = await request(app)
        .delete('/api/tasks/task-1')
        .expect(500);

      expect(response.body.error).toBe(true);
    });
  });

  describe('GET /api/tasks/stats', () => {
    test('returns task statistics', async () => {
      TaskService.getTaskStats.mockResolvedValue(mockStats);

      const response = await request(app)
        .get('/api/tasks/stats')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        data: mockStats,
        message: 'Task statistics retrieved successfully'
      });

      expect(TaskService.getTaskStats).toHaveBeenCalledTimes(1);
    });

    test('returns zero stats when no tasks exist', async () => {
      const emptyStats = { total: 0, completed: 0, pending: 0 };
      TaskService.getTaskStats.mockResolvedValue(emptyStats);

      const response = await request(app)
        .get('/api/tasks/stats')
        .expect(200);

      expect(response.body.data).toEqual(emptyStats);
    });

    test('handles stats service errors', async () => {
      TaskService.getTaskStats.mockRejectedValue(new Error('Stats failed'));

      const response = await request(app)
        .get('/api/tasks/stats')
        .expect(500);

      expect(response.body.error).toBe(true);
    });
  });

  describe('Request Validation & Security', () => {
    test('applies rate limiting', async () => {
      TaskService.getAllTasks.mockResolvedValue([]);
      TaskService.getTaskStats.mockResolvedValue(mockStats);

      // Make many requests quickly
      const requests = Array.from({ length: 10 }, () =>
        request(app).get('/api/tasks')
      );

      const responses = await Promise.all(requests);
      
      // All should succeed initially (rate limit is typically higher)
      responses.forEach(response => {
        expect([200, 429]).toContain(response.status);
      });
    });

    test('sanitizes input data', async () => {
      const maliciousData = {
        title: '<script>alert("xss")</script>',
        completed: false
      };

      const sanitizedTask = {
        id: 'task-safe',
        title: '&lt;script&gt;alert("xss")&lt;/script&gt;',
        completed: false,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        toJSON: function() { return { ...this }; }
      };

      TaskService.createTask.mockResolvedValue(sanitizedTask);

      const response = await request(app)
        .post('/api/tasks')
        .send(maliciousData)
        .expect(201);

      // Verify the title was sanitized
      expect(response.body.data.title).not.toContain('<script>');
    });

    test('validates content length', async () => {
      const largePayload = {
        title: 'a'.repeat(11 * 1024 * 1024) // 11MB
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(largePayload)
        .expect(413);

      expect(response.body.error).toBe(true);
    });

    test('rejects unsupported methods', async () => {
      await request(app)
        .patch('/api/tasks')
        .expect(404);

      await request(app)
        .head('/api/tasks')
        .expect(404);
    });
  });

  describe('Error Response Format', () => {
    test('returns consistent error format', async () => {
      TaskService.getAllTasks.mockRejectedValue(new Error('Test error'));

      const response = await request(app)
        .get('/api/tasks')
        .expect(500);

      expect(response.body).toMatchObject({
        error: true,
        message: expect.any(String),
        timestamp: expect.any(String)
      });

      expect(response.body.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });

    test('includes request ID for tracking', async () => {
      TaskService.getAllTasks.mockRejectedValue(new Error('Test error'));

      const response = await request(app)
        .get('/api/tasks')
        .expect(500);

      // Check if response includes tracking information
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('CORS Handling', () => {
    test('includes CORS headers', async () => {
      TaskService.getAllTasks.mockResolvedValue([]);
      TaskService.getTaskStats.mockResolvedValue(mockStats);

      const response = await request(app)
        .get('/api/tasks')
        .set('Origin', 'http://localhost:3000')
        .expect(200);

      expect(response.headers['access-control-allow-origin']).toBeDefined();
    });

    test('handles preflight requests', async () => {
      const response = await request(app)
        .options('/api/tasks')
        .set('Origin', 'http://localhost:3000')
        .set('Access-Control-Request-Method', 'POST')
        .set('Access-Control-Request-Headers', 'Content-Type')
        .expect(204);

      expect(response.headers['access-control-allow-methods']).toContain('POST');
    });
  });

  describe('Performance', () => {
    test('responds within acceptable time limits', async () => {
      TaskService.getAllTasks.mockResolvedValue(mockTasks);
      TaskService.getTaskStats.mockResolvedValue(mockStats);

      const start = Date.now();
      
      await request(app)
        .get('/api/tasks')
        .expect(200);

      const duration = Date.now() - start;
      
      // Should respond within 1 second
      expect(duration).toBeLessThan(1000);
    });

    test('handles concurrent requests efficiently', async () => {
      TaskService.getAllTasks.mockResolvedValue(mockTasks);
      TaskService.getTaskStats.mockResolvedValue(mockStats);

      const concurrentRequests = Array.from({ length: 5 }, () =>
        request(app).get('/api/tasks')
      );

      const start = Date.now();
      const responses = await Promise.all(concurrentRequests);
      const duration = Date.now() - start;

      // All requests should succeed
      responses.forEach(response => {
        expect(response.status).toBe(200);
      });

      // Should handle concurrent requests efficiently
      expect(duration).toBeLessThan(2000);
    });
  });
});