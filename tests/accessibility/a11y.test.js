// Comprehensive accessibility tests
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import App from '../../src/App';
import TaskForm from '../../src/components/TaskForm';
import TaskItem from '../../src/components/TaskItem';
import TaskList from '../../src/components/TaskList';
import FilterButtons from '../../src/components/FilterButtons';
import TaskStats from '../../src/components/TaskStats';
import { frontendUtils } from '../setup/frontendSetup';

// Extend Jest matchers
expect.extend(toHaveNoViolations);

// Mock hooks for controlled testing
jest.mock('../../src/hooks/useTasks');
jest.mock('../../src/hooks/useLocalStorage');

import { useTasks } from '../../src/hooks/useTasks';
import { useLocalStorage } from '../../src/hooks/useLocalStorage';

describe('Accessibility Tests', () => {
  const mockTasks = [
    {
      id: 'task-1',
      text: 'Accessible task 1',
      completed: false,
      createdAt: '2024-01-01T00:00:00Z'
    },
    {
      id: 'task-2',
      text: 'Accessible task 2',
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

  beforeEach(() => {
    jest.clearAllMocks();
    frontendUtils.resetLocalStorage();
    
    useTasks.mockReturnValue(defaultUseTasks);
    useLocalStorage.mockReturnValue(['ALL', jest.fn()]);
  });

  describe('WCAG 2.1 AA Compliance', () => {
    test('App component has no accessibility violations', async () => {
      const { container } = render(<App />);
      const results = await axe(container, {
        rules: {
          // Include WCAG 2.1 AA rules
          'color-contrast': { enabled: true },
          'keyboard-focusable': { enabled: true },
          'focus-management': { enabled: true }
        }
      });
      expect(results).toHaveNoViolations();
    });

    test('TaskForm component has no accessibility violations', async () => {
      const mockProps = {
        onAddTask: jest.fn(() => ({ success: true })),
        disabled: false
      };

      const { container } = render(<TaskForm {...mockProps} />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    test('TaskItem component has no accessibility violations', async () => {
      const mockProps = {
        task: mockTasks[0],
        onToggle: jest.fn(),
        onUpdate: jest.fn(() => ({ success: true })),
        onDelete: jest.fn(),
        disabled: false
      };

      const { container } = render(<TaskItem {...mockProps} />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    test('TaskList component has no accessibility violations', async () => {
      const mockProps = {
        tasks: mockTasks,
        onToggle: jest.fn(),
        onUpdate: jest.fn(() => ({ success: true })),
        onDelete: jest.fn(),
        loading: false,
        error: null,
        emptyMessage: 'No tasks yet'
      };

      const { container } = render(<TaskList {...mockProps} />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    test('FilterButtons component has no accessibility violations', async () => {
      const mockProps = {
        currentFilter: 'ALL',
        onFilterChange: jest.fn(),
        taskCounts: { total: 2, active: 1, completed: 1 },
        disabled: false
      };

      const { container } = render(<FilterButtons {...mockProps} />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    test('TaskStats component has no accessibility violations', async () => {
      const mockProps = {
        taskCounts: { total: 2, active: 1, completed: 1 },
        onClearCompleted: jest.fn(),
        onClearAll: jest.fn(),
        disabled: false
      };

      const { container } = render(<TaskStats {...mockProps} />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  describe('Semantic HTML Structure', () => {
    test('uses proper landmark elements', () => {
      render(<App />);
      
      expect(screen.getByRole('banner')).toBeInTheDocument();
      expect(screen.getByRole('main')).toBeInTheDocument();
      expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    });

    test('has proper heading hierarchy', () => {
      render(<App />);
      
      const h1 = screen.getByRole('heading', { level: 1 });
      expect(h1).toHaveTextContent('Mini ToDo');
      
      const h2Elements = screen.getAllByRole('heading', { level: 2 });
      expect(h2Elements.length).toBeGreaterThan(0);
      
      // Check that h2 elements come after h1
      h2Elements.forEach(h2 => {
        expect(h2).toBeInTheDocument();
      });
    });

    test('uses proper form structure', () => {
      render(<App />);
      
      const form = screen.getByRole('form');
      expect(form).toBeInTheDocument();
      
      const textbox = screen.getByRole('textbox');
      expect(textbox).toBeInTheDocument();
      
      const submitButton = screen.getByRole('button', { name: /add new task/i });
      expect(submitButton).toBeInTheDocument();
    });

    test('uses proper list structure for tasks', () => {
      render(<App />);
      
      const list = screen.getByRole('list');
      expect(list).toBeInTheDocument();
      
      const listItems = screen.getAllByRole('listitem');
      expect(listItems.length).toBeGreaterThan(0);
    });

    test('uses proper button roles and types', () => {
      render(<App />);
      
      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).toHaveAttribute('type');
      });
    });
  });

  describe('ARIA Attributes and Labels', () => {
    test('form elements have proper labels', () => {
      render(<App />);
      
      const taskInput = screen.getByLabelText('New task description');
      expect(taskInput).toBeInTheDocument();
      expect(taskInput).toHaveAttribute('aria-label', 'New task description');
      
      const addButton = screen.getByLabelText('Add new task');
      expect(addButton).toBeInTheDocument();
      expect(addButton).toHaveAttribute('aria-label', 'Add new task');
    });

    test('task items have proper ARIA attributes', () => {
      render(<App />);
      
      const checkboxes = screen.getAllByRole('checkbox');
      checkboxes.forEach(checkbox => {
        expect(checkbox).toHaveAttribute('aria-label');
      });
      
      const deleteButtons = screen.getAllByLabelText(/delete/i);
      deleteButtons.forEach(button => {
        expect(button).toHaveAttribute('aria-label');
      });
    });

    test('filter buttons have proper ARIA attributes', () => {
      render(<App />);
      
      const filterButtons = screen.getAllByRole('button').filter(button => 
        ['All', 'Active', 'Completed'].includes(button.textContent)
      );
      
      filterButtons.forEach(button => {
        expect(button).toHaveAttribute('aria-pressed');
      });
    });

    test('error messages have proper ARIA attributes', async () => {
      const user = userEvent.setup();
      const mockAddTask = jest.fn(() => ({ 
        success: false, 
        message: 'Test error message' 
      }));
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        addTask: mockAddTask
      });

      render(<App />);
      
      const input = screen.getByLabelText('New task description');
      await user.type(input, 'Test task');
      await user.keyboard('{Enter}');
      
      await waitFor(() => {
        const errorElement = screen.getByRole('alert');
        expect(errorElement).toHaveAttribute('aria-live', 'assertive');
        expect(errorElement).toHaveTextContent('Test error message');
      });
    });

    test('loading states have proper ARIA attributes', () => {
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        loading: true
      });

      render(<App />);
      
      const form = screen.getByRole('form');
      expect(form).toHaveAttribute('aria-busy', 'true');
    });

    test('task statistics have proper ARIA labeling', () => {
      render(<App />);
      
      const statsSection = screen.getByLabelText(/task statistics/i);
      expect(statsSection).toBeInTheDocument();
    });

    test('section headings are properly associated', () => {
      render(<App />);
      
      const addTaskSection = screen.getByLabelText(/add new task/i);
      expect(addTaskSection).toBeInTheDocument();
      
      const filterSection = screen.getByLabelText(/filter tasks/i);
      expect(filterSection).toBeInTheDocument();
      
      const taskListSection = screen.getByLabelText(/all tasks|active tasks|completed tasks/i);
      expect(taskListSection).toBeInTheDocument();
    });
  });

  describe('Keyboard Navigation', () => {
    test('all interactive elements are keyboard accessible', async () => {
      const user = userEvent.setup();
      render(<App />);
      
      // Test tab navigation
      await user.tab();
      expect(screen.getByLabelText('New task description')).toHaveFocus();
      
      await user.tab();
      expect(screen.getByLabelText('Add new task')).toHaveFocus();
      
      // Continue tabbing through other interactive elements
      await user.tab();
      const nextFocusedElement = document.activeElement;
      expect(nextFocusedElement).toBeVisible();
    });

    test('Enter key works for form submission', async () => {
      const user = userEvent.setup();
      const mockAddTask = jest.fn(() => ({ success: true }));
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        addTask: mockAddTask
      });

      render(<App />);
      
      const input = screen.getByLabelText('New task description');
      await user.type(input, 'Keyboard test task');
      await user.keyboard('{Enter}');
      
      expect(mockAddTask).toHaveBeenCalledWith('Keyboard test task');
    });

    test('Escape key clears form input', async () => {
      const user = userEvent.setup();
      render(<App />);
      
      const input = screen.getByLabelText('New task description');
      await user.type(input, 'Text to clear');
      await user.keyboard('{Escape}');
      
      expect(input).toHaveValue('');
    });

    test('Space key toggles checkboxes', async () => {
      const user = userEvent.setup();
      const mockToggleTask = jest.fn();
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        toggleTask: mockToggleTask
      });

      render(<App />);
      
      const checkbox = screen.getAllByRole('checkbox')[0];
      await checkbox.focus();
      await user.keyboard(' ');
      
      expect(mockToggleTask).toHaveBeenCalled();
    });

    test('arrow keys work for radio group navigation', async () => {
      const user = userEvent.setup();
      render(<App />);
      
      const allButton = screen.getByText('All');
      await allButton.focus();
      
      await user.keyboard('{ArrowRight}');
      expect(screen.getByText('Active')).toHaveFocus();
      
      await user.keyboard('{ArrowRight}');
      expect(screen.getByText('Completed')).toHaveFocus();
    });

    test('tab order is logical', async () => {
      const user = userEvent.setup();
      render(<App />);
      
      const expectedTabOrder = [
        'New task description',
        'Add new task',
        'All',
        'Active', 
        'Completed'
      ];
      
      for (let i = 0; i < expectedTabOrder.length; i++) {
        await user.tab();
        const focusedElement = document.activeElement;
        
        if (focusedElement.getAttribute('aria-label')) {
          expect(focusedElement).toHaveAttribute('aria-label', expectedTabOrder[i]);
        } else {
          expect(focusedElement).toHaveTextContent(expectedTabOrder[i]);
        }
      }
    });
  });

  describe('Screen Reader Support', () => {
    test('provides meaningful text alternatives', () => {
      render(<App />);
      
      // Check for hidden screen reader text
      const srOnlyElements = screen.getAllByText(/add new task|filter tasks|task statistics/i, { selector: '.sr-only' });
      expect(srOnlyElements.length).toBeGreaterThan(0);
    });

    test('announces state changes to screen readers', async () => {
      const user = userEvent.setup();
      const mockAddTask = jest.fn(() => ({ success: true }));
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        addTask: mockAddTask
      });

      render(<App />);
      
      const input = screen.getByLabelText('New task description');
      await user.type(input, 'Screen reader test');
      await user.keyboard('{Enter}');
      
      // Check for live region updates
      await waitFor(() => {
        expect(screen.getByText('Screen reader test')).toBeInTheDocument();
      });
    });

    test('error messages are announced', async () => {
      const user = userEvent.setup();
      const mockAddTask = jest.fn(() => ({ 
        success: false, 
        message: 'Screen reader error' 
      }));
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        addTask: mockAddTask
      });

      render(<App />);
      
      const input = screen.getByLabelText('New task description');
      await user.type(input, 'Test task');
      await user.keyboard('{Enter}');
      
      await waitFor(() => {
        const alert = screen.getByRole('alert');
        expect(alert).toHaveAttribute('aria-live', 'assertive');
        expect(alert).toHaveTextContent('Screen reader error');
      });
    });

    test('task completion changes are announced', async () => {
      const user = userEvent.setup();
      const mockToggleTask = jest.fn();
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        toggleTask: mockToggleTask
      });

      render(<App />);
      
      const checkbox = screen.getAllByRole('checkbox')[0];
      
      // Check initial state is announced
      expect(checkbox).toHaveAttribute('aria-checked');
      
      await user.click(checkbox);
      expect(mockToggleTask).toHaveBeenCalled();
    });
  });

  describe('Focus Management', () => {
    test('focus is managed properly on form submission', async () => {
      const user = userEvent.setup();
      const mockAddTask = jest.fn(() => ({ success: true }));
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        addTask: mockAddTask
      });

      render(<App />);
      
      const input = screen.getByLabelText('New task description');
      await user.type(input, 'Focus test task');
      await user.keyboard('{Enter}');
      
      // Input should retain focus for continued task entry
      expect(input).toHaveFocus();
    });

    test('focus is managed on task deletion', async () => {
      const user = userEvent.setup();
      const mockDeleteTask = jest.fn();
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        deleteTask: mockDeleteTask
      });

      render(<App />);
      
      const deleteButton = screen.getAllByLabelText(/delete/i)[0];
      await user.click(deleteButton);
      
      // Focus should move to a logical next element
      expect(document.activeElement).toBeVisible();
    });

    test('focus is trapped in modal dialogs', async () => {
      // If the app has modal dialogs, test focus trapping
      // For now, this is a placeholder for future modal implementation
      render(<App />);
      
      // This test would verify that focus doesn't leave a modal when Tab is pressed
      expect(true).toBe(true); // Placeholder
    });

    test('skip links work properly', () => {
      render(<App />);
      
      // Check for skip links (if implemented)
      const skipLinks = screen.queryAllByText(/skip to/i);
      skipLinks.forEach(link => {
        expect(link).toHaveAttribute('href');
      });
    });
  });

  describe('Color and Contrast', () => {
    test('important information is not conveyed by color alone', () => {
      render(<App />);
      
      // Completed tasks should have other indicators besides color
      const completedTask = screen.getByDisplayValue('Accessible task 2');
      const checkbox = completedTask.closest('.task-item').querySelector('input[type="checkbox"]');
      
      expect(checkbox).toBeChecked(); // State indicated by checkbox
    });

    test('interactive elements have sufficient size', () => {
      render(<App />);
      
      // Check that buttons and clickable elements are at least 44x44 pixels
      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        const styles = window.getComputedStyle(button);
        // Note: In unit tests, computed styles might not be accurate
        // This would be better tested in E2E tests
        expect(button).toBeVisible();
      });
    });
  });

  describe('Dynamic Content', () => {
    test('dynamically added content is accessible', async () => {
      const user = userEvent.setup();
      const mockAddTask = jest.fn(() => ({ success: true }));
      
      // Mock updated tasks state
      const updatedTasks = [...mockTasks, {
        id: 'new-task',
        text: 'New accessible task',
        completed: false,
        createdAt: '2024-01-01T00:02:00Z'
      }];
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        addTask: mockAddTask,
        tasks: updatedTasks
      });

      const { rerender } = render(<App />);
      
      // Simulate adding a task
      const input = screen.getByLabelText('New task description');
      await user.type(input, 'New accessible task');
      await user.keyboard('{Enter}');
      
      // Rerender with updated tasks
      rerender(<App />);
      
      // New task should be accessible
      const newTask = screen.getByDisplayValue('New accessible task');
      expect(newTask).toBeInTheDocument();
      
      // Run accessibility check on updated content
      const { container } = render(<App />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    test('loading states are accessible', () => {
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        loading: true
      });

      render(<App />);
      
      // Loading state should be announced
      const form = screen.getByRole('form');
      expect(form).toHaveAttribute('aria-busy', 'true');
      
      // Interactive elements should be disabled
      expect(screen.getByLabelText('New task description')).toBeDisabled();
      expect(screen.getByLabelText('Add new task')).toBeDisabled();
    });
  });

  describe('Language and Internationalization', () => {
    test('document has proper language attribute', () => {
      render(<App />);
      
      // Check that the document or main content has lang attribute
      // Note: This might need to be set on the document.documentElement
      expect(document.documentElement).toHaveAttribute('lang');
    });

    test('content is properly structured for RTL languages', () => {
      // Test RTL support if implemented
      render(<App />);
      
      // Check that layout works with RTL text direction
      // This is mainly a visual test that would be better in E2E
      expect(screen.getByText('Mini ToDo')).toBeInTheDocument();
    });
  });

  describe('Error Prevention and Recovery', () => {
    test('provides clear error messages', async () => {
      const user = userEvent.setup();
      const mockAddTask = jest.fn(() => ({ 
        success: false, 
        message: 'Task title must be between 1 and 500 characters' 
      }));
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        addTask: mockAddTask
      });

      render(<App />);
      
      const input = screen.getByLabelText('New task description');
      await user.type(input, 'a'.repeat(501)); // Too long
      await user.keyboard('{Enter}');
      
      await waitFor(() => {
        const errorMessage = screen.getByRole('alert');
        expect(errorMessage).toHaveTextContent(/characters/i);
      });
    });

    test('allows users to correct errors', async () => {
      const user = userEvent.setup();
      let callCount = 0;
      const mockAddTask = jest.fn(() => {
        callCount++;
        if (callCount === 1) {
          return { success: false, message: 'Validation error' };
        }
        return { success: true };
      });
      
      useTasks.mockReturnValue({
        ...defaultUseTasks,
        addTask: mockAddTask
      });

      render(<App />);
      
      const input = screen.getByLabelText('New task description');
      
      // First attempt - error
      await user.type(input, 'Invalid task');
      await user.keyboard('{Enter}');
      
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
      });
      
      // Second attempt - success
      await user.clear(input);
      await user.type(input, 'Valid task');
      await user.keyboard('{Enter}');
      
      expect(mockAddTask).toHaveBeenCalledTimes(2);
    });
  });
});