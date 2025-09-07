// Middleware tests
const request = require('supertest');
const express = require('express');
const errorHandler = require('../../middleware/errorHandler');
const { validateRequest, validateTaskId, sanitizeInput, rateLimiter } = require('../../middleware/validation');
const Joi = require('joi');

describe('Middleware Tests', () => {
  describe('Error Handler Middleware', () => {
    let app;

    beforeEach(() => {
      app = express();
      app.use(express.json());
      
      // Test route that throws errors
      app.get('/test-error', (req, res, next) => {
        const error = new Error('Test error');
        error.status = 400;
        next(error);
      });

      app.get('/test-joi-error', (req, res, next) => {
        const error = new Error('Validation failed');
        error.isJoi = true;
        error.details = [{ message: 'Title is required' }];
        next(error);
      });

      app.get('/test-unknown-error', (req, res, next) => {
        next(new Error('Unknown error'));
      });

      app.get('/test-string-error', (req, res, next) => {
        next('String error');
      });

      app.use(errorHandler);
    });

    test('handles errors with status codes', async () => {
      const response = await request(app)
        .get('/test-error')
        .expect(400);

      expect(response.body).toMatchObject({
        error: true,
        message: 'Test error',
        timestamp: expect.any(String)
      });
    });

    test('handles Joi validation errors', async () => {
      const response = await request(app)
        .get('/test-joi-error')
        .expect(400);

      expect(response.body).toMatchObject({
        error: true,
        message: expect.stringContaining('validation'),
        details: expect.arrayContaining([
          expect.stringContaining('Title is required')
        ])
      });
    });

    test('handles unknown errors with 500 status', async () => {
      const response = await request(app)
        .get('/test-unknown-error')
        .expect(500);

      expect(response.body).toMatchObject({
        error: true,
        message: expect.stringContaining('internal server error')
      });
    });

    test('handles string errors', async () => {
      const response = await request(app)
        .get('/test-string-error')
        .expect(500);

      expect(response.body).toMatchObject({
        error: true,
        message: expect.any(String)
      });
    });

    test('includes proper headers in error response', async () => {
      const response = await request(app)
        .get('/test-error')
        .expect(400);

      expect(response.headers['content-type']).toMatch(/json/);
      expect(response.headers['x-content-type-options']).toBe('nosniff');
    });

    test('does not expose stack traces in production', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      const response = await request(app)
        .get('/test-unknown-error')
        .expect(500);

      expect(response.body).not.toHaveProperty('stack');
      expect(response.body).not.toHaveProperty('details');

      process.env.NODE_ENV = originalEnv;
    });

    test('includes additional details in development', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      const response = await request(app)
        .get('/test-unknown-error')
        .expect(500);

      // In development, might include more details
      expect(response.body).toHaveProperty('message');

      process.env.NODE_ENV = originalEnv;
    });
  });

  describe('Validation Middleware', () => {
    let app;

    beforeEach(() => {
      app = express();
      app.use(express.json());
      app.use(sanitizeInput);
    });

    describe('validateRequest', () => {
      const testSchema = Joi.object({
        title: Joi.string().min(1).max(100).required(),
        completed: Joi.boolean().default(false)
      });

      beforeEach(() => {
        app.post('/test', validateRequest(testSchema), (req, res) => {
          res.json({ success: true, data: req.body });
        });
        app.use(errorHandler);
      });

      test('passes validation with valid data', async () => {
        const validData = { title: 'Valid task' };

        const response = await request(app)
          .post('/test')
          .send(validData)
          .expect(200);

        expect(response.body).toMatchObject({
          success: true,
          data: {
            title: 'Valid task',
            completed: false
          }
        });
      });

      test('fails validation with invalid data', async () => {
        const invalidData = { title: '' };

        const response = await request(app)
          .post('/test')
          .send(invalidData)
          .expect(400);

        expect(response.body).toMatchObject({
          error: true,
          message: expect.stringContaining('validation')
        });
      });

      test('fails validation with missing required fields', async () => {
        const response = await request(app)
          .post('/test')
          .send({})
          .expect(400);

        expect(response.body.message).toMatch(/validation/i);
      });

      test('applies default values', async () => {
        const dataWithoutCompleted = { title: 'Task without completed field' };

        const response = await request(app)
          .post('/test')
          .send(dataWithoutCompleted)
          .expect(200);

        expect(response.body.data.completed).toBe(false);
      });

      test('trims string values', async () => {
        const dataWithSpaces = { title: '  Spaced task  ' };

        const response = await request(app)
          .post('/test')
          .send(dataWithSpaces)
          .expect(200);

        expect(response.body.data.title).toBe('Spaced task');
      });

      test('validates maximum length', async () => {
        const longTitle = 'a'.repeat(101);

        const response = await request(app)
          .post('/test')
          .send({ title: longTitle })
          .expect(400);

        expect(response.body.message).toMatch(/validation/i);
      });
    });

    describe('validateTaskId', () => {
      beforeEach(() => {
        app.get('/test/:id', validateTaskId, (req, res) => {
          res.json({ success: true, id: req.params.id });
        });
        app.use(errorHandler);
      });

      test('passes validation with valid UUID', async () => {
        const validId = 'task-123e4567-e89b-12d3-a456-426614174000';

        const response = await request(app)
          .get(`/test/${validId}`)
          .expect(200);

        expect(response.body).toMatchObject({
          success: true,
          id: validId
        });
      });

      test('passes validation with simple task ID', async () => {
        const validId = 'task-1';

        const response = await request(app)
          .get(`/test/${validId}`)
          .expect(200);

        expect(response.body.id).toBe(validId);
      });

      test('fails validation with empty ID', async () => {
        const response = await request(app)
          .get('/test/ ')
          .expect(400);

        expect(response.body.message).toMatch(/invalid.*id/i);
      });

      test('fails validation with only whitespace', async () => {
        const response = await request(app)
          .get('/test/   ')
          .expect(400);

        expect(response.body.message).toMatch(/invalid.*id/i);
      });

      test('handles URL-encoded special characters', async () => {
        const encodedId = 'task%20with%20spaces';

        const response = await request(app)
          .get(`/test/${encodedId}`)
          .expect(400); // Should fail validation

        expect(response.body.message).toMatch(/invalid.*id/i);
      });
    });

    describe('sanitizeInput', () => {
      beforeEach(() => {
        app.post('/test', (req, res) => {
          res.json({ data: req.body });
        });
      });

      test('sanitizes HTML in string values', async () => {
        const maliciousData = {
          title: '<script>alert("xss")</script>',
          description: '<img src="x" onerror="alert(1)">'
        };

        const response = await request(app)
          .post('/test')
          .send(maliciousData)
          .expect(200);

        expect(response.body.data.title).not.toContain('<script>');
        expect(response.body.data.title).toContain('&lt;script&gt;');
        expect(response.body.data.description).not.toContain('onerror');
      });

      test('preserves safe content', async () => {
        const safeData = {
          title: 'Normal task title',
          number: 42,
          boolean: true,
          array: ['item1', 'item2']
        };

        const response = await request(app)
          .post('/test')
          .send(safeData)
          .expect(200);

        expect(response.body.data).toEqual(safeData);
      });

      test('handles nested objects', async () => {
        const nestedData = {
          task: {
            title: '<script>nested xss</script>',
            metadata: {
              description: '<b>bold text</b>'
            }
          }
        };

        const response = await request(app)
          .post('/test')
          .send(nestedData)
          .expect(200);

        expect(response.body.data.task.title).toContain('&lt;script&gt;');
        expect(response.body.data.task.metadata.description).toContain('&lt;b&gt;');
      });

      test('handles arrays with malicious content', async () => {
        const arrayData = {
          tags: ['<script>alert(1)</script>', 'normal tag', '<img src="x">']
        };

        const response = await request(app)
          .post('/test')
          .send(arrayData)
          .expect(200);

        expect(response.body.data.tags[0]).toContain('&lt;script&gt;');
        expect(response.body.data.tags[1]).toBe('normal tag');
        expect(response.body.data.tags[2]).toContain('&lt;img');
      });

      test('handles null and undefined values', async () => {
        const dataWithNulls = {
          title: 'Task title',
          description: null,
          metadata: undefined
        };

        const response = await request(app)
          .post('/test')
          .send(dataWithNulls)
          .expect(200);

        expect(response.body.data.title).toBe('Task title');
        expect(response.body.data.description).toBe(null);
      });
    });

    describe('rateLimiter', () => {
      beforeEach(() => {
        app.use(rateLimiter);
        app.get('/test', (req, res) => {
          res.json({ success: true });
        });
        app.use(errorHandler);
      });

      test('allows requests within rate limit', async () => {
        const response = await request(app)
          .get('/test')
          .expect(200);

        expect(response.body.success).toBe(true);
      });

      test('includes rate limit headers', async () => {
        const response = await request(app)
          .get('/test')
          .expect(200);

        expect(response.headers).toHaveProperty('x-ratelimit-limit');
        expect(response.headers).toHaveProperty('x-ratelimit-remaining');
        expect(response.headers).toHaveProperty('x-ratelimit-reset');
      });

      test('tracks different IPs separately', async () => {
        // This is a simplified test - in practice, rate limiting by IP
        // would require more sophisticated testing with different source IPs
        
        const response1 = await request(app)
          .get('/test')
          .set('X-Forwarded-For', '192.168.1.1')
          .expect(200);

        const response2 = await request(app)
          .get('/test')
          .set('X-Forwarded-For', '192.168.1.2')
          .expect(200);

        expect(response1.body.success).toBe(true);
        expect(response2.body.success).toBe(true);
      });

      // Note: Testing actual rate limiting would require making many requests
      // which is not practical in unit tests. Integration tests would be better.
    });
  });

  describe('Middleware Integration', () => {
    let app;

    beforeEach(() => {
      app = express();
      app.use(express.json());
      app.use(rateLimiter);
      app.use(sanitizeInput);

      const schema = Joi.object({
        title: Joi.string().min(1).max(100).required()
      });

      app.post('/integration-test', validateRequest(schema), (req, res) => {
        res.json({ success: true, data: req.body });
      });

      app.use(errorHandler);
    });

    test('middleware chain works together', async () => {
      const testData = { title: '  <script>alert("test")</script>  ' };

      const response = await request(app)
        .post('/integration-test')
        .send(testData)
        .expect(200);

      // Should be sanitized and trimmed
      expect(response.body.data.title).toBe('&lt;script&gt;alert("test")&lt;/script&gt;');
    });

    test('validation error is properly handled', async () => {
      const invalidData = { title: '' };

      const response = await request(app)
        .post('/integration-test')
        .send(invalidData)
        .expect(400);

      expect(response.body).toMatchObject({
        error: true,
        message: expect.stringContaining('validation')
      });
    });

    test('middleware order is respected', async () => {
      // Rate limiter -> sanitizer -> validator -> error handler
      // Each should process in order

      const response = await request(app)
        .post('/integration-test')
        .send({ title: '<b>Test</b>' })
        .expect(200);

      // Should have rate limit headers
      expect(response.headers).toHaveProperty('x-ratelimit-limit');
      
      // Should be sanitized
      expect(response.body.data.title).toBe('&lt;b&gt;Test&lt;/b&gt;');
    });
  });

  describe('Edge Cases and Error Conditions', () => {
    test('handles malformed JSON gracefully', async () => {
      const app = express();
      app.use(express.json());
      app.use(sanitizeInput);
      app.post('/test', (req, res) => res.json({ success: true }));
      app.use(errorHandler);

      const response = await request(app)
        .post('/test')
        .set('Content-Type', 'application/json')
        .send('{ invalid json }')
        .expect(400);

      expect(response.body.error).toBe(true);
    });

    test('handles oversized payloads', async () => {
      const app = express();
      app.use(express.json({ limit: '1kb' }));
      app.use(sanitizeInput);
      app.post('/test', (req, res) => res.json({ success: true }));
      app.use(errorHandler);

      const largePayload = { title: 'a'.repeat(2000) };

      const response = await request(app)
        .post('/test')
        .send(largePayload)
        .expect(413);

      expect(response.body.error).toBe(true);
    });

    test('handles missing content-type header', async () => {
      const app = express();
      app.use(express.json());
      app.use(sanitizeInput);
      app.post('/test', (req, res) => res.json({ success: true, body: req.body }));
      app.use(errorHandler);

      const response = await request(app)
        .post('/test')
        .send('plain text data')
        .expect(200);

      // Should handle gracefully even without proper content-type
      expect(response.body.success).toBe(true);
    });
  });
});