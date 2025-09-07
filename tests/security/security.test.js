// Security testing suite
const request = require('supertest');
const app = require('../../server');
const { test, expect } = require('@playwright/test');

describe('Security Tests', () => {
  describe('Input Validation and Sanitization', () => {
    test('prevents XSS attacks in task titles', async () => {
      const xssPayloads = [
        '<script>alert("xss")</script>',
        '<img src="x" onerror="alert(1)">',
        'javascript:alert("xss")',
        '<svg onload="alert(1)">',
        '"><script>alert("xss")</script>',
        '<iframe src="javascript:alert(1)"></iframe>',
        '<object data="javascript:alert(1)">',
        '<embed src="javascript:alert(1)">',
        '<link rel="stylesheet" href="javascript:alert(1)">',
        '<style>@import "javascript:alert(1)"</style>'
      ];

      for (const payload of xssPayloads) {
        const response = await request(app)
          .post('/api/tasks')
          .send({ title: payload })
          .expect(201);

        // XSS payload should be sanitized
        expect(response.body.data.title).not.toContain('<script>');
        expect(response.body.data.title).not.toContain('javascript:');
        expect(response.body.data.title).not.toContain('onerror');
        expect(response.body.data.title).not.toContain('onload');
      }
    });

    test('prevents SQL injection attempts', async () => {
      const sqlPayloads = [
        "'; DROP TABLE tasks; --",
        "' OR '1'='1",
        "'; INSERT INTO tasks VALUES ('malicious'); --",
        "' UNION SELECT * FROM users --",
        "'; UPDATE tasks SET title='hacked' WHERE '1'='1'; --"
      ];

      for (const payload of sqlPayloads) {
        const response = await request(app)
          .post('/api/tasks')
          .send({ title: payload })
          .expect(201);

        // Should create task with sanitized content, not execute SQL
        expect(response.body.success).toBe(true);
        expect(response.body.data.title).toBeDefined();
      }
    });

    test('validates input lengths to prevent buffer overflow', async () => {
      const longTitle = 'a'.repeat(10000); // Very long string

      const response = await request(app)
        .post('/api/tasks')
        .send({ title: longTitle })
        .expect(400);

      expect(response.body.error).toBe(true);
      expect(response.body.message).toMatch(/validation/i);
    });

    test('rejects malformed JSON payloads', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .set('Content-Type', 'application/json')
        .send('{ invalid json }')
        .expect(400);

      expect(response.body.error).toBe(true);
    });

    test('validates data types strictly', async () => {
      const invalidPayloads = [
        { title: 123 }, // Number instead of string
        { title: true }, // Boolean instead of string
        { title: [] }, // Array instead of string
        { title: {} }, // Object instead of string
        { completed: 'yes' }, // String instead of boolean
        { completed: 1 } // Number instead of boolean
      ];

      for (const payload of invalidPayloads) {
        const response = await request(app)
          .post('/api/tasks')
          .send(payload)
          .expect(400);

        expect(response.body.error).toBe(true);
        expect(response.body.message).toMatch(/validation/i);
      }
    });

    test('prevents NoSQL injection attempts', async () => {
      const noSqlPayloads = [
        { title: { $ne: null } },
        { title: { $gt: '' } },
        { title: { $regex: '.*' } },
        { title: { $where: 'function() { return true; }' } }
      ];

      for (const payload of noSqlPayloads) {
        const response = await request(app)
          .post('/api/tasks')
          .send(payload)
          .expect(400);

        expect(response.body.error).toBe(true);
      }
    });
  });

  describe('Authentication and Authorization', () => {
    test('API endpoints are accessible (no auth required for this app)', async () => {
      // This app doesn't require authentication, but we test that endpoints respond correctly
      
      const response = await request(app)
        .get('/api/tasks')
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    test('rejects requests with suspicious headers', async () => {
      const suspiciousHeaders = {
        'X-Forwarded-Host': 'evil.com',
        'X-Original-URL': '/admin/secret',
        'X-Rewrite-URL': '/admin/secret',
        'Host': 'evil.com'
      };

      for (const [header, value] of Object.entries(suspiciousHeaders)) {
        const response = await request(app)
          .get('/api/tasks')
          .set(header, value);

        // Should not crash or reveal sensitive information
        expect([200, 400, 403]).toContain(response.status);
      }
    });
  });

  describe('CORS Security', () => {
    test('CORS headers are properly configured', async () => {
      const response = await request(app)
        .options('/api/tasks')
        .set('Origin', 'http://localhost:3000')
        .set('Access-Control-Request-Method', 'POST')
        .expect(204);

      expect(response.headers['access-control-allow-origin']).toBeDefined();
      expect(response.headers['access-control-allow-methods']).toContain('POST');
    });

    test('rejects requests from unauthorized origins in production', async () => {
      // Skip this test if not in production mode
      if (process.env.NODE_ENV !== 'production') {
        return;
      }

      const response = await request(app)
        .get('/api/tasks')
        .set('Origin', 'https://evil.com');

      // Should either reject or not include CORS headers
      if (response.status === 200) {
        expect(response.headers['access-control-allow-origin']).not.toBe('https://evil.com');
      }
    });
  });

  describe('Rate Limiting', () => {
    test('implements rate limiting on API endpoints', async () => {
      const requests = [];
      
      // Make many requests quickly
      for (let i = 0; i < 20; i++) {
        requests.push(
          request(app)
            .get('/api/tasks')
            .set('X-Forwarded-For', '192.168.1.100') // Simulate same IP
        );
      }

      const responses = await Promise.all(requests);
      
      // Some requests should be rate limited
      const rateLimitedResponses = responses.filter(r => r.status === 429);
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    });

    test('rate limiting headers are present', async () => {
      const response = await request(app)
        .get('/api/tasks')
        .expect(200);

      expect(response.headers['x-ratelimit-limit']).toBeDefined();
      expect(response.headers['x-ratelimit-remaining']).toBeDefined();
      expect(response.headers['x-ratelimit-reset']).toBeDefined();
    });
  });

  describe('HTTP Security Headers', () => {
    test('includes security headers', async () => {
      const response = await request(app)
        .get('/api/tasks')
        .expect(200);

      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBeDefined();
      expect(response.headers['x-xss-protection']).toBeDefined();
    });

    test('content-type is properly set', async () => {
      const response = await request(app)
        .get('/api/tasks')
        .expect(200);

      expect(response.headers['content-type']).toMatch(/application\/json/);
    });
  });

  describe('Error Information Disclosure', () => {
    test('does not expose sensitive information in error messages', async () => {
      // Trigger various errors and check they don't leak info
      
      const response = await request(app)
        .get('/api/tasks/invalid-id-format')
        .expect(400);

      expect(response.body.message).not.toMatch(/stack|trace|path|directory/i);
      expect(response.body).not.toHaveProperty('stack');
    });

    test('does not expose internal paths or system info', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({ title: '' })
        .expect(400);

      const responseText = JSON.stringify(response.body);
      expect(responseText).not.toMatch(/\/home|\/usr|\/var|C:\\/);
      expect(responseText).not.toMatch(/node_modules|package\.json/);
    });

    test('generic error messages in production', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      // Simulate server error
      const response = await request(app)
        .get('/api/nonexistent-endpoint')
        .expect(404);

      expect(response.body.message).not.toContain('ENOENT');
      expect(response.body.message).not.toContain('Cannot read property');

      process.env.NODE_ENV = originalEnv;
    });
  });

  describe('Request Size Limits', () => {
    test('rejects oversized requests', async () => {
      const largePayload = {
        title: 'a'.repeat(1024 * 1024 * 15) // 15MB
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(largePayload)
        .expect(413);

      expect(response.body.error).toBe(true);
    });

    test('handles deeply nested objects', async () => {
      // Create deeply nested object
      let deepObject = { title: 'test' };
      for (let i = 0; i < 1000; i++) {
        deepObject = { nested: deepObject };
      }

      const response = await request(app)
        .post('/api/tasks')
        .send(deepObject)
        .expect(400);

      expect(response.body.error).toBe(true);
    });
  });

  describe('Path Traversal Protection', () => {
    test('prevents directory traversal in API paths', async () => {
      const traversalPaths = [
        '../../../etc/passwd',
        '..\\..\\..\\windows\\system32\\config\\sam',
        '%2e%2e%2f%2e%2e%2f%2e%2e%2fetc%2fpasswd',
        '....//....//....//etc/passwd'
      ];

      for (const path of traversalPaths) {
        const response = await request(app)
          .get(`/api/tasks/${path}`)
          .expect(404);

        expect(response.body.message).not.toContain('passwd');
        expect(response.body.message).not.toContain('system32');
      }
    });
  });

  describe('Content Security Policy', () => {
    test('CSP headers protect against XSS', async () => {
      // Test if CSP headers are set (this would be more relevant for serving HTML)
      const response = await request(app)
        .get('/health')
        .expect(200);

      // For API endpoints, CSP might not be as critical, but good practice
      if (response.headers['content-security-policy']) {
        expect(response.headers['content-security-policy']).not.toContain("'unsafe-eval'");
        expect(response.headers['content-security-policy']).not.toContain("'unsafe-inline'");
      }
    });
  });

  describe('Timing Attack Prevention', () => {
    test('consistent response times for valid/invalid IDs', async () => {
      const validId = 'valid-task-id';
      const invalidId = 'invalid-task-id';

      const validStartTime = Date.now();
      await request(app).get(`/api/tasks/${validId}`);
      const validEndTime = Date.now();

      const invalidStartTime = Date.now();
      await request(app).get(`/api/tasks/${invalidId}`);
      const invalidEndTime = Date.now();

      const validTime = validEndTime - validStartTime;
      const invalidTime = invalidEndTime - invalidStartTime;

      // Response times should be similar to prevent timing attacks
      const timeDifference = Math.abs(validTime - invalidTime);
      expect(timeDifference).toBeLessThan(100); // Less than 100ms difference
    });
  });

  describe('Protocol Security', () => {
    test('handles malformed HTTP requests gracefully', async () => {
      // Test with malformed content-type
      const response = await request(app)
        .post('/api/tasks')
        .set('Content-Type', 'application/json; charset=utf-8; boundary=something')
        .send('{ "title": "test" }')
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    test('rejects requests with suspicious methods', async () => {
      const suspiciousMethods = ['TRACE', 'TRACK', 'CONNECT'];

      for (const method of suspiciousMethods) {
        const response = await request(app)[method.toLowerCase()]?.('/api/tasks') || 
                        await request(app).get('/api/tasks'); // Fallback for unsupported methods

        // Should not execute dangerous methods
        expect([405, 404, 400]).toContain(response.status);
      }
    });
  });
});

// E2E Security Tests using Playwright
test.describe('Frontend Security Tests', () => {
  test.describe('XSS Prevention in UI', () => {
    test('sanitizes user input in task display', async ({ page }) => {
      await page.goto('/');
      
      const xssPayload = '<img src="x" onerror="window.xssTriggered=true">';
      
      await page.getByLabel('New task description').fill(xssPayload);
      await page.getByLabel('Add new task').click();
      
      // Wait for task to be added
      await page.waitForLoadState('networkidle');
      
      // Check that XSS didn't execute
      const xssTriggered = await page.evaluate(() => window.xssTriggered);
      expect(xssTriggered).toBeFalsy();
      
      // Check that content is properly escaped
      const taskContent = await page.locator('input[type="text"]').last().inputValue();
      expect(taskContent).not.toContain('<img');
    });

    test('prevents JavaScript execution in task text', async ({ page }) => {
      await page.goto('/');
      
      const jsPayload = 'javascript:alert("xss")';
      
      await page.getByLabel('New task description').fill(jsPayload);
      await page.getByLabel('Add new task').click();
      
      await page.waitForLoadState('networkidle');
      
      // Content should be treated as plain text
      const taskInput = page.locator('input[type="text"]').last();
      await expect(taskInput).toHaveValue(jsPayload);
      
      // Clicking on the task shouldn't execute JavaScript
      await taskInput.click();
      
      // No alert should appear (this would cause test to fail if it did)
      await page.waitForTimeout(1000);
    });

    test('handles special characters safely', async ({ page }) => {
      await page.goto('/');
      
      const specialChars = '&<>"\'`';
      
      await page.getByLabel('New task description').fill(specialChars);
      await page.getByLabel('Add new task').click();
      
      await page.waitForLoadState('networkidle');
      
      // Special characters should be properly encoded/escaped
      const taskInput = page.locator('input[type="text"]').last();
      await expect(taskInput).toHaveValue(specialChars);
    });
  });

  test.describe('CSRF Protection', () => {
    test('form submissions require proper origin', async ({ page, context }) => {
      await page.goto('/');
      
      // Simulate cross-origin request
      const response = await context.request.post('/api/tasks', {
        data: { title: 'CSRF test task' },
        headers: {
          'Origin': 'https://evil.com',
          'Referer': 'https://evil.com/malicious-page'
        }
      });
      
      // Should be rejected or handled appropriately
      expect([400, 403, 500]).toContain(response.status());
    });
  });

  test.describe('Client-Side Validation', () => {
    test('validates input on client side', async ({ page }) => {
      await page.goto('/');
      
      // Test empty input
      await page.getByLabel('Add new task').click();
      
      const input = page.getByLabel('New task description');
      await expect(input).toHaveAttribute('required');
      
      // Test max length
      const longText = 'a'.repeat(501);
      await input.fill(longText);
      
      const addButton = page.getByLabel('Add new task');
      await expect(addButton).toBeDisabled();
    });

    test('prevents form manipulation', async ({ page }) => {
      await page.goto('/');
      
      // Try to manipulate form validation with JavaScript
      await page.evaluate(() => {
        const input = document.querySelector('input[type="text"]');
        input.removeAttribute('maxlength');
        input.removeAttribute('required');
      });
      
      // Validation should still work server-side
      const longText = 'a'.repeat(501);
      await page.getByLabel('New task description').fill(longText);
      await page.getByLabel('Add new task').click();
      
      // Should show error message
      await expect(page.locator('[role="alert"]')).toBeVisible();
    });
  });

  test.describe('Data Privacy', () => {
    test('does not expose sensitive data in DOM', async ({ page }) => {
      await page.goto('/');
      
      // Check that no sensitive information is exposed
      const pageContent = await page.content();
      
      expect(pageContent).not.toMatch(/password|secret|token|key/i);
      expect(pageContent).not.toMatch(/api[_-]?key|auth[_-]?token/i);
    });

    test('localStorage data is properly scoped', async ({ page }) => {
      await page.goto('/');
      
      // Add some tasks
      await page.getByLabel('New task description').fill('Private task');
      await page.getByLabel('Add new task').click();
      
      // Check localStorage doesn't contain unexpected data
      const localStorageData = await page.evaluate(() => {
        const data = {};
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          data[key] = localStorage.getItem(key);
        }
        return data;
      });
      
      // Should only contain expected todo-related data
      const keys = Object.keys(localStorageData);
      keys.forEach(key => {
        expect(key).toMatch(/todo|task|filter/i);
      });
    });
  });

  test.describe('Network Security', () => {
    test('uses secure communication', async ({ page, context }) => {
      // Mock HTTPS environment
      await page.goto('/');
      
      // Check that API calls are made to expected endpoints
      const requests = [];
      
      page.on('request', request => {
        if (request.url().includes('/api/')) {
          requests.push(request.url());
        }
      });
      
      await page.getByLabel('New task description').fill('Network test');
      await page.getByLabel('Add new task').click();
      
      await page.waitForLoadState('networkidle');
      
      // All API requests should be to expected domain
      requests.forEach(url => {
        expect(url).toMatch(/^https?:\/\/(localhost|127\.0\.0\.1)/);
      });
    });

    test('handles network errors securely', async ({ page, context }) => {
      // Simulate network errors
      await context.route('**/api/**', route => route.abort());
      
      await page.goto('/');
      
      await page.getByLabel('New task description').fill('Error test');
      await page.getByLabel('Add new task').click();
      
      // Should show user-friendly error, not technical details
      await expect(page.locator('[role="alert"]')).toBeVisible();
      
      const errorText = await page.locator('[role="alert"]').textContent();
      expect(errorText).not.toMatch(/ECONNREFUSED|500|server error/i);
    });
  });
});