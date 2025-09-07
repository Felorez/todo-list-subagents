// Visual regression tests using Playwright
const { test, expect } = require('@playwright/test');

// Page object for consistent setup
class TodoPageVisual {
  constructor(page) {
    this.page = page;
  }

  async goto() {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
  }

  async addSampleTasks() {
    const tasks = [
      'Complete visual regression tests',
      'Review UI components',
      'Fix styling issues',
      'Update documentation'
    ];

    for (const [index, task] of tasks.entries()) {
      await this.page.getByLabel('New task description').fill(task);
      await this.page.getByLabel('Add new task').click();
      await this.page.waitForLoadState('networkidle');
      
      // Mark some as completed
      if (index % 2 === 1) {
        const checkboxes = await this.page.locator('input[type="checkbox"]').all();
        await checkboxes[index].click();
      }
    }
  }

  async setupDarkMode() {
    // If dark mode is implemented
    await this.page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'dark');
    });
  }

  async setupHighContrast() {
    // If high contrast mode is implemented
    await this.page.evaluate(() => {
      document.documentElement.setAttribute('data-contrast', 'high');
    });
  }
}

test.describe('Visual Regression Tests', () => {
  let todoPage;

  test.beforeEach(async ({ page }) => {
    todoPage = new TodoPageVisual(page);
  });

  test.describe('Component Screenshots', () => {
    test('empty state appearance', async ({ page }) => {
      await todoPage.goto();
      
      // Screenshot of empty state
      await expect(page).toHaveScreenshot('empty-state.png', {
        fullPage: true,
        animations: 'disabled'
      });
    });

    test('task form component', async ({ page }) => {
      await todoPage.goto();
      
      // Focus on the form to show focus states
      await page.getByLabel('New task description').focus();
      
      // Screenshot of just the form area
      const formSection = page.locator('.app__section').first();
      await expect(formSection).toHaveScreenshot('task-form.png');
    });

    test('task list with various states', async ({ page }) => {
      await todoPage.goto();
      await todoPage.addSampleTasks();
      
      // Screenshot of task list
      const taskList = page.locator('#task-list');
      await expect(taskList).toHaveScreenshot('task-list-mixed-states.png');
    });

    test('filter buttons component', async ({ page }) => {
      await todoPage.goto();
      await todoPage.addSampleTasks();
      
      // Screenshot of filter buttons
      const filterSection = page.locator('.filter-buttons').first();
      await expect(filterSection).toHaveScreenshot('filter-buttons.png');
    });

    test('task statistics component', async ({ page }) => {
      await todoPage.goto();
      await todoPage.addSampleTasks();
      
      // Screenshot of task stats
      const statsSection = page.locator('.task-stats').first();
      await expect(statsSection).toHaveScreenshot('task-stats.png');
    });

    test('individual task item states', async ({ page }) => {
      await todoPage.goto();
      
      // Add one task for testing different states
      await page.getByLabel('New task description').fill('Test task for visual states');
      await page.getByLabel('Add new task').click();
      await page.waitForLoadState('networkidle');
      
      const taskItem = page.locator('.task-item').first();
      
      // Normal state
      await expect(taskItem).toHaveScreenshot('task-item-normal.png');
      
      // Hover state
      await taskItem.hover();
      await expect(taskItem).toHaveScreenshot('task-item-hover.png');
      
      // Focus state
      const taskInput = taskItem.locator('input[type="text"]');
      await taskInput.focus();
      await expect(taskItem).toHaveScreenshot('task-item-focus.png');
      
      // Completed state
      const checkbox = taskItem.locator('input[type="checkbox"]');
      await checkbox.click();
      await expect(taskItem).toHaveScreenshot('task-item-completed.png');
    });
  });

  test.describe('Full Page Screenshots', () => {
    test('complete application layout', async ({ page }) => {
      await todoPage.goto();
      await todoPage.addSampleTasks();
      
      // Full page screenshot
      await expect(page).toHaveScreenshot('full-application.png', {
        fullPage: true,
        animations: 'disabled'
      });
    });

    test('application with error state', async ({ page }) => {
      await todoPage.goto();
      
      // Trigger an error (try to add a very long task)
      const longTask = 'a'.repeat(501);
      await page.getByLabel('New task description').fill(longTask);
      await page.getByLabel('Add new task').click();
      
      // Wait for error to appear
      await page.waitForSelector('[role="alert"]');
      
      await expect(page).toHaveScreenshot('application-with-error.png', {
        fullPage: true
      });
    });

    test('application with loading state', async ({ page }) => {
      // Mock slow API response
      await page.route('**/api/tasks', async route => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        await route.continue();
      });
      
      await todoPage.goto();
      
      // Start an operation that triggers loading
      await page.getByLabel('New task description').fill('Loading test task');
      await page.getByLabel('Add new task').click();
      
      // Capture loading state
      await expect(page).toHaveScreenshot('application-loading.png', {
        fullPage: true
      });
    });
  });

  test.describe('Responsive Design Screenshots', () => {
    test('mobile viewport', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await todoPage.goto();
      await todoPage.addSampleTasks();
      
      await expect(page).toHaveScreenshot('mobile-layout.png', {
        fullPage: true
      });
    });

    test('tablet viewport', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });
      await todoPage.goto();
      await todoPage.addSampleTasks();
      
      await expect(page).toHaveScreenshot('tablet-layout.png', {
        fullPage: true
      });
    });

    test('desktop viewport', async ({ page }) => {
      await page.setViewportSize({ width: 1920, height: 1080 });
      await todoPage.goto();
      await todoPage.addSampleTasks();
      
      await expect(page).toHaveScreenshot('desktop-layout.png', {
        fullPage: true
      });
    });

    test('small desktop viewport', async ({ page }) => {
      await page.setViewportSize({ width: 1024, height: 768 });
      await todoPage.goto();
      await todoPage.addSampleTasks();
      
      await expect(page).toHaveScreenshot('small-desktop-layout.png', {
        fullPage: true
      });
    });
  });

  test.describe('Theme and Accessibility Screenshots', () => {
    test('dark mode appearance', async ({ page }) => {
      await todoPage.goto();
      await todoPage.setupDarkMode();
      await todoPage.addSampleTasks();
      
      // Wait for theme transition
      await page.waitForTimeout(300);
      
      await expect(page).toHaveScreenshot('dark-mode.png', {
        fullPage: true,
        animations: 'disabled'
      });
    });

    test('high contrast mode', async ({ page }) => {
      await todoPage.goto();
      await todoPage.setupHighContrast();
      await todoPage.addSampleTasks();
      
      await expect(page).toHaveScreenshot('high-contrast.png', {
        fullPage: true,
        animations: 'disabled'
      });
    });

    test('focus indicators visibility', async ({ page }) => {
      await todoPage.goto();
      await todoPage.addSampleTasks();
      
      // Tab through interactive elements to show focus
      await page.keyboard.press('Tab'); // Task input
      await page.waitForTimeout(100);
      await expect(page).toHaveScreenshot('focus-task-input.png');
      
      await page.keyboard.press('Tab'); // Add button
      await page.waitForTimeout(100);
      await expect(page).toHaveScreenshot('focus-add-button.png');
      
      await page.keyboard.press('Tab'); // First filter button
      await page.waitForTimeout(100);
      await expect(page).toHaveScreenshot('focus-filter-button.png');
    });
  });

  test.describe('Filter State Screenshots', () => {
    test('all tasks filter active', async ({ page }) => {
      await todoPage.goto();
      await todoPage.addSampleTasks();
      
      // All filter should be active by default
      await expect(page).toHaveScreenshot('filter-all-active.png', {
        clip: { x: 0, y: 200, width: 800, height: 400 }
      });
    });

    test('active tasks filter', async ({ page }) => {
      await todoPage.goto();
      await todoPage.addSampleTasks();
      
      await page.getByText('Active').click();
      await page.waitForLoadState('networkidle');
      
      await expect(page).toHaveScreenshot('filter-active-tasks.png', {
        clip: { x: 0, y: 200, width: 800, height: 400 }
      });
    });

    test('completed tasks filter', async ({ page }) => {
      await todoPage.goto();
      await todoPage.addSampleTasks();
      
      await page.getByText('Completed').click();
      await page.waitForLoadState('networkidle');
      
      await expect(page).toHaveScreenshot('filter-completed-tasks.png', {
        clip: { x: 0, y: 200, width: 800, height: 400 }
      });
    });

    test('empty filter states', async ({ page }) => {
      await todoPage.goto();
      
      // Add only completed tasks
      await page.getByLabel('New task description').fill('Completed task');
      await page.getByLabel('Add new task').click();
      const checkbox = page.locator('input[type="checkbox"]').first();
      await checkbox.click();
      
      // View active filter (should be empty)
      await page.getByText('Active').click();
      await page.waitForLoadState('networkidle');
      
      await expect(page).toHaveScreenshot('filter-empty-active.png', {
        fullPage: true
      });
    });
  });

  test.describe('Edge Cases and Error States', () => {
    test('very long task text', async ({ page }) => {
      await todoPage.goto();
      
      const longText = 'This is a very long task text that should test how the UI handles overflow and wrapping. '.repeat(5);
      
      await page.getByLabel('New task description').fill(longText);
      await page.getByLabel('Add new task').click();
      await page.waitForLoadState('networkidle');
      
      const taskItem = page.locator('.task-item').first();
      await expect(taskItem).toHaveScreenshot('long-task-text.png');
    });

    test('special characters in tasks', async ({ page }) => {
      await todoPage.goto();
      
      const specialTasks = [
        'Task with émojis 🎉 🚀 ✅',
        'Task with <HTML> & special chars',
        'Task with "quotes" and \'apostrophes\'',
        'Task with numbers: 123456789'
      ];
      
      for (const task of specialTasks) {
        await page.getByLabel('New task description').fill(task);
        await page.getByLabel('Add new task').click();
        await page.waitForLoadState('networkidle');
      }
      
      const taskList = page.locator('#task-list');
      await expect(taskList).toHaveScreenshot('special-characters.png');
    });

    test('maximum number of tasks', async ({ page }) => {
      await todoPage.goto();
      
      // Add many tasks to test scroll behavior
      for (let i = 1; i <= 20; i++) {
        await page.getByLabel('New task description').fill(`Task ${i.toString().padStart(2, '0')}`);
        await page.getByLabel('Add new task').click();
        
        // Only wait for network idle every 5 tasks for speed
        if (i % 5 === 0) {
          await page.waitForLoadState('networkidle');
        }
      }
      
      await page.waitForLoadState('networkidle');
      
      await expect(page).toHaveScreenshot('many-tasks.png', {
        fullPage: true
      });
    });

    test('form validation error styling', async ({ page }) => {
      await todoPage.goto();
      
      // Trigger validation error
      const veryLongTask = 'a'.repeat(501);
      await page.getByLabel('New task description').fill(veryLongTask);
      await page.getByLabel('Add new task').click();
      
      // Wait for error to appear
      await page.waitForSelector('[role="alert"]');
      
      // Screenshot of form with error
      const formSection = page.locator('.app__section').first();
      await expect(formSection).toHaveScreenshot('form-validation-error.png');
    });
  });

  test.describe('Animation and Transition Screenshots', () => {
    test('task addition animation', async ({ page }) => {
      await todoPage.goto();
      
      // Add task and capture the moment it appears
      await page.getByLabel('New task description').fill('Animation test task');
      await page.getByLabel('Add new task').click();
      
      // Small delay to catch animation
      await page.waitForTimeout(150);
      
      await expect(page).toHaveScreenshot('task-addition-animation.png', {
        animations: 'allow' // Allow animations for this test
      });
    });

    test('task completion transition', async ({ page }) => {
      await todoPage.goto();
      
      await page.getByLabel('New task description').fill('Transition test task');
      await page.getByLabel('Add new task').click();
      await page.waitForLoadState('networkidle');
      
      // Click checkbox and capture transition
      const checkbox = page.locator('input[type="checkbox"]').first();
      await checkbox.click();
      
      // Small delay to catch transition
      await page.waitForTimeout(150);
      
      const taskItem = page.locator('.task-item').first();
      await expect(taskItem).toHaveScreenshot('task-completion-transition.png', {
        animations: 'allow'
      });
    });

    test('filter transition', async ({ page }) => {
      await todoPage.goto();
      await todoPage.addSampleTasks();
      
      // Switch filter and capture transition
      await page.getByText('Active').click();
      
      // Small delay to catch transition
      await page.waitForTimeout(150);
      
      await expect(page).toHaveScreenshot('filter-transition.png', {
        animations: 'allow'
      });
    });
  });

  test.describe('Print Styles', () => {
    test('print layout', async ({ page }) => {
      await todoPage.goto();
      await todoPage.addSampleTasks();
      
      // Emulate print media
      await page.emulateMedia({ media: 'print' });
      
      await expect(page).toHaveScreenshot('print-layout.png', {
        fullPage: true
      });
    });
  });

  test.describe('Browser-Specific Screenshots', () => {
    test('cross-browser form styling', async ({ page, browserName }) => {
      await todoPage.goto();
      
      const formSection = page.locator('.app__section').first();
      await expect(formSection).toHaveScreenshot(`form-styling-${browserName}.png`);
    });

    test('cross-browser task item styling', async ({ page, browserName }) => {
      await todoPage.goto();
      
      await page.getByLabel('New task description').fill('Cross-browser test task');
      await page.getByLabel('Add new task').click();
      await page.waitForLoadState('networkidle');
      
      const taskItem = page.locator('.task-item').first();
      await expect(taskItem).toHaveScreenshot(`task-item-${browserName}.png`);
    });
  });
});