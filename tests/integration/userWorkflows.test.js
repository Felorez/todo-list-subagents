// Integration tests for complete user workflows
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../src/App';

// Mock localStorage for integration tests
const mockLocalStorage = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => {
      store[key] = value.toString();
    },
    removeItem: (key) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    }
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage
});

// Mock window.confirm for bulk operations
Object.defineProperty(window, 'confirm', {
  value: jest.fn(() => true),
  writable: true
});

describe('Complete User Workflows Integration Tests', () => {
  beforeEach(() => {
    mockLocalStorage.clear();
    jest.clearAllMocks();
    window.confirm.mockReturnValue(true);
  });

  describe('Basic Task Management Workflow', () => {
    test('user can create, view, edit, complete, and delete tasks', async () => {
      const user = userEvent.setup();
      render(<App />);

      // Initially, should show empty state
      expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();

      // Step 1: Add a new task
      const taskInput = screen.getByLabelText(/new task description/i);
      const addButton = screen.getByLabelText(/add new task/i);

      await user.type(taskInput, 'Learn React Testing');
      await user.click(addButton);

      // Verify task was added
      expect(screen.getByText('Learn React Testing')).toBeInTheDocument();
      expect(screen.getByText('1 task total')).toBeInTheDocument();
      expect(screen.queryByText(/no tasks yet/i)).not.toBeInTheDocument();

      // Step 2: Add another task
      await user.type(taskInput, 'Write integration tests');
      await user.click(addButton);

      // Verify second task was added
      expect(screen.getByText('Write integration tests')).toBeInTheDocument();
      expect(screen.getByText('2 tasks total')).toBeInTheDocument();

      // Step 3: Complete the first task
      const firstTaskCheckbox = screen.getAllByRole('button', { name: /mark task.*as complete/i })[0];
      await user.click(firstTaskCheckbox);

      // Verify task completion
      expect(screen.getByText('1 of 2 completed (50%)')).toBeInTheDocument();
      
      // Step 4: Edit the second task
      const secondTaskText = screen.getByText('Write integration tests');
      await user.click(secondTaskText);

      const editInput = screen.getByDisplayValue('Write integration tests');
      await user.clear(editInput);
      await user.type(editInput, 'Write comprehensive integration tests');
      await user.keyboard('{Enter}');

      // Verify task was edited
      expect(screen.getByText('Write comprehensive integration tests')).toBeInTheDocument();
      expect(screen.queryByText('Write integration tests')).not.toBeInTheDocument();

      // Step 5: Delete the completed task
      const deleteButtons = screen.getAllByLabelText(/delete task/i);
      await user.click(deleteButtons[0]);

      // Verify task was deleted
      expect(screen.queryByText('Learn React Testing')).not.toBeInTheDocument();
      expect(screen.getByText('1 task total')).toBeInTheDocument();
      expect(screen.getByText('0 of 1 completed (0%)')).toBeInTheDocument();
    });

    test('tasks persist across app re-renders', async () => {
      const user = userEvent.setup();
      
      // First render - add tasks
      const { rerender } = render(<App />);
      
      const taskInput = screen.getByLabelText(/new task description/i);
      await user.type(taskInput, 'Persistent task');
      await user.click(screen.getByLabelText(/add new task/i));

      // Complete the task
      const checkbox = screen.getByRole('button', { name: /mark task.*as complete/i });
      await user.click(checkbox);

      // Re-render the app (simulating page refresh)
      rerender(<App />);

      // Verify task persisted
      expect(screen.getByText('Persistent task')).toBeInTheDocument();
      expect(screen.getByText('1 of 1 completed (100%)')).toBeInTheDocument();
    });
  });

  describe('Filtering Workflow', () => {
    test('user can filter tasks by status', async () => {
      const user = userEvent.setup();
      render(<App />);

      // Add multiple tasks with different statuses
      const taskInput = screen.getByLabelText(/new task description/i);
      const addButton = screen.getByLabelText(/add new task/i);

      // Add first task (will remain active)
      await user.type(taskInput, 'Active task 1');
      await user.click(addButton);

      // Add second task (will be completed)
      await user.type(taskInput, 'Task to complete');
      await user.click(addButton);

      // Add third task (will remain active)
      await user.type(taskInput, 'Active task 2');
      await user.click(addButton);

      // Complete the second task
      const checkboxes = screen.getAllByRole('button', { name: /mark task.*as complete/i });
      await user.click(checkboxes[1]);

      // Verify all tasks are visible initially (ALL filter)
      expect(screen.getByText('Active task 1')).toBeInTheDocument();
      expect(screen.getByText('Task to complete')).toBeInTheDocument();
      expect(screen.getByText('Active task 2')).toBeInTheDocument();
      expect(screen.getByText('3 tasks total')).toBeInTheDocument();

      // Filter to show only active tasks
      const activeFilter = screen.getByRole('tab', { name: /show active tasks/i });
      await user.click(activeFilter);

      // Should only show active tasks
      expect(screen.getByText('Active task 1')).toBeInTheDocument();
      expect(screen.getByText('Active task 2')).toBeInTheDocument();
      expect(screen.queryByText('Task to complete')).not.toBeInTheDocument();

      // Filter to show only completed tasks
      const completedFilter = screen.getByRole('tab', { name: /show completed tasks/i });
      await user.click(completedFilter);

      // Should only show completed tasks
      expect(screen.queryByText('Active task 1')).not.toBeInTheDocument();
      expect(screen.queryByText('Active task 2')).not.toBeInTheDocument();
      expect(screen.getByText('Task to complete')).toBeInTheDocument();

      // Filter back to all tasks
      const allFilter = screen.getByRole('tab', { name: /show all tasks/i });
      await user.click(allFilter);

      // Should show all tasks again
      expect(screen.getByText('Active task 1')).toBeInTheDocument();
      expect(screen.getByText('Task to complete')).toBeInTheDocument();
      expect(screen.getByText('Active task 2')).toBeInTheDocument();
    });

    test('filter selection persists across app re-renders', async () => {
      const user = userEvent.setup();
      
      const { rerender } = render(<App />);

      // Add a task
      const taskInput = screen.getByLabelText(/new task description/i);
      await user.type(taskInput, 'Test task');
      await user.click(screen.getByLabelText(/add new task/i));

      // Switch to active filter
      const activeFilter = screen.getByRole('tab', { name: /show active tasks/i });
      await user.click(activeFilter);

      // Re-render the app
      rerender(<App />);

      // Verify filter selection persisted
      const activeFilterAfterRerender = screen.getByRole('tab', { name: /show active tasks/i });
      expect(activeFilterAfterRerender).toHaveAttribute('aria-selected', 'true');
    });
  });

  describe('Bulk Operations Workflow', () => {
    test('user can clear completed tasks', async () => {
      const user = userEvent.setup();
      render(<App />);

      // Add multiple tasks
      const taskInput = screen.getByLabelText(/new task description/i);
      const addButton = screen.getByLabelText(/add new task/i);

      await user.type(taskInput, 'Task 1');
      await user.click(addButton);

      await user.type(taskInput, 'Task 2');
      await user.click(addButton);

      await user.type(taskInput, 'Task 3');
      await user.click(addButton);

      // Complete first two tasks
      const checkboxes = screen.getAllByRole('button', { name: /mark task.*as complete/i });
      await user.click(checkboxes[0]);
      await user.click(checkboxes[1]);

      // Verify stats before clearing
      expect(screen.getByText('2 of 3 completed (67%)')).toBeInTheDocument();

      // Clear completed tasks
      const clearCompletedButton = screen.getByRole('button', { name: /clear.*completed/i });
      await user.click(clearCompletedButton);

      // Verify confirmation was called
      expect(window.confirm).toHaveBeenCalledWith('Clear 2 completed tasks?');

      // Verify only active task remains
      expect(screen.queryByText('Task 1')).not.toBeInTheDocument();
      expect(screen.queryByText('Task 2')).not.toBeInTheDocument();
      expect(screen.getByText('Task 3')).toBeInTheDocument();
      expect(screen.getByText('1 task total')).toBeInTheDocument();
    });

    test('user can clear all tasks', async () => {
      const user = userEvent.setup();
      render(<App />);

      // Add multiple tasks
      const taskInput = screen.getByLabelText(/new task description/i);
      const addButton = screen.getByLabelText(/add new task/i);

      await user.type(taskInput, 'Task 1');
      await user.click(addButton);

      await user.type(taskInput, 'Task 2');
      await user.click(addButton);

      // Complete one task
      const checkbox = screen.getAllByRole('button', { name: /mark task.*as complete/i })[0];
      await user.click(checkbox);

      // Verify tasks exist
      expect(screen.getByText('2 tasks total')).toBeInTheDocument();

      // Clear all tasks
      const clearAllButton = screen.getByRole('button', { name: /clear all/i });
      await user.click(clearAllButton);

      // Verify confirmation was called
      expect(window.confirm).toHaveBeenCalledWith('Clear all 2 tasks? This cannot be undone.');

      // Verify all tasks are cleared
      expect(screen.queryByText('Task 1')).not.toBeInTheDocument();
      expect(screen.queryByText('Task 2')).not.toBeInTheDocument();
      expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();
    });

    test('user can cancel bulk operations', async () => {
      const user = userEvent.setup();
      render(<App />);

      // Mock confirm to return false (cancel)
      window.confirm.mockReturnValue(false);

      // Add and complete a task
      const taskInput = screen.getByLabelText(/new task description/i);
      await user.type(taskInput, 'Task to keep');
      await user.click(screen.getByLabelText(/add new task/i));

      const checkbox = screen.getByRole('button', { name: /mark task.*as complete/i });
      await user.click(checkbox);

      // Try to clear completed tasks but cancel
      const clearCompletedButton = screen.getByRole('button', { name: /clear.*completed/i });
      await user.click(clearCompletedButton);

      // Verify task still exists
      expect(screen.getByText('Task to keep')).toBeInTheDocument();
      expect(screen.getByText('1 task total')).toBeInTheDocument();
    });
  });

  describe('Error Handling Workflow', () => {
    test('user receives feedback for invalid task input', async () => {
      const user = userEvent.setup();
      render(<App />);

      const taskInput = screen.getByLabelText(/new task description/i);
      const addButton = screen.getByLabelText(/add new task/i);

      // Try to add empty task
      await user.click(addButton);

      // Add button should be disabled for empty input
      expect(addButton).toBeDisabled();

      // Try with whitespace only
      await user.type(taskInput, '   ');
      expect(addButton).toBeDisabled();

      // Clear and add valid task
      await user.clear(taskInput);
      await user.type(taskInput, 'Valid task');
      expect(addButton).not.toBeDisabled();

      await user.click(addButton);
      expect(screen.getByText('Valid task')).toBeInTheDocument();
    });

    test('user can recover from edit cancellation', async () => {
      const user = userEvent.setup();
      render(<App />);

      // Add a task
      const taskInput = screen.getByLabelText(/new task description/i);
      await user.type(taskInput, 'Original task');
      await user.click(screen.getByLabelText(/add new task/i));

      // Start editing
      const taskText = screen.getByText('Original task');
      await user.click(taskText);

      // Make changes but cancel with Escape
      const editInput = screen.getByDisplayValue('Original task');
      await user.clear(editInput);
      await user.type(editInput, 'Modified task');
      await user.keyboard('{Escape}');

      // Verify original text is preserved
      expect(screen.getByText('Original task')).toBeInTheDocument();
      expect(screen.queryByText('Modified task')).not.toBeInTheDocument();
    });
  });

  describe('Keyboard Navigation Workflow', () => {
    test('user can navigate and interact using keyboard only', async () => {
      const user = userEvent.setup();
      render(<App />);

      // Add a task using Enter key
      const taskInput = screen.getByLabelText(/new task description/i);
      await user.type(taskInput, 'Keyboard task');
      await user.keyboard('{Enter}');

      // Verify task was added
      expect(screen.getByText('Keyboard task')).toBeInTheDocument();

      // Clear input using Escape
      await user.type(taskInput, 'Will be cleared');
      await user.keyboard('{Escape}');
      expect(taskInput).toHaveValue('');

      // Navigate to filter buttons using Tab
      await user.tab(); // Should focus add button
      await user.tab(); // Should focus first filter button

      // Use Enter to activate filter
      await user.keyboard('{Enter}');

      // Navigate to task and edit using keyboard
      const editableTaskText = screen.getByText('Keyboard task');
      editableTaskText.focus();
      await user.keyboard('{Enter}');

      // Should enter edit mode
      const editInput = screen.getByDisplayValue('Keyboard task');
      expect(editInput).toBeInTheDocument();

      // Edit and save with Enter
      await user.clear(editInput);
      await user.type(editInput, 'Edited with keyboard');
      await user.keyboard('{Enter}');

      // Verify edit was saved
      expect(screen.getByText('Edited with keyboard')).toBeInTheDocument();
    });
  });

  describe('Complex Multi-Step Workflow', () => {
    test('user completes a full productivity session', async () => {
      const user = userEvent.setup();
      render(<App />);

      // Phase 1: Planning - Add multiple tasks
      const taskInput = screen.getByLabelText(/new task description/i);
      const addButton = screen.getByLabelText(/add new task/i);

      const tasks = [
        'Review project requirements',
        'Write test cases',
        'Implement feature',
        'Write documentation',
        'Code review'
      ];

      for (const taskText of tasks) {
        await user.type(taskInput, taskText);
        await user.click(addButton);
      }

      // Verify all tasks were added
      expect(screen.getByText('5 tasks total')).toBeInTheDocument();
      expect(screen.getByText('0 of 5 completed (0%)')).toBeInTheDocument();

      // Phase 2: Execution - Complete tasks progressively
      let checkboxes = screen.getAllByRole('button', { name: /mark task.*as complete/i });
      
      // Complete first task
      await user.click(checkboxes[0]);
      expect(screen.getByText('1 of 5 completed (20%)')).toBeInTheDocument();

      // Complete second task
      checkboxes = screen.getAllByRole('button', { name: /mark task.*as complete/i });
      await user.click(checkboxes[1]);
      expect(screen.getByText('2 of 5 completed (40%)')).toBeInTheDocument();

      // Complete third task
      checkboxes = screen.getAllByRole('button', { name: /mark task.*as complete/i });
      await user.click(checkboxes[2]);
      expect(screen.getByText('3 of 5 completed (60%)')).toBeInTheDocument();

      // Phase 3: Review - Check only completed tasks
      const completedFilter = screen.getByRole('tab', { name: /show completed tasks/i });
      await user.click(completedFilter);

      // Should see only completed tasks
      expect(screen.getByText('Review project requirements')).toBeInTheDocument();
      expect(screen.getByText('Write test cases')).toBeInTheDocument();
      expect(screen.getByText('Implement feature')).toBeInTheDocument();

      // Phase 4: Focus - Check remaining work
      const activeFilter = screen.getByRole('tab', { name: /show active tasks/i });
      await user.click(activeFilter);

      // Should see only remaining tasks
      expect(screen.getByText('Write documentation')).toBeInTheDocument();
      expect(screen.getByText('Code review')).toBeInTheDocument();

      // Phase 5: Completion - Finish remaining tasks
      const remainingCheckboxes = screen.getAllByRole('button', { name: /mark task.*as complete/i });
      await user.click(remainingCheckboxes[0]);
      await user.click(remainingCheckboxes[1]);

      // Phase 6: Cleanup - View all tasks and clean up
      const allFilter = screen.getByRole('tab', { name: /show all tasks/i });
      await user.click(allFilter);

      // Should see 100% completion
      expect(screen.getByText('5 of 5 completed (100%)')).toBeInTheDocument();

      // Clear completed tasks
      const clearCompletedButton = screen.getByRole('button', { name: /clear.*completed/i });
      await user.click(clearCompletedButton);

      // Should be back to empty state
      expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();
    });
  });

  describe('Accessibility Workflow', () => {
    test('screen reader users can complete full workflow', async () => {
      const user = userEvent.setup();
      render(<App />);

      // Verify ARIA labels and roles are present
      expect(screen.getByLabelText(/new task description/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/add new task/i)).toBeInTheDocument();
      expect(screen.getByRole('tablist', { name: /task filters/i })).toBeInTheDocument();

      // Add task and verify announcements
      const taskInput = screen.getByLabelText(/new task description/i);
      await user.type(taskInput, 'Accessible task');
      await user.click(screen.getByLabelText(/add new task/i));

      // Verify task list has proper labeling
      const taskList = screen.getByRole('list');
      expect(taskList).toHaveAttribute('aria-label', expect.stringContaining('1 task'));

      // Verify checkbox has descriptive label
      const checkbox = screen.getByRole('button', { name: /mark task.*accessible task.*as complete/i });
      expect(checkbox).toBeInTheDocument();

      // Complete task and verify updated labels
      await user.click(checkbox);
      const completedCheckbox = screen.getByRole('button', { name: /mark task.*accessible task.*as incomplete/i });
      expect(completedCheckbox).toBeInTheDocument();

      // Verify progress bar has proper attributes
      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuenow', '100');
      expect(progressBar).toHaveAttribute('aria-label', expect.stringContaining('100% of tasks completed'));
    });
  });

  describe('Error Recovery Workflow', () => {
    test('user can recover from failed operations gracefully', async () => {
      const user = userEvent.setup();
      render(<App />);

      // Add a task successfully
      const taskInput = screen.getByLabelText(/new task description/i);
      await user.type(taskInput, 'Test task');
      await user.click(screen.getByLabelText(/add new task/i));

      expect(screen.getByText('Test task')).toBeInTheDocument();

      // Test that app continues to work after errors
      // (In a real scenario, this might involve network failures, etc.)
      
      // Edit task text
      const taskText = screen.getByText('Test task');
      await user.click(taskText);

      const editInput = screen.getByDisplayValue('Test task');
      await user.clear(editInput);
      await user.type(editInput, 'Updated task');
      await user.keyboard('{Enter}');

      expect(screen.getByText('Updated task')).toBeInTheDocument();

      // Complete the task
      const checkbox = screen.getByRole('button', { name: /mark task.*as complete/i });
      await user.click(checkbox);

      expect(screen.getByText('1 of 1 completed (100%)')).toBeInTheDocument();

      // Delete the task
      const deleteButton = screen.getByLabelText(/delete task/i);
      await user.click(deleteButton);

      expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();
    });
  });
});