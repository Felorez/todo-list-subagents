// TaskItem component tests
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskItem from '../../src/components/TaskItem';
import { frontendUtils } from '../setup/frontendSetup';

describe('TaskItem Component', () => {
  const mockTask = {
    id: 'test-task-1',
    text: 'Test task',
    completed: false,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  };

  const mockHandlers = {
    onToggle: jest.fn(),
    onUpdate: jest.fn(() => ({ success: true })),
    onDelete: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
    frontendUtils.resetLocalStorage();
    // Reset window.confirm mock
    window.confirm = jest.fn(() => true);
  });

  describe('Rendering', () => {
    test('renders task information correctly', () => {
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      expect(screen.getByText('Test task')).toBeInTheDocument();
      expect(screen.getByText('1/1/2024')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /mark task.*test task.*as complete/i })).toBeInTheDocument();
    });

    test('renders completed task with correct styling', () => {
      const completedTask = { ...mockTask, completed: true };
      
      render(<TaskItem task={completedTask} {...mockHandlers} />);
      
      const taskItem = screen.getByRole('listitem');
      expect(taskItem).toHaveClass('task-item--completed');
      
      const checkbox = screen.getByRole('button', { name: /mark task.*test task.*as incomplete/i });
      expect(checkbox).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByText('✓')).toBeInTheDocument();
    });

    test('renders action buttons', () => {
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      expect(screen.getByLabelText(/edit task.*test task/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/delete task.*test task/i)).toBeInTheDocument();
    });

    test('displays task creation date', () => {
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      const dateElement = screen.getByLabelText('Created on 1/1/2024');
      expect(dateElement).toBeInTheDocument();
    });
  });

  describe('Task Completion', () => {
    test('toggles task completion when checkbox is clicked', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      const checkbox = screen.getByRole('button', { name: /mark task.*test task.*as complete/i });
      await user.click(checkbox);
      
      expect(mockHandlers.onToggle).toHaveBeenCalledWith('test-task-1');
      expect(mockHandlers.onToggle).toHaveBeenCalledTimes(1);
    });

    test('does not toggle when disabled', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} disabled={true} />);
      
      const checkbox = screen.getByRole('button', { name: /mark task.*test task.*as complete/i });
      
      expect(checkbox).toBeDisabled();
      
      await user.click(checkbox);
      
      expect(mockHandlers.onToggle).not.toHaveBeenCalled();
    });

    test('has accessible checkbox label for incomplete task', () => {
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      const checkbox = screen.getByRole('button', { name: /mark task.*test task.*as complete/i });
      expect(checkbox).toHaveAttribute('aria-pressed', 'false');
    });

    test('has accessible checkbox label for completed task', () => {
      const completedTask = { ...mockTask, completed: true };
      
      render(<TaskItem task={completedTask} {...mockHandlers} />);
      
      const checkbox = screen.getByRole('button', { name: /mark task.*test task.*as incomplete/i });
      expect(checkbox).toHaveAttribute('aria-pressed', 'true');
    });
  });

  describe('Task Editing', () => {
    test('enters edit mode when text is clicked', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      const taskText = screen.getByText('Test task');
      await user.click(taskText);
      
      expect(screen.getByDisplayValue('Test task')).toBeInTheDocument();
      expect(screen.queryByText('Test task')).not.toBeInTheDocument();
    });

    test('enters edit mode when edit button is clicked', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      const editButton = screen.getByLabelText(/edit task.*test task/i);
      await user.click(editButton);
      
      expect(screen.getByDisplayValue('Test task')).toBeInTheDocument();
    });

    test('focuses and selects text when entering edit mode', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      const taskText = screen.getByText('Test task');
      await user.click(taskText);
      
      const input = screen.getByDisplayValue('Test task');
      expect(input).toHaveFocus();
    });

    test('saves edit when Enter is pressed', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      const taskText = screen.getByText('Test task');
      await user.click(taskText);
      
      const input = screen.getByDisplayValue('Test task');
      await user.clear(input);
      await user.type(input, 'Updated task');
      await user.keyboard('{Enter}');
      
      expect(mockHandlers.onUpdate).toHaveBeenCalledWith('test-task-1', 'Updated task');
    });

    test('saves edit when input loses focus', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      const taskText = screen.getByText('Test task');
      await user.click(taskText);
      
      const input = screen.getByDisplayValue('Test task');
      await user.clear(input);
      await user.type(input, 'Updated task');
      await user.tab(); // Loses focus
      
      expect(mockHandlers.onUpdate).toHaveBeenCalledWith('test-task-1', 'Updated task');
    });

    test('cancels edit when Escape is pressed', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      const taskText = screen.getByText('Test task');
      await user.click(taskText);
      
      const input = screen.getByDisplayValue('Test task');
      await user.clear(input);
      await user.type(input, 'Updated task');
      await user.keyboard('{Escape}');
      
      expect(screen.getByText('Test task')).toBeInTheDocument();
      expect(mockHandlers.onUpdate).not.toHaveBeenCalled();
    });

    test('exits edit mode after successful save', async () => {
      const user = userEvent.setup();
      const mockOnUpdate = jest.fn(() => ({ success: true }));
      
      render(<TaskItem task={mockTask} {...mockHandlers} onUpdate={mockOnUpdate} />);
      
      const taskText = screen.getByText('Test task');
      await user.click(taskText);
      
      const input = screen.getByDisplayValue('Test task');
      await user.clear(input);
      await user.type(input, 'Updated task');
      await user.keyboard('{Enter}');
      
      await waitFor(() => {
        expect(screen.queryByDisplayValue('Updated task')).not.toBeInTheDocument();
      });
    });

    test('shows error message when update fails', async () => {
      const user = userEvent.setup();
      const mockOnUpdate = jest.fn(() => ({ 
        success: false, 
        message: 'Update failed' 
      }));
      
      render(<TaskItem task={mockTask} {...mockHandlers} onUpdate={mockOnUpdate} />);
      
      const taskText = screen.getByText('Test task');
      await user.click(taskText);
      
      const input = screen.getByDisplayValue('Test task');
      await user.keyboard('{Enter}');
      
      expect(screen.getByText('Update failed')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    test('remains in edit mode when update fails', async () => {
      const user = userEvent.setup();
      const mockOnUpdate = jest.fn(() => ({ 
        success: false, 
        message: 'Update failed' 
      }));
      
      render(<TaskItem task={mockTask} {...mockHandlers} onUpdate={mockOnUpdate} />);
      
      const taskText = screen.getByText('Test task');
      await user.click(taskText);
      
      const input = screen.getByDisplayValue('Test task');
      await user.keyboard('{Enter}');
      
      expect(screen.getByDisplayValue('Test task')).toBeInTheDocument();
    });

    test('clears error when user starts typing', async () => {
      const user = userEvent.setup();
      const mockOnUpdate = jest.fn(() => ({ 
        success: false, 
        message: 'Update failed' 
      }));
      
      render(<TaskItem task={mockTask} {...mockHandlers} onUpdate={mockOnUpdate} />);
      
      const taskText = screen.getByText('Test task');
      await user.click(taskText);
      
      const input = screen.getByDisplayValue('Test task');
      await user.keyboard('{Enter}');
      
      expect(screen.getByText('Update failed')).toBeInTheDocument();
      
      await user.type(input, ' more text');
      
      expect(screen.queryByText('Update failed')).not.toBeInTheDocument();
    });

    test('does not enter edit mode when disabled', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} disabled={true} />);
      
      const taskText = screen.getByText('Test task');
      await user.click(taskText);
      
      expect(screen.queryByDisplayValue('Test task')).not.toBeInTheDocument();
      expect(screen.getByText('Test task')).toBeInTheDocument();
    });

    test('hides action buttons in edit mode', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      const taskText = screen.getByText('Test task');
      await user.click(taskText);
      
      expect(screen.queryByLabelText(/edit task/i)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/delete task/i)).not.toBeInTheDocument();
    });
  });

  describe('Task Deletion', () => {
    test('deletes task when delete button is clicked and confirmed', async () => {
      const user = userEvent.setup();
      window.confirm = jest.fn(() => true);
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      const deleteButton = screen.getByLabelText(/delete task.*test task/i);
      await user.click(deleteButton);
      
      expect(window.confirm).toHaveBeenCalledWith('Are you sure you want to delete this task?');
      expect(mockHandlers.onDelete).toHaveBeenCalledWith('test-task-1');
    });

    test('does not delete task when deletion is cancelled', async () => {
      const user = userEvent.setup();
      window.confirm = jest.fn(() => false);
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      const deleteButton = screen.getByLabelText(/delete task.*test task/i);
      await user.click(deleteButton);
      
      expect(window.confirm).toHaveBeenCalled();
      expect(mockHandlers.onDelete).not.toHaveBeenCalled();
    });

    test('does not delete when disabled', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} disabled={true} />);
      
      const deleteButton = screen.getByLabelText(/delete task.*test task/i);
      
      expect(deleteButton).toBeDisabled();
      
      await user.click(deleteButton);
      
      expect(window.confirm).not.toHaveBeenCalled();
      expect(mockHandlers.onDelete).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    test('has proper ARIA labels for all interactive elements', () => {
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      expect(screen.getByLabelText(/mark task.*test task.*as complete/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/edit task.*test task/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/delete task.*test task/i)).toBeInTheDocument();
    });

    test('supports keyboard navigation for task text', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      const taskText = screen.getByText('Test task');
      taskText.focus();
      
      await user.keyboard('{Enter}');
      
      expect(screen.getByDisplayValue('Test task')).toBeInTheDocument();
    });

    test('supports keyboard navigation with Space key', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      const taskText = screen.getByText('Test task');
      taskText.focus();
      
      await user.keyboard(' ');
      
      expect(screen.getByDisplayValue('Test task')).toBeInTheDocument();
    });

    test('has proper tabindex when enabled', () => {
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      const taskText = screen.getByText('Test task');
      expect(taskText).toHaveAttribute('tabIndex', '0');
    });

    test('has proper tabindex when disabled', () => {
      render(<TaskItem task={mockTask} {...mockHandlers} disabled={true} />);
      
      const taskText = screen.getByText('Test task');
      expect(taskText).toHaveAttribute('tabIndex', '-1');
    });

    test('associates error message with edit input', async () => {
      const user = userEvent.setup();
      const mockOnUpdate = jest.fn(() => ({ 
        success: false, 
        message: 'Update failed' 
      }));
      
      render(<TaskItem task={mockTask} {...mockHandlers} onUpdate={mockOnUpdate} />);
      
      const taskText = screen.getByText('Test task');
      await user.click(taskText);
      
      const input = screen.getByDisplayValue('Test task');
      await user.keyboard('{Enter}');
      
      expect(input).toHaveAttribute('aria-describedby', `task-error-${mockTask.id}`);
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByRole('alert')).toHaveAttribute('id', `task-error-${mockTask.id}`);
    });

    test('edit input has proper accessibility attributes', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      const taskText = screen.getByText('Test task');
      await user.click(taskText);
      
      const input = screen.getByDisplayValue('Test task');
      
      expect(input).toHaveAttribute('aria-label', 'Edit task description');
      expect(input).toHaveAttribute('aria-invalid', 'false');
      expect(input).toHaveAttribute('maxLength', '500');
    });
  });

  describe('Disabled State', () => {
    test('disables all interactions when disabled prop is true', () => {
      render(<TaskItem task={mockTask} {...mockHandlers} disabled={true} />);
      
      const checkbox = screen.getByRole('button', { name: /mark task.*test task.*as complete/i });
      const editButton = screen.getByLabelText(/edit task.*test task/i);
      const deleteButton = screen.getByLabelText(/delete task.*test task/i);
      
      expect(checkbox).toBeDisabled();
      expect(editButton).toBeDisabled();
      expect(deleteButton).toBeDisabled();
    });

    test('task text is not focusable when disabled', () => {
      render(<TaskItem task={mockTask} {...mockHandlers} disabled={true} />);
      
      const taskText = screen.getByText('Test task');
      expect(taskText).toHaveAttribute('tabIndex', '-1');
    });
  });

  describe('Date Formatting', () => {
    test('formats date correctly', () => {
      const taskWithDate = {
        ...mockTask,
        createdAt: '2024-12-25T15:30:00Z'
      };
      
      render(<TaskItem task={taskWithDate} {...mockHandlers} />);
      
      // Note: Date formatting may vary by locale
      expect(screen.getByText(/12\/25\/2024|25\/12\/2024/)).toBeInTheDocument();
    });

    test('handles invalid date gracefully', () => {
      const taskWithInvalidDate = {
        ...mockTask,
        createdAt: 'invalid-date'
      };
      
      render(<TaskItem task={taskWithInvalidDate} {...mockHandlers} />);
      
      // Should not crash and should display some date representation
      expect(screen.getByText(/invalid date|nan/i)).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    test('handles empty task text', () => {
      const emptyTask = { ...mockTask, text: '' };
      
      render(<TaskItem task={emptyTask} {...mockHandlers} />);
      
      expect(screen.getByText('')).toBeInTheDocument();
    });

    test('handles very long task text', () => {
      const longText = 'A'.repeat(500);
      const longTask = { ...mockTask, text: longText };
      
      render(<TaskItem task={longTask} {...mockHandlers} />);
      
      expect(screen.getByText(longText)).toBeInTheDocument();
    });

    test('handles special characters in task text', () => {
      const specialText = 'Task with special chars: !@#$%^&*()_+-=[]{}|;:,.<>?';
      const specialTask = { ...mockTask, text: specialText };
      
      render(<TaskItem task={specialTask} {...mockHandlers} />);
      
      expect(screen.getByText(specialText)).toBeInTheDocument();
    });

    test('prevents Shift+Enter from saving in edit mode', async () => {
      const user = userEvent.setup();
      
      render(<TaskItem task={mockTask} {...mockHandlers} />);
      
      const taskText = screen.getByText('Test task');
      await user.click(taskText);
      
      const input = screen.getByDisplayValue('Test task');
      await user.clear(input);
      await user.type(input, 'Updated task');
      await user.keyboard('{Shift>}{Enter}{/Shift}');
      
      // Should still be in edit mode
      expect(screen.getByDisplayValue('Updated task')).toBeInTheDocument();
      expect(mockHandlers.onUpdate).not.toHaveBeenCalled();
    });
  });
});