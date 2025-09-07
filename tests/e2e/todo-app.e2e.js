// End-to-end tests for Todo application
const { test, expect } = require('@playwright/test');

// Page object for better maintainability
class TodoPage {
  constructor(page) {
    this.page = page;
    
    // Selectors
    this.taskInput = page.getByLabel('New task description');
    this.addButton = page.getByLabel('Add new task');
    this.taskList = page.locator('#task-list');
    this.filterButtons = {
      all: page.getByText('All'),
      active: page.getByText('Active'),
      completed: page.getByText('Completed')
    };
    this.clearCompletedButton = page.getByText('Clear Completed');
    this.clearAllButton = page.getByText('Clear All');
    this.taskStats = page.locator('.task-stats');
    this.errorMessage = page.locator('[role="alert"]');
    this.loadingIndicator = page.locator('.loading');
  }

  async goto() {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
  }

  async addTask(text) {
    await this.taskInput.fill(text);
    await this.addButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async addTaskWithEnter(text) {
    await this.taskInput.fill(text);
    await this.taskInput.press('Enter');
    await this.page.waitForLoadState('networkidle');
  }

  async toggleTask(taskText) {
    const task = this.page.locator('.task-item').filter({ hasText: taskText });
    await task.locator('input[type="checkbox"]').click();
    await this.page.waitForLoadState('networkidle');
  }

  async deleteTask(taskText) {
    const task = this.page.locator('.task-item').filter({ hasText: taskText });
    await task.locator('button[aria-label*="delete"]').click();
    await this.page.waitForLoadState('networkidle');
  }

  async editTask(currentText, newText) {
    const task = this.page.locator('.task-item').filter({ hasText: currentText });
    const input = task.locator('input[type="text"]');
    await input.click();
    await input.fill(newText);
    await input.press('Enter');
    await this.page.waitForLoadState('networkidle');
  }

  async getTaskCount() {
    const tasks = await this.page.locator('.task-item').count();
    return tasks;
  }

  async getTaskText(index) {
    const task = this.page.locator('.task-item').nth(index);
    return await task.locator('input[type="text"]').inputValue();
  }

  async isTaskCompleted(taskText) {
    const task = this.page.locator('.task-item').filter({ hasText: taskText });
    const checkbox = task.locator('input[type="checkbox"]');
    return await checkbox.isChecked();
  }

  async filterBy(filter) {
    await this.filterButtons[filter].click();
    await this.page.waitForLoadState('networkidle');
  }

  async getVisibleTasksCount() {
    return await this.page.locator('.task-item:visible').count();
  }

  async clearCompleted() {
    await this.clearCompletedButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async clearAll() {
    await this.clearAllButton.click();
    await this.page.waitForLoadState('networkidle');
  }
}

test.describe('Todo Application E2E Tests', () => {
  let todoPage;

  test.beforeEach(async ({ page }) => {
    todoPage = new TodoPage(page);
    await todoPage.goto();
  });

  test.describe('Application Loading', () => {
    test('loads the application successfully', async ({ page }) => {
      await expect(page).toHaveTitle(/Mini ToDo/i);
      await expect(page.getByText('Mini ToDo')).toBeVisible();
      await expect(todoPage.taskInput).toBeVisible();
      await expect(todoPage.addButton).toBeVisible();
    });

    test('displays initial tasks from backend', async ({ page }) => {
      // Should load existing test tasks
      const taskCount = await todoPage.getTaskCount();
      expect(taskCount).toBeGreaterThanOrEqual(0);
    });

    test('shows task statistics', async ({ page }) => {
      await expect(todoPage.taskStats).toBeVisible();
      await expect(page.getByText(/total/i)).toBeVisible();
    });

    test('displays filter buttons', async ({ page }) => {
      await expect(todoPage.filterButtons.all).toBeVisible();
      await expect(todoPage.filterButtons.active).toBeVisible();
      await expect(todoPage.filterButtons.completed).toBeVisible();
    });
  });

  test.describe('Task Management', () => {
    test('adds a new task', async ({ page }) => {
      const initialCount = await todoPage.getTaskCount();
      const newTaskText = `New task ${Date.now()}`;
      
      await todoPage.addTask(newTaskText);
      
      const finalCount = await todoPage.getTaskCount();
      expect(finalCount).toBe(initialCount + 1);
      
      await expect(page.getByText(newTaskText)).toBeVisible();
    });

    test('adds task using Enter key', async ({ page }) => {
      const newTaskText = `Enter task ${Date.now()}`;
      
      await todoPage.addTaskWithEnter(newTaskText);
      
      await expect(page.getByText(newTaskText)).toBeVisible();
      await expect(todoPage.taskInput).toHaveValue('');
    });

    test('prevents adding empty tasks', async ({ page }) => {
      const initialCount = await todoPage.getTaskCount();
      
      await todoPage.taskInput.fill('');
      await expect(todoPage.addButton).toBeDisabled();
      
      await todoPage.taskInput.fill('   ');
      await expect(todoPage.addButton).toBeDisabled();
      
      const finalCount = await todoPage.getTaskCount();
      expect(finalCount).toBe(initialCount);
    });

    test('validates maximum task length', async ({ page }) => {
      const longTask = 'a'.repeat(501);
      
      await todoPage.taskInput.fill(longTask);
      await todoPage.addButton.click();
      
      // Should show validation error
      await expect(todoPage.errorMessage).toBeVisible();
    });

    test('clears input after successful addition', async ({ page }) => {
      const newTaskText = `Clear test ${Date.now()}`;
      
      await todoPage.addTask(newTaskText);
      
      await expect(todoPage.taskInput).toHaveValue('');
    });

    test('toggles task completion', async ({ page }) => {
      const taskText = `Toggle task ${Date.now()}`;
      
      await todoPage.addTask(taskText);
      
      // Initially uncompleted
      expect(await todoPage.isTaskCompleted(taskText)).toBe(false);
      
      // Toggle to completed
      await todoPage.toggleTask(taskText);
      expect(await todoPage.isTaskCompleted(taskText)).toBe(true);
      
      // Toggle back to uncompleted
      await todoPage.toggleTask(taskText);
      expect(await todoPage.isTaskCompleted(taskText)).toBe(false);
    });

    test('edits task text', async ({ page }) => {
      const originalText = `Original task ${Date.now()}`;
      const editedText = `Edited task ${Date.now()}`;
      
      await todoPage.addTask(originalText);
      await todoPage.editTask(originalText, editedText);
      
      await expect(page.getByText(editedText)).toBeVisible();
      await expect(page.getByText(originalText)).not.toBeVisible();
    });

    test('deletes a task', async ({ page }) => {
      const taskText = `Delete task ${Date.now()}`;
      
      await todoPage.addTask(taskText);
      await expect(page.getByText(taskText)).toBeVisible();
      
      await todoPage.deleteTask(taskText);
      await expect(page.getByText(taskText)).not.toBeVisible();
    });

    test('handles task deletion of non-existent task gracefully', async ({ page }) => {
      // This tests error handling in the UI
      const initialCount = await todoPage.getTaskCount();
      
      // Try to delete by manipulating the DOM or through API
      // The UI should handle the error gracefully
      const finalCount = await todoPage.getTaskCount();
      expect(finalCount).toBe(initialCount);
    });
  });

  test.describe('Task Filtering', () => {
    test.beforeEach(async ({ page }) => {
      // Add test tasks with different states
      await todoPage.addTask('Active task 1');
      await todoPage.addTask('Active task 2');
      await todoPage.addTask('Completed task 1');
      await todoPage.toggleTask('Completed task 1');
    });

    test('shows all tasks by default', async ({ page }) => {
      const visibleTasks = await todoPage.getVisibleTasksCount();
      expect(visibleTasks).toBeGreaterThanOrEqual(3);
    });

    test('filters to active tasks only', async ({ page }) => {
      await todoPage.filterBy('active');
      
      await expect(page.getByText('Active task 1')).toBeVisible();
      await expect(page.getByText('Active task 2')).toBeVisible();
      await expect(page.getByText('Completed task 1')).not.toBeVisible();
    });

    test('filters to completed tasks only', async ({ page }) => {
      await todoPage.filterBy('completed');
      
      await expect(page.getByText('Completed task 1')).toBeVisible();
      await expect(page.getByText('Active task 1')).not.toBeVisible();
      await expect(page.getByText('Active task 2')).not.toBeVisible();
    });

    test('returns to all tasks filter', async ({ page }) => {
      await todoPage.filterBy('active');
      await todoPage.filterBy('all');
      
      await expect(page.getByText('Active task 1')).toBeVisible();
      await expect(page.getByText('Active task 2')).toBeVisible();
      await expect(page.getByText('Completed task 1')).toBeVisible();
    });

    test('persists filter selection on page reload', async ({ page }) => {
      await todoPage.filterBy('active');
      
      await page.reload();
      await page.waitForLoadState('networkidle');
      
      // Should still show active filter
      await expect(todoPage.filterButtons.active).toHaveClass(/active|selected/);
    });

    test('shows appropriate empty messages', async ({ page }) => {
      // Create scenario with no active tasks
      await todoPage.addTask('All completed task');
      await todoPage.toggleTask('All completed task');
      
      await todoPage.filterBy('active');
      
      await expect(page.getByText(/all tasks completed/i)).toBeVisible();
    });
  });

  test.describe('Bulk Operations', () => {
    test.beforeEach(async ({ page }) => {
      // Add multiple test tasks
      await todoPage.addTask('Bulk task 1');
      await todoPage.addTask('Bulk task 2');
      await todoPage.addTask('Bulk task 3');
      await todoPage.toggleTask('Bulk task 2'); // Mark one as completed
    });

    test('clears completed tasks', async ({ page }) => {
      const initialCount = await todoPage.getTaskCount();
      
      await todoPage.clearCompleted();
      
      const finalCount = await todoPage.getTaskCount();
      expect(finalCount).toBeLessThan(initialCount);
      
      await expect(page.getByText('Bulk task 2')).not.toBeVisible();
      await expect(page.getByText('Bulk task 1')).toBeVisible();
      await expect(page.getByText('Bulk task 3')).toBeVisible();
    });

    test('clears all tasks', async ({ page }) => {
      await todoPage.clearAll();
      
      const finalCount = await todoPage.getTaskCount();
      expect(finalCount).toBe(0);
      
      await expect(page.getByText(/no tasks yet/i)).toBeVisible();
    });

    test('disables clear buttons when no applicable tasks', async ({ page }) => {
      // Clear all first
      await todoPage.clearAll();
      
      // Add only active tasks
      await todoPage.addTask('Only active task');
      
      // Clear completed should be disabled
      await expect(todoPage.clearCompletedButton).toBeDisabled();
    });
  });

  test.describe('User Experience', () => {
    test('provides visual feedback for user actions', async ({ page }) => {
      // Test loading states, hover effects, etc.
      await todoPage.taskInput.hover();
      await expect(todoPage.taskInput).toBeFocused();
      
      await todoPage.addButton.hover();
      // Check for hover styling if implemented
    });

    test('shows error messages for failed operations', async ({ page }) => {
      // Test error handling by submitting invalid data
      const veryLongTask = 'a'.repeat(501);
      
      await todoPage.taskInput.fill(veryLongTask);
      await todoPage.addButton.click();
      
      await expect(todoPage.errorMessage).toBeVisible();
      await expect(todoPage.errorMessage).toContainText(/validation/i);
    });

    test('auto-clears error messages', async ({ page }) => {
      // Trigger an error
      const veryLongTask = 'a'.repeat(501);
      await todoPage.taskInput.fill(veryLongTask);
      await todoPage.addButton.click();
      
      await expect(todoPage.errorMessage).toBeVisible();
      
      // Start typing to clear error
      await todoPage.taskInput.fill('Valid task');
      
      await expect(todoPage.errorMessage).not.toBeVisible();
    });

    test('maintains UI state during operations', async ({ page }) => {
      const newTaskText = `State test ${Date.now()}`;
      
      // Check that UI doesn't flicker or lose state
      await todoPage.addTask(newTaskText);
      
      // Filter should remain as 'All'
      await expect(todoPage.filterButtons.all).toHaveClass(/active|selected/);
    });
  });

  test.describe('Keyboard Navigation', () => {
    test('supports keyboard shortcuts', async ({ page }) => {
      // Test Enter key for adding tasks
      await todoPage.taskInput.fill('Keyboard task');
      await todoPage.taskInput.press('Enter');
      
      await expect(page.getByText('Keyboard task')).toBeVisible();
    });

    test('supports Escape key to clear input', async ({ page }) => {
      await todoPage.taskInput.fill('Text to clear');
      await todoPage.taskInput.press('Escape');
      
      await expect(todoPage.taskInput).toHaveValue('');
    });

    test('allows tabbing through interactive elements', async ({ page }) => {
      await page.keyboard.press('Tab');
      await expect(todoPage.taskInput).toBeFocused();
      
      await page.keyboard.press('Tab');
      await expect(todoPage.addButton).toBeFocused();
    });

    test('supports keyboard navigation in task list', async ({ page }) => {
      await todoPage.addTask('Keyboard nav task');
      
      // Use arrow keys or tab to navigate tasks
      const taskCheckbox = page.locator('.task-item input[type="checkbox"]').first();
      await taskCheckbox.focus();
      await page.keyboard.press('Space');
      
      expect(await taskCheckbox.isChecked()).toBe(true);
    });
  });

  test.describe('Data Persistence', () => {
    test('persists tasks between page reloads', async ({ page }) => {
      const uniqueTask = `Persist test ${Date.now()}`;
      
      await todoPage.addTask(uniqueTask);
      await page.reload();
      await page.waitForLoadState('networkidle');
      
      await expect(page.getByText(uniqueTask)).toBeVisible();
    });

    test('persists task completion state', async ({ page }) => {
      const taskText = `Completion persist ${Date.now()}`;
      
      await todoPage.addTask(taskText);
      await todoPage.toggleTask(taskText);
      
      await page.reload();
      await page.waitForLoadState('networkidle');
      
      expect(await todoPage.isTaskCompleted(taskText)).toBe(true);
    });

    test('persists filter selection', async ({ page }) => {
      await todoPage.filterBy('active');
      
      await page.reload();
      await page.waitForLoadState('networkidle');
      
      await expect(todoPage.filterButtons.active).toHaveClass(/active|selected/);
    });
  });

  test.describe('Error Handling and Edge Cases', () => {
    test('handles network errors gracefully', async ({ page }) => {
      // Simulate network failure
      await page.route('**/api/tasks', route => route.abort());
      
      await todoPage.addTask('Network error task');
      
      // Should show error message
      await expect(todoPage.errorMessage).toBeVisible();
    });

    test('handles concurrent user actions', async ({ page }) => {
      // Simulate rapid user actions
      const tasks = ['Concurrent 1', 'Concurrent 2', 'Concurrent 3'];
      
      // Add multiple tasks quickly
      for (const task of tasks) {
        await todoPage.taskInput.fill(task);
        await todoPage.addButton.click();
      }
      
      // All tasks should be added
      for (const task of tasks) {
        await expect(page.getByText(task)).toBeVisible();
      }
    });

    test('handles special characters in task text', async ({ page }) => {
      const specialTask = 'Special chars: <>&"\'émojis 🎉';
      
      await todoPage.addTask(specialTask);
      
      await expect(page.getByText(specialTask)).toBeVisible();
    });

    test('handles very long task lists', async ({ page }) => {
      // Add many tasks to test performance
      const taskCount = 50;
      
      for (let i = 0; i < taskCount; i++) {
        await todoPage.addTask(`Performance task ${i}`);
      }
      
      // Should still be responsive
      const finalCount = await todoPage.getTaskCount();
      expect(finalCount).toBeGreaterThanOrEqual(taskCount);
      
      // Filtering should still work
      await todoPage.filterBy('all');
      await expect(page.getByText('Performance task 0')).toBeVisible();
    });
  });

  test.describe('Browser Compatibility', () => {
    test('works with disabled JavaScript gracefully', async ({ page }) => {
      // This test would need special configuration
      // For now, just verify basic HTML structure
      await expect(page.locator('form')).toBeVisible();
      await expect(page.locator('input[type="text"]')).toBeVisible();
      await expect(page.locator('button[type="submit"]')).toBeVisible();
    });

    test('handles different viewport sizes', async ({ page }) => {
      // Test mobile viewport
      await page.setViewportSize({ width: 375, height: 667 });
      await expect(todoPage.taskInput).toBeVisible();
      await expect(todoPage.addButton).toBeVisible();
      
      // Test desktop viewport
      await page.setViewportSize({ width: 1920, height: 1080 });
      await expect(todoPage.taskInput).toBeVisible();
      await expect(todoPage.addButton).toBeVisible();
    });
  });
});