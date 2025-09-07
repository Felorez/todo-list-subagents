// Performance testing suite
const { test, expect } = require('@playwright/test');

// Custom performance measurement utilities
class PerformanceMonitor {
  constructor(page) {
    this.page = page;
    this.metrics = [];
  }

  async startMeasurement(name) {
    await this.page.evaluate((measurementName) => {
      window.performance.mark(`${measurementName}-start`);
    }, name);
  }

  async endMeasurement(name) {
    const duration = await this.page.evaluate((measurementName) => {
      window.performance.mark(`${measurementName}-end`);
      window.performance.measure(measurementName, `${measurementName}-start`, `${measurementName}-end`);
      
      const measure = window.performance.getEntriesByName(measurementName)[0];
      return measure.duration;
    }, name);
    
    this.metrics.push({ name, duration });
    return duration;
  }

  async getNavigationMetrics() {
    return await this.page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0];
      return {
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
        loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
        domInteractive: navigation.domInteractive - navigation.navigationStart,
        firstContentfulPaint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0,
        timeToFirstByte: navigation.responseStart - navigation.requestStart
      };
    });
  }

  async getCoreWebVitals() {
    return await this.page.evaluate(() => {
      return new Promise((resolve) => {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const vitals = {};
          
          entries.forEach((entry) => {
            if (entry.entryType === 'largest-contentful-paint') {
              vitals.lcp = entry.startTime;
            }
            if (entry.entryType === 'first-input') {
              vitals.fid = entry.processingStart - entry.startTime;
            }
            if (entry.entryType === 'layout-shift' && !entry.hadRecentInput) {
              vitals.cls = (vitals.cls || 0) + entry.value;
            }
          });
          
          if (Object.keys(vitals).length > 0) {
            resolve(vitals);
          }
        });
        
        observer.observe({ entryTypes: ['largest-contentful-paint', 'first-input', 'layout-shift'] });
        
        // Fallback after 5 seconds
        setTimeout(() => resolve({}), 5000);
      });
    });
  }

  async measureResourceLoadTimes() {
    return await this.page.evaluate(() => {
      const resources = performance.getEntriesByType('resource');
      return resources.map(resource => ({
        name: resource.name,
        duration: resource.duration,
        size: resource.transferSize,
        type: resource.initiatorType
      }));
    });
  }

  getMetrics() {
    return this.metrics;
  }

  getAverageMetric(name) {
    const matchingMetrics = this.metrics.filter(m => m.name === name);
    if (matchingMetrics.length === 0) return 0;
    
    const sum = matchingMetrics.reduce((acc, m) => acc + m.duration, 0);
    return sum / matchingMetrics.length;
  }
}

test.describe('Performance Tests', () => {
  let monitor;

  test.beforeEach(async ({ page }) => {
    monitor = new PerformanceMonitor(page);
  });

  test.describe('Page Load Performance', () => {
    test('initial page load meets performance budgets', async ({ page }) => {
      await monitor.startMeasurement('page-load');
      
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      const loadTime = await monitor.endMeasurement('page-load');
      
      // Performance budgets
      expect(loadTime).toBeLessThan(3000); // 3 seconds max
      
      const navMetrics = await monitor.getNavigationMetrics();
      
      expect(navMetrics.domContentLoaded).toBeLessThan(1500); // 1.5 seconds
      expect(navMetrics.timeToFirstByte).toBeLessThan(500); // 500ms
    });

    test('Core Web Vitals meet Google standards', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      const vitals = await monitor.getCoreWebVitals();
      
      // Google's Core Web Vitals thresholds
      if (vitals.lcp) {
        expect(vitals.lcp).toBeLessThan(2500); // LCP < 2.5s
      }
      
      if (vitals.fid) {
        expect(vitals.fid).toBeLessThan(100); // FID < 100ms
      }
      
      if (vitals.cls) {
        expect(vitals.cls).toBeLessThan(0.1); // CLS < 0.1
      }
    });

    test('resource loading is optimized', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      const resources = await monitor.measureResourceLoadTimes();
      
      // Check critical resources load quickly
      const jsResources = resources.filter(r => r.name.includes('.js'));
      const cssResources = resources.filter(r => r.name.includes('.css'));
      
      jsResources.forEach(resource => {
        expect(resource.duration).toBeLessThan(1000); // JS files < 1s
      });
      
      cssResources.forEach(resource => {
        expect(resource.duration).toBeLessThan(500); // CSS files < 500ms
      });
      
      // Check total resource count is reasonable
      expect(resources.length).toBeLessThan(20); // Not too many resources
    });

    test('handles slow network conditions gracefully', async ({ page, context }) => {
      // Simulate slow 3G connection
      await context.route('**/*', async route => {
        await new Promise(resolve => setTimeout(resolve, 100)); // Add 100ms delay
        await route.continue();
      });
      
      await monitor.startMeasurement('slow-network-load');
      
      await page.goto('/');
      await page.waitForSelector('h1', { timeout: 10000 });
      
      const loadTime = await monitor.endMeasurement('slow-network-load');
      
      // Should still be usable even on slow networks
      expect(loadTime).toBeLessThan(10000); // 10 seconds max
      
      // Critical content should be visible
      await expect(page.getByText('Mini ToDo')).toBeVisible();
      await expect(page.getByLabel('New task description')).toBeVisible();
    });
  });

  test.describe('Runtime Performance', () => {
    test('task addition is fast', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      const input = page.getByLabel('New task description');
      const addButton = page.getByLabel('Add new task');
      
      // Measure multiple task additions
      const iterations = 10;
      
      for (let i = 0; i < iterations; i++) {
        await monitor.startMeasurement('task-addition');
        
        await input.fill(`Performance test task ${i}`);
        await addButton.click();
        await page.waitForSelector(`text=Performance test task ${i}`);
        
        await monitor.endMeasurement('task-addition');
      }
      
      const averageTime = monitor.getAverageMetric('task-addition');
      expect(averageTime).toBeLessThan(200); // Each addition < 200ms
    });

    test('task filtering is responsive', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Add some tasks first
      const input = page.getByLabel('New task description');
      for (let i = 0; i < 20; i++) {
        await input.fill(`Filter test task ${i}`);
        await page.getByLabel('Add new task').click();
        await page.waitForLoadState('networkidle');
      }
      
      // Toggle some tasks as completed
      const checkboxes = await page.locator('input[type="checkbox"]').all();
      for (let i = 0; i < checkboxes.length; i += 2) {
        await checkboxes[i].click();
      }
      
      // Measure filter switching performance
      const filters = ['All', 'Active', 'Completed'];
      
      for (const filter of filters) {
        await monitor.startMeasurement(`filter-${filter.toLowerCase()}`);
        
        await page.getByText(filter).click();
        await page.waitForLoadState('networkidle');
        
        await monitor.endMeasurement(`filter-${filter.toLowerCase()}`);
      }
      
      // Each filter switch should be fast
      filters.forEach(filter => {
        const filterTime = monitor.getAverageMetric(`filter-${filter.toLowerCase()}`);
        expect(filterTime).toBeLessThan(100); // Filter switch < 100ms
      });
    });

    test('handles large number of tasks efficiently', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Add many tasks
      const taskCount = 100;
      const input = page.getByLabel('New task description');
      const addButton = page.getByLabel('Add new task');
      
      await monitor.startMeasurement('bulk-task-creation');
      
      for (let i = 0; i < taskCount; i++) {
        await input.fill(`Bulk task ${i}`);
        await addButton.click();
        
        // Only wait for network idle every 10 tasks to speed up the test
        if (i % 10 === 0) {
          await page.waitForLoadState('networkidle');
        }
      }
      
      await page.waitForLoadState('networkidle');
      const bulkTime = await monitor.endMeasurement('bulk-task-creation');
      
      // Should handle bulk operations reasonably
      expect(bulkTime).toBeLessThan(30000); // 30 seconds for 100 tasks
      
      // Test interaction performance with many tasks
      await monitor.startMeasurement('large-list-interaction');
      
      await page.getByText('Active').click();
      await page.waitForLoadState('networkidle');
      
      const interactionTime = await monitor.endMeasurement('large-list-interaction');
      expect(interactionTime).toBeLessThan(500); // Still responsive
    });

    test('task editing performance is acceptable', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Add a task to edit
      const input = page.getByLabel('New task description');
      await input.fill('Task to edit');
      await page.getByLabel('Add new task').click();
      await page.waitForLoadState('networkidle');
      
      // Find the task input
      const taskInput = page.locator('input[value="Task to edit"]');
      
      // Measure edit performance
      await monitor.startMeasurement('task-edit');
      
      await taskInput.click();
      await taskInput.fill('Edited task text');
      await taskInput.press('Enter');
      await page.waitForSelector('text=Edited task text');
      
      const editTime = await monitor.endMeasurement('task-edit');
      expect(editTime).toBeLessThan(300); // Edit operation < 300ms
    });

    test('memory usage remains stable', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Get initial memory usage
      const initialMemory = await page.evaluate(() => {
        if (performance.memory) {
          return performance.memory.usedJSHeapSize;
        }
        return 0;
      });
      
      // Perform many operations that could cause memory leaks
      const operations = 50;
      
      for (let i = 0; i < operations; i++) {
        // Add task
        await page.getByLabel('New task description').fill(`Memory test ${i}`);
        await page.getByLabel('Add new task').click();
        
        // Toggle completion
        const checkbox = page.locator('input[type="checkbox"]').last();
        await checkbox.click();
        
        // Edit task
        const taskInput = page.locator('input[type="text"]').last();
        await taskInput.click();
        await taskInput.fill(`Edited memory test ${i}`);
        await taskInput.press('Enter');
        
        // Delete task
        const deleteButton = page.locator('button[aria-label*="delete"]').last();
        await deleteButton.click();
        
        if (i % 10 === 0) {
          await page.waitForLoadState('networkidle');
        }
      }
      
      await page.waitForLoadState('networkidle');
      
      // Check final memory usage
      const finalMemory = await page.evaluate(() => {
        if (performance.memory) {
          return performance.memory.usedJSHeapSize;
        }
        return 0;
      });
      
      if (initialMemory > 0 && finalMemory > 0) {
        const memoryIncrease = finalMemory - initialMemory;
        const memoryIncreaseRatio = memoryIncrease / initialMemory;
        
        // Memory shouldn't increase by more than 200%
        expect(memoryIncreaseRatio).toBeLessThan(2);
      }
    });
  });

  test.describe('Animation and Interaction Performance', () => {
    test('animations run at 60fps', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Measure frame rate during animations (if any)
      const frameRate = await page.evaluate(() => {
        return new Promise((resolve) => {
          let frameCount = 0;
          const startTime = performance.now();
          
          function countFrames() {
            frameCount++;
            if (performance.now() - startTime < 1000) {
              requestAnimationFrame(countFrames);
            } else {
              resolve(frameCount);
            }
          }
          
          requestAnimationFrame(countFrames);
        });
      });
      
      // Should maintain good frame rate
      expect(frameRate).toBeGreaterThan(45); // At least 45fps
    });

    test('scroll performance is smooth', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Add many tasks to enable scrolling
      const input = page.getByLabel('New task description');
      for (let i = 0; i < 50; i++) {
        await input.fill(`Scroll test task ${i}`);
        await page.getByLabel('Add new task').click();
      }
      
      await page.waitForLoadState('networkidle');
      
      // Measure scroll performance
      await monitor.startMeasurement('scroll-performance');
      
      // Scroll through the task list
      const taskList = page.locator('#task-list');
      await taskList.scrollIntoView();
      
      for (let i = 0; i < 10; i++) {
        await page.mouse.wheel(0, 100);
        await page.waitForTimeout(50);
      }
      
      const scrollTime = await monitor.endMeasurement('scroll-performance');
      expect(scrollTime).toBeLessThan(1000); // Smooth scrolling
    });
  });

  test.describe('Network Performance', () => {
    test('minimizes API calls', async ({ page }) => {
      const apiCalls = [];
      
      // Track API calls
      await page.route('**/api/**', route => {
        apiCalls.push({
          url: route.request().url(),
          method: route.request().method(),
          timestamp: Date.now()
        });
        route.continue();
      });
      
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Add a few tasks
      const input = page.getByLabel('New task description');
      for (let i = 0; i < 3; i++) {
        await input.fill(`API test task ${i}`);
        await page.getByLabel('Add new task').click();
        await page.waitForLoadState('networkidle');
      }
      
      // Should not make excessive API calls
      const postCalls = apiCalls.filter(call => call.method === 'POST');
      expect(postCalls.length).toBe(3); // One per task
      
      // Should not have redundant GET calls
      const getCalls = apiCalls.filter(call => call.method === 'GET');
      expect(getCalls.length).toBeLessThanOrEqual(5); // Initial load + updates
    });

    test('handles API latency gracefully', async ({ page, context }) => {
      // Add artificial latency to API calls
      await context.route('**/api/**', async route => {
        await new Promise(resolve => setTimeout(resolve, 500)); // 500ms delay
        await route.continue();
      });
      
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      await monitor.startMeasurement('high-latency-operation');
      
      const input = page.getByLabel('New task description');
      await input.fill('Latency test task');
      await page.getByLabel('Add new task').click();
      
      // Should show loading state
      await expect(page.getByLabel('Add new task')).toBeDisabled();
      
      await page.waitForSelector('text=Latency test task');
      
      const operationTime = await monitor.endMeasurement('high-latency-operation');
      
      // Should handle latency but still complete operation
      expect(operationTime).toBeGreaterThan(500); // Includes API delay
      expect(operationTime).toBeLessThan(2000); // But not excessive
    });
  });

  test.describe('Stress Testing', () => {
    test('handles rapid user interactions', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      await monitor.startMeasurement('rapid-interactions');
      
      const input = page.getByLabel('New task description');
      const addButton = page.getByLabel('Add new task');
      
      // Rapid task addition
      for (let i = 0; i < 10; i++) {
        await input.fill(`Rapid task ${i}`);
        await addButton.click();
        // Don't wait for network idle - test rapid succession
      }
      
      // Wait for all operations to complete
      await page.waitForLoadState('networkidle');
      
      const rapidTime = await monitor.endMeasurement('rapid-interactions');
      
      // Should handle rapid interactions without breaking
      expect(rapidTime).toBeLessThan(5000); // 5 seconds for 10 rapid operations
      
      // All tasks should be present
      for (let i = 0; i < 10; i++) {
        await expect(page.getByText(`Rapid task ${i}`)).toBeVisible();
      }
    });

    test('performance degrades gracefully under load', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Create a large dataset
      const taskCount = 200;
      const input = page.getByLabel('New task description');
      
      await monitor.startMeasurement('stress-test-creation');
      
      for (let i = 0; i < taskCount; i++) {
        await input.fill(`Stress test task ${i}`);
        await page.getByLabel('Add new task').click();
        
        // Measure performance every 50 tasks
        if (i % 50 === 49) {
          await page.waitForLoadState('networkidle');
          
          await monitor.startMeasurement(`interaction-at-${i + 1}`);
          await page.getByText('Active').click();
          await page.getByText('All').click();
          await monitor.endMeasurement(`interaction-at-${i + 1}`);
        }
      }
      
      await page.waitForLoadState('networkidle');
      const creationTime = await monitor.endMeasurement('stress-test-creation');
      
      // Even under stress, should complete
      expect(creationTime).toBeLessThan(120000); // 2 minutes max
      
      // Performance should degrade gracefully
      const interaction50 = monitor.getAverageMetric('interaction-at-50');
      const interaction150 = monitor.getAverageMetric('interaction-at-150');
      
      if (interaction50 > 0 && interaction150 > 0) {
        const degradationRatio = interaction150 / interaction50;
        expect(degradationRatio).toBeLessThan(5); // Performance shouldn't degrade by more than 5x
      }
    });
  });

  test.afterEach(async ({ page }) => {
    // Log performance metrics
    const metrics = monitor.getMetrics();
    if (metrics.length > 0) {
      console.log('Performance Metrics:', 
        metrics.map(m => `${m.name}: ${m.duration.toFixed(2)}ms`).join(', ')
      );
    }
    
    // Could also save metrics to a file for trend analysis
  });
});