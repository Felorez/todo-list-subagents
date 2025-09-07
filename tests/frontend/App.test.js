// App component integration tests
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import App from '../../src/App';
import { frontendUtils } from '../setup/frontendSetup';

expect.extend(toHaveNoViolations);

// Mock the hooks to control their behavior
jest.mock('../../src/hooks/useTasks');
jest.mock('../../src/hooks/useLocalStorage');

import { useTasks } from '../../src/hooks/useTasks';
import { useLocalStorage } from '../../src/hooks/useLocalStorage';

describe('App Component', () => {
  const mockTasks = [
    {
      id: 'task-1',
      text: 'Test task 1',
      completed: false,
      createdAt: '2024-01-01T00:00:00Z'
    },
    {
      id: 'task-2', 
      text: 'Test task 2',
      completed: true,
      createdAt: '2024-01-01T00:01:00Z'
    }
  ];

  const defaultUseTasks = {
    tasks: mockTasks,
    loading: false,
    error: null,
    addTask: jest.fn(() => ({ success: true })),
    toggleTask: jest.fn(),
    updateTaskText: jest.fn(() => ({ success: true })),
    deleteTask: jest.fn(),
    clearCompleted: jest.fn(),
    clearAll: jest.fn()
  };

  const defaultUseLocalStorage = ['ALL', jest.fn()];

  beforeEach(() => {
    jest.clearAllMocks();
    frontendUtils.resetLocalStorage();
    
    useTasks.mockReturnValue(defaultUseTasks);
    useLocalStorage.mockReturnValue(defaultUseLocalStorage);
  });

  describe('Rendering', () => {
    test('renders main app structure', () => {
      render(<App />);
      
      expect(screen.getByRole('banner')).toBeInTheDocument();
      expect(screen.getByRole('main')).toBeInTheDocument();
      expect(screen.getByRole('contentinfo')).toBeInTheDocument();
      expect(screen.getByText('Mini ToDo')).toBeInTheDocument();
    });

    test('renders task form', () => {
      render(<App />);
      
      expect(screen.getByLabelText('New task description')).toBeInTheDocument();
      expect(screen.getByLabelText('Add new task')).toBeInTheDocument();
    });

    test('renders task list when tasks exist', () => {
      render(<App />);
      
      expect(screen.getByText('Test task 1')).toBeInTheDocument();
      expect(screen.getByText('Test task 2')).toBeInTheDocument();
    });

    test('renders task statistics when tasks exist', () => {
      render(<App />);
      
      expect(screen.getByText(/2 total/)).toBeInTheDocument();
      expect(screen.getByText(/1 active/)).toBeInTheDocument();
      expect(screen.getByText(/1 completed/)).toBeInTheDocument();
    });

    test('renders filter buttons', () => {
      render(<App />);
      
      expect(screen.getByText('All')).toBeInTheDocument();
      expect(screen.getByText('Active')).toBeInTheDocument();
      expect(screen.getByText('Completed')).toBeInTheDocument();
    });

    test('does not render task stats when no tasks exist', () => {
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        tasks: []
      });

      render(<App />);
      
      expect(screen.queryByText(/total/)).not.toBeInTheDocument();
    });
  });

  describe('Task Management', () => {
    test('adds new task through form', async () => {
      const user = userEvent.setup();
      const mockAddTask = jest.fn(() => ({ success: true }));
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        addTask: mockAddTask
      });

      render(<App />);
      
      const input = screen.getByLabelText('New task description');
      await user.type(input, 'New test task');
      await user.keyboard('{Enter}');
      
      expect(mockAddTask).toHaveBeenCalledWith('New test task');
    });

    test('handles task addition failure', async () => {
      const user = userEvent.setup();
      const mockAddTask = jest.fn(() => ({ 
        success: false, 
        message: 'Task addition failed' 
      }));
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        addTask: mockAddTask
      });

      render(<App />);
      
      const input = screen.getByLabelText('New task description');
      await user.type(input, 'New test task');
      await user.keyboard('{Enter}');
      
      await waitFor(() => {
        expect(screen.getByText('Task addition failed')).toBeInTheDocument();
        expect(screen.getByRole('alert')).toBeInTheDocument();
      });
    });

    test('updates task text', async () => {
      const user = userEvent.setup();
      const mockUpdateTaskText = jest.fn(() => ({ success: true }));
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        updateTaskText: mockUpdateTaskText
      });

      render(<App />);
      
      const taskItem = screen.getByDisplayValue('Test task 1');
      await user.clear(taskItem);
      await user.type(taskItem, 'Updated task text');
      await user.keyboard('{Enter}');
      
      expect(mockUpdateTaskText).toHaveBeenCalledWith('task-1', 'Updated task text');
    });

    test('handles task update failure', async () => {
      const user = userEvent.setup();
      const mockUpdateTaskText = jest.fn(() => ({ 
        success: false, 
        message: 'Update failed' 
      }));
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        updateTaskText: mockUpdateTaskText
      });

      render(<App />);
      
      const taskItem = screen.getByDisplayValue('Test task 1');
      await user.clear(taskItem);
      await user.type(taskItem, 'Updated task text');
      await user.keyboard('{Enter}');
      
      await waitFor(() => {
        expect(screen.getByText('Update failed')).toBeInTheDocument();
      });
    });

    test('toggles task completion', async () => {
      const user = userEvent.setup();
      const mockToggleTask = jest.fn();
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        toggleTask: mockToggleTask
      });

      render(<App />);
      
      const checkbox = screen.getAllByRole('checkbox')[0];
      await user.click(checkbox);
      
      expect(mockToggleTask).toHaveBeenCalledWith('task-1');
    });

    test('deletes task', async () => {
      const user = userEvent.setup();
      const mockDeleteTask = jest.fn();
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        deleteTask: mockDeleteTask
      });

      render(<App />);
      
      const deleteButton = screen.getAllByLabelText(/delete/i)[0];
      await user.click(deleteButton);
      
      expect(mockDeleteTask).toHaveBeenCalledWith('task-1');
    });
  });

  describe('Filtering', () => {
    test('shows all tasks by default', () => {
      render(<App />);
      
      expect(screen.getByText('Test task 1')).toBeInTheDocument();
      expect(screen.getByText('Test task 2')).toBeInTheDocument();
    });

    test('filters to active tasks only', async () => {
      const user = userEvent.setup();
      const setFilter = jest.fn();
      
      useLocalStorage.mockReturnValue(['ACTIVE', setFilter]);

      render(<App />);
      
      const activeButton = screen.getByText('Active');
      await user.click(activeButton);
      
      expect(setFilter).toHaveBeenCalledWith('ACTIVE');
    });

    test('filters to completed tasks only', async () => {
      const user = userEvent.setup();
      const setFilter = jest.fn();
      
      useLocalStorage.mockReturnValue(['COMPLETED', setFilter]);

      render(<App />);
      
      const completedButton = screen.getByText('Completed');
      await user.click(completedButton);
      
      expect(setFilter).toHaveBeenCalledWith('COMPLETED');
    });

    test('shows appropriate empty message for active filter', () => {
      useLocalStorage.mockReturnValue(['ACTIVE', jest.fn()]);
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        tasks: mockTasks.map(task => ({ ...task, completed: true }))
      });

      render(<App />);
      
      expect(screen.getByText('All tasks completed! 🎉')).toBeInTheDocument();
    });

    test('shows appropriate empty message for completed filter', () => {
      useLocalStorage.mockReturnValue(['COMPLETED', jest.fn()]);
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        tasks: mockTasks.map(task => ({ ...task, completed: false }))
      });

      render(<App />);
      
      expect(screen.getByText('No completed tasks yet.')).toBeInTheDocument();
    });
  });

  describe('Loading States', () => {
    test('disables form when loading', () => {
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        loading: true
      });

      render(<App />);
      
      expect(screen.getByLabelText('New task description')).toBeDisabled();
      expect(screen.getByLabelText('Add new task')).toBeDisabled();
    });

    test('disables task stats buttons when loading', () => {
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        loading: true
      });

      render(<App />);
      
      const clearButtons = screen.getAllByText(/clear/i);
      clearButtons.forEach(button => {
        expect(button).toBeDisabled();
      });
    });

    test('disables filter buttons when loading', () => {
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        loading: true
      });

      render(<App />);
      
      expect(screen.getByText('All')).toBeDisabled();
      expect(screen.getByText('Active')).toBeDisabled();
      expect(screen.getByText('Completed')).toBeDisabled();
    });
  });

  describe('Error Handling', () => {
    test('displays global error message', () => {
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        error: 'Something went wrong'
      });

      render(<App />);
      
      expect(screen.getByText('Something went wrong')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    test('clears error message after timeout', async () => {
      jest.useFakeTimers();
      
      const mockAddTask = jest.fn(() => ({ 
        success: false, 
        message: 'Addition failed' 
      }));
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        addTask: mockAddTask
      });

      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      render(<App />);
      
      const input = screen.getByLabelText('New task description');
      await user.type(input, 'Test task');
      await user.keyboard('{Enter}');
      
      expect(screen.getByText('Addition failed')).toBeInTheDocument();
      
      // Fast forward time
      jest.advanceTimersByTime(5000);
      
      await waitFor(() => {
        expect(screen.queryByText('Addition failed')).not.toBeInTheDocument();
      });
      
      jest.useRealTimers();
    });

    test('handles exception during task operations', async () => {
      const user = userEvent.setup();
      const mockAddTask = jest.fn(() => {
        throw new Error('Network error');
      });
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        addTask: mockAddTask
      });

      render(<App />);
      
      const input = screen.getByLabelText('New task description');
      await user.type(input, 'Test task');
      await user.keyboard('{Enter}');
      
      await waitFor(() => {
        expect(screen.getByText('Failed to add task')).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    test('has no accessibility violations', async () => {
      const { container } = render(<App />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    test('has proper heading hierarchy', () => {
      render(<App />);
      
      const h1 = screen.getByRole('heading', { level: 1 });
      expect(h1).toHaveTextContent('Mini ToDo');
      
      const h2Elements = screen.getAllByRole('heading', { level: 2 });
      expect(h2Elements.length).toBeGreaterThan(0);
    });

    test('has proper landmark structure', () => {
      render(<App />);
      
      expect(screen.getByRole('banner')).toBeInTheDocument();
      expect(screen.getByRole('main')).toBeInTheDocument();
      expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    });

    test('has proper section labeling', () => {
      render(<App />);
      
      expect(screen.getByLabelText(/add new task/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/task statistics/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/filter tasks/i)).toBeInTheDocument();
    });

    test('has live regions for dynamic content', () => {
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        error: 'Test error'
      });

      render(<App />);
      
      const alertElement = screen.getByRole('alert');
      expect(alertElement).toHaveAttribute('aria-live', 'assertive');
    });
  });

  describe('Keyboard Navigation', () => {
    test('supports keyboard shortcuts in footer', () => {
      render(<App />);
      
      expect(screen.getByText('Enter', { selector: 'kbd' })).toBeInTheDocument();
      expect(screen.getByText('Esc', { selector: 'kbd' })).toBeInTheDocument();
      expect(screen.getByText('Click', { selector: 'kbd' })).toBeInTheDocument();
    });

    test('allows tabbing through interactive elements', async () => {
      const user = userEvent.setup();
      render(<App />);
      
      const input = screen.getByLabelText('New task description');
      const addButton = screen.getByLabelText('Add new task');
      
      input.focus();
      expect(document.activeElement).toBe(input);
      
      await user.tab();
      expect(document.activeElement).toBe(addButton);
    });
  });

  describe('Integration Workflows', () => {
    test('complete task management workflow', async () => {
      const user = userEvent.setup();
      const mockAddTask = jest.fn(() => ({ success: true }));
      const mockToggleTask = jest.fn();
      const mockDeleteTask = jest.fn();
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        addTask: mockAddTask,
        toggleTask: mockToggleTask,
        deleteTask: mockDeleteTask
      });

      render(<App />);
      
      // Add a task
      const input = screen.getByLabelText('New task description');
      await user.type(input, 'Integration test task');
      await user.keyboard('{Enter}');
      
      expect(mockAddTask).toHaveBeenCalledWith('Integration test task');
      
      // Toggle first task
      const checkbox = screen.getAllByRole('checkbox')[0];
      await user.click(checkbox);
      
      expect(mockToggleTask).toHaveBeenCalledWith('task-1');
      
      // Delete first task
      const deleteButton = screen.getAllByLabelText(/delete/i)[0];
      await user.click(deleteButton);
      
      expect(mockDeleteTask).toHaveBeenCalledWith('task-1');
    });

    test('filter and clear workflow', async () => {
      const user = userEvent.setup();
      const setFilter = jest.fn();
      const mockClearCompleted = jest.fn();
      
      useLocalStorage.mockReturnValue(['ALL', setFilter]);
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        clearCompleted: mockClearCompleted
      });

      render(<App />);
      
      // Filter to completed
      const completedButton = screen.getByText('Completed');
      await user.click(completedButton);
      
      expect(setFilter).toHaveBeenCalledWith('COMPLETED');
      
      // Clear completed tasks
      const clearCompletedButton = screen.getByText(/clear completed/i);
      await user.click(clearCompletedButton);
      
      expect(mockClearCompleted).toHaveBeenCalled();
    });
  });

  describe('Performance', () => {
    test('renders efficiently with many tasks', () => {
      const manyTasks = Array.from({ length: 100 }, (_, i) => ({
        id: `task-${i}`,
        text: `Task ${i}`,
        completed: i % 2 === 0,
        createdAt: new Date().toISOString()
      }));

      useTasks.mockReturnValue({
        ...defaultUseTasks,
        tasks: manyTasks
      });

      const startTime = performance.now();
      render(<App />);
      const endTime = performance.now();
      
      // Should render within reasonable time (less than 100ms)
      expect(endTime - startTime).toBeLessThan(100);
      
      // Should render all tasks
      expect(screen.getByText('Task 0')).toBeInTheDocument();
      expect(screen.getByText('Task 99')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    test('handles empty task list gracefully', () => {
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        tasks: []
      });

      render(<App />);
      
      expect(screen.getByText('No tasks yet. Add one above!')).toBeInTheDocument();
    });

    test('handles tasks with special characters', () => {
      const specialTasks = [
        {
          id: 'task-special',
          text: 'Task with émojis 🎉 & special chars <>&"\'',
          completed: false,
          createdAt: '2024-01-01T00:00:00Z'
        }
      ];

      useTasks.mockReturnValue({
        ...defaultUseTasks,
        tasks: specialTasks
      });

      render(<App />);
      
      expect(screen.getByDisplayValue('Task with émojis 🎉 & special chars <>&"\'')).toBeInTheDocument();
    });

    test('handles extremely long task text', () => {
      const longText = 'A'.repeat(500);
      const longTask = {
        id: 'task-long',
        text: longText,
        completed: false,
        createdAt: '2024-01-01T00:00:00Z'
      };

      useTasks.mockReturnValue({
        ...defaultUseTasks,
        tasks: [longTask]
      });

      render(<App />);
      
      expect(screen.getByDisplayValue(longText)).toBeInTheDocument();
    });
  });
});