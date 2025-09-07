// TaskList component tests
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskList from '../../src/components/TaskList';
import { frontendUtils } from '../setup/frontendSetup';

// Mock TaskItem component to isolate TaskList testing
jest.mock('../../src/components/TaskItem', () => {
  return function MockTaskItem({ task, onToggle, onUpdate, onDelete }) {
    return (
      <li data-testid={`task-item-${task.id}`}>
        <span>{task.text}</span>
        <button onClick={() => onToggle(task.id)}>Toggle</button>
        <button onClick={() => onUpdate(task.id, 'updated')}>Update</button>
        <button onClick={() => onDelete(task.id)}>Delete</button>
      </li>
    );
  };
});

describe('TaskList Component', () => {
  const mockTasks = [
    {
      id: 'task-1',
      text: 'First task',
      completed: false,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z'
    },
    {
      id: 'task-2',
      text: 'Second task',
      completed: true,
      createdAt: '2024-01-01T00:01:00Z',
      updatedAt: '2024-01-01T00:02:00Z'
    },
    {
      id: 'task-3',
      text: 'Third task',
      completed: false,
      createdAt: '2024-01-01T00:02:00Z',
      updatedAt: '2024-01-01T00:02:00Z'
    }
  ];

  const mockHandlers = {
    onToggle: jest.fn(),
    onUpdate: jest.fn(),
    onDelete: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
    frontendUtils.resetLocalStorage();
  });

  describe('Loading State', () => {
    test('renders loading spinner when loading is true', () => {
      render(<TaskList {...mockHandlers} loading={true} />);
      
      expect(screen.getByText('Loading tasks...')).toBeInTheDocument();
      expect(screen.getByRole('status')).toBeInTheDocument();
      expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
    });

    test('shows loading spinner element', () => {
      render(<TaskList {...mockHandlers} loading={true} />);
      
      const spinner = document.querySelector('.task-list__spinner');
      expect(spinner).toBeInTheDocument();
      expect(spinner).toHaveAttribute('aria-hidden', 'true');
    });

    test('does not render tasks while loading', () => {
      render(<TaskList tasks={mockTasks} {...mockHandlers} loading={true} />);
      
      expect(screen.queryByRole('list')).not.toBeInTheDocument();
      expect(screen.queryByTestId('task-item-task-1')).not.toBeInTheDocument();
    });
  });

  describe('Error State', () => {
    test('renders error message when error exists', () => {
      const errorMessage = 'Failed to load tasks';
      
      render(<TaskList {...mockHandlers} error={errorMessage} />);
      
      expect(screen.getByText('Error loading tasks')).toBeInTheDocument();
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    test('error has proper accessibility attributes', () => {
      render(<TaskList {...mockHandlers} error="Network error" />);
      
      const errorElement = screen.getByRole('alert');
      expect(errorElement).toHaveAttribute('aria-live', 'assertive');
    });

    test('shows error icon', () => {
      render(<TaskList {...mockHandlers} error="Error occurred" />);
      
      const errorIcon = document.querySelector('.task-list__error-icon');
      expect(errorIcon).toBeInTheDocument();
      expect(errorIcon).toHaveAttribute('aria-hidden', 'true');
      expect(errorIcon).toHaveTextContent('⚠️');
    });

    test('does not render tasks when error exists', () => {
      render(<TaskList tasks={mockTasks} {...mockHandlers} error="Error occurred" />);
      
      expect(screen.queryByRole('list')).not.toBeInTheDocument();
      expect(screen.queryByTestId('task-item-task-1')).not.toBeInTheDocument();
    });

    test('error takes precedence over loading state', () => {
      render(<TaskList {...mockHandlers} loading={true} error="Error occurred" />);
      
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });
  });

  describe('Empty State', () => {
    test('renders default empty message when no tasks', () => {
      render(<TaskList tasks={[]} {...mockHandlers} />);
      
      expect(screen.getByText('No tasks yet. Add one above!')).toBeInTheDocument();
    });

    test('renders custom empty message', () => {
      const customMessage = 'All done! Great job!';
      
      render(<TaskList tasks={[]} {...mockHandlers} emptyMessage={customMessage} />);
      
      expect(screen.getByText(customMessage)).toBeInTheDocument();
    });

    test('shows empty icon', () => {
      render(<TaskList tasks={[]} {...mockHandlers} />);
      
      const emptyIcon = document.querySelector('.task-list__empty-icon');
      expect(emptyIcon).toBeInTheDocument();
      expect(emptyIcon).toHaveAttribute('aria-hidden', 'true');
      expect(emptyIcon).toHaveTextContent('📝');
    });

    test('does not render task list when empty', () => {
      render(<TaskList tasks={[]} {...mockHandlers} />);
      
      expect(screen.queryByRole('list')).not.toBeInTheDocument();
    });

    test('handles undefined tasks as empty', () => {
      render(<TaskList {...mockHandlers} />);
      
      expect(screen.getByText('No tasks yet. Add one above!')).toBeInTheDocument();
    });
  });

  describe('Task List Rendering', () => {
    test('renders all tasks when provided', () => {
      render(<TaskList tasks={mockTasks} {...mockHandlers} />);
      
      expect(screen.getByTestId('task-item-task-1')).toBeInTheDocument();
      expect(screen.getByTestId('task-item-task-2')).toBeInTheDocument();
      expect(screen.getByTestId('task-item-task-3')).toBeInTheDocument();
    });

    test('renders task list with proper accessibility attributes', () => {
      render(<TaskList tasks={mockTasks} {...mockHandlers} />);
      
      const taskList = screen.getByRole('list');
      expect(taskList).toHaveAttribute('aria-label', 'Task list with 3 tasks');
    });

    test('handles single task with proper label', () => {
      const singleTask = [mockTasks[0]];
      
      render(<TaskList tasks={singleTask} {...mockHandlers} />);
      
      const taskList = screen.getByRole('list');
      expect(taskList).toHaveAttribute('aria-label', 'Task list with 1 task');
    });

    test('renders task summary', () => {
      render(<TaskList tasks={mockTasks} {...mockHandlers} />);
      
      expect(screen.getByText('3 tasks total')).toBeInTheDocument();
    });

    test('renders singular task summary', () => {
      const singleTask = [mockTasks[0]];
      
      render(<TaskList tasks={singleTask} {...mockHandlers} />);
      
      expect(screen.getByText('1 task total')).toBeInTheDocument();
    });

    test('task summary has aria-live attribute', () => {
      render(<TaskList tasks={mockTasks} {...mockHandlers} />);
      
      const summary = screen.getByText('3 tasks total');
      expect(summary.closest('.task-list__summary')).toHaveAttribute('aria-live', 'polite');
    });
  });

  describe('Task Interactions', () => {
    test('passes onToggle handler to TaskItem', async () => {
      const user = userEvent.setup();
      
      render(<TaskList tasks={mockTasks} {...mockHandlers} />);
      
      const toggleButton = screen.getAllByText('Toggle')[0];
      await user.click(toggleButton);
      
      expect(mockHandlers.onToggle).toHaveBeenCalledWith('task-1');
    });

    test('passes onUpdate handler to TaskItem', async () => {
      const user = userEvent.setup();
      
      render(<TaskList tasks={mockTasks} {...mockHandlers} />);
      
      const updateButton = screen.getAllByText('Update')[0];
      await user.click(updateButton);
      
      expect(mockHandlers.onUpdate).toHaveBeenCalledWith('task-1', 'updated');
    });

    test('passes onDelete handler to TaskItem', async () => {
      const user = userEvent.setup();
      
      render(<TaskList tasks={mockTasks} {...mockHandlers} />);
      
      const deleteButton = screen.getAllByText('Delete')[0];
      await user.click(deleteButton);
      
      expect(mockHandlers.onDelete).toHaveBeenCalledWith('task-1');
    });

    test('passes correct task data to each TaskItem', () => {
      render(<TaskList tasks={mockTasks} {...mockHandlers} />);
      
      expect(screen.getByText('First task')).toBeInTheDocument();
      expect(screen.getByText('Second task')).toBeInTheDocument();
      expect(screen.getByText('Third task')).toBeInTheDocument();
    });
  });

  describe('Performance', () => {
    test('renders large task list efficiently', () => {
      const largeTasks = Array.from({ length: 100 }, (_, i) => ({
        id: `task-${i}`,
        text: `Task ${i}`,
        completed: i % 2 === 0,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }));

      const startTime = performance.now();
      render(<TaskList tasks={largeTasks} {...mockHandlers} />);
      const endTime = performance.now();

      // Should render within reasonable time (adjust threshold as needed)
      expect(endTime - startTime).toBeLessThan(100);
      
      // Verify all tasks are rendered
      expect(screen.getByText('100 tasks total')).toBeInTheDocument();
    });

    test('uses task id as key for efficient updates', () => {
      const { rerender } = render(<TaskList tasks={mockTasks} {...mockHandlers} />);
      
      // Reorder tasks
      const reorderedTasks = [mockTasks[2], mockTasks[0], mockTasks[1]];
      rerender(<TaskList tasks={reorderedTasks} {...mockHandlers} />);
      
      // All tasks should still be present
      expect(screen.getByTestId('task-item-task-1')).toBeInTheDocument();
      expect(screen.getByTestId('task-item-task-2')).toBeInTheDocument();
      expect(screen.getByTestId('task-item-task-3')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    test('handles empty task objects gracefully', () => {
      const emptyTasks = [
        { id: 'empty-1', text: '', completed: false, createdAt: '', updatedAt: '' }
      ];
      
      render(<TaskList tasks={emptyTasks} {...mockHandlers} />);
      
      expect(screen.getByTestId('task-item-empty-1')).toBeInTheDocument();
      expect(screen.getByText('1 task total')).toBeInTheDocument();
    });

    test('handles tasks with missing properties', () => {
      const incompleteTasks = [
        { id: 'incomplete-1' } // Missing other properties
      ];
      
      expect(() => {
        render(<TaskList tasks={incompleteTasks} {...mockHandlers} />);
      }).not.toThrow();
    });

    test('handles duplicate task ids gracefully', () => {
      const duplicateTasks = [
        { id: 'dup', text: 'First', completed: false, createdAt: '', updatedAt: '' },
        { id: 'dup', text: 'Second', completed: true, createdAt: '', updatedAt: '' }
      ];
      
      // React should warn about duplicate keys, but component should still render
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      
      render(<TaskList tasks={duplicateTasks} {...mockHandlers} />);
      
      expect(screen.getByText('2 tasks total')).toBeInTheDocument();
      
      consoleSpy.mockRestore();
    });

    test('handles null tasks array', () => {
      render(<TaskList tasks={null} {...mockHandlers} />);
      
      expect(screen.getByText('No tasks yet. Add one above!')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    test('has proper semantic structure', () => {
      render(<TaskList tasks={mockTasks} {...mockHandlers} />);
      
      const list = screen.getByRole('list');
      expect(list).toBeInTheDocument();
      expect(list).toHaveClass('task-list__items');
    });

    test('provides descriptive list label', () => {
      render(<TaskList tasks={mockTasks} {...mockHandlers} />);
      
      const list = screen.getByRole('list');
      expect(list).toHaveAttribute('aria-label');
      expect(list.getAttribute('aria-label')).toMatch(/task list with \d+ tasks?/i);
    });

    test('loading state is announced to screen readers', () => {
      render(<TaskList {...mockHandlers} loading={true} />);
      
      const loadingElement = screen.getByRole('status');
      expect(loadingElement).toHaveAttribute('aria-live', 'polite');
    });

    test('error state is announced to screen readers', () => {
      render(<TaskList {...mockHandlers} error="Error occurred" />);
      
      const errorElement = screen.getByRole('alert');
      expect(errorElement).toHaveAttribute('aria-live', 'assertive');
    });

    test('task summary updates are announced', () => {
      render(<TaskList tasks={mockTasks} {...mockHandlers} />);
      
      const summary = screen.getByText('3 tasks total');
      expect(summary.closest('.task-list__summary')).toHaveAttribute('aria-live', 'polite');
    });
  });

  describe('State Transitions', () => {
    test('transitions from loading to task list', () => {
      const { rerender } = render(<TaskList {...mockHandlers} loading={true} />);
      
      expect(screen.getByText('Loading tasks...')).toBeInTheDocument();
      
      rerender(<TaskList tasks={mockTasks} {...mockHandlers} loading={false} />);
      
      expect(screen.queryByText('Loading tasks...')).not.toBeInTheDocument();
      expect(screen.getByRole('list')).toBeInTheDocument();
    });

    test('transitions from loading to error state', () => {
      const { rerender } = render(<TaskList {...mockHandlers} loading={true} />);
      
      expect(screen.getByText('Loading tasks...')).toBeInTheDocument();
      
      rerender(<TaskList {...mockHandlers} loading={false} error="Failed to load" />);
      
      expect(screen.queryByText('Loading tasks...')).not.toBeInTheDocument();
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    test('transitions from empty to populated list', () => {
      const { rerender } = render(<TaskList tasks={[]} {...mockHandlers} />);
      
      expect(screen.getByText('No tasks yet. Add one above!')).toBeInTheDocument();
      
      rerender(<TaskList tasks={mockTasks} {...mockHandlers} />);
      
      expect(screen.queryByText('No tasks yet. Add one above!')).not.toBeInTheDocument();
      expect(screen.getByRole('list')).toBeInTheDocument();
    });

    test('transitions from populated list to empty', () => {
      const { rerender } = render(<TaskList tasks={mockTasks} {...mockHandlers} />);
      
      expect(screen.getByRole('list')).toBeInTheDocument();
      
      rerender(<TaskList tasks={[]} {...mockHandlers} />);
      
      expect(screen.queryByRole('list')).not.toBeInTheDocument();
      expect(screen.getByText('No tasks yet. Add one above!')).toBeInTheDocument();
    });
  });
});