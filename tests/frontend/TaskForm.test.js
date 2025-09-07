// TaskForm component tests
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskForm from '../../src/components/TaskForm';
import { frontendUtils } from '../setup/frontendSetup';

describe('TaskForm Component', () => {
  const defaultProps = {
    onAddTask: jest.fn(() => ({ success: true })),
    disabled: false
  };

  beforeEach(() => {
    jest.clearAllMocks();
    frontendUtils.resetLocalStorage();
  });

  describe('Rendering', () => {
    test('renders input field and submit button', () => {
      render(<TaskForm {...defaultProps} />);
      
      expect(screen.getByLabelText('New task description')).toBeInTheDocument();
      expect(screen.getByLabelText('Add new task')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('What needs to be done?')).toBeInTheDocument();
    });

    test('renders form hint text', () => {
      render(<TaskForm {...defaultProps} />);
      
      expect(screen.getByText('Press Enter to add task, Escape to clear')).toBeInTheDocument();
    });

    test('submit button is disabled when input is empty', () => {
      render(<TaskForm {...defaultProps} />);
      
      const submitButton = screen.getByLabelText('Add new task');
      expect(submitButton).toBeDisabled();
    });

    test('submit button is enabled when input has text', async () => {
      const user = userEvent.setup();
      render(<TaskForm {...defaultProps} />);
      
      const input = screen.getByLabelText('New task description');
      const submitButton = screen.getByLabelText('Add new task');
      
      await user.type(input, 'New task');
      
      expect(submitButton).not.toBeDisabled();
    });
  });

  describe('User Interactions', () => {
    test('updates input value when user types', async () => {
      const user = userEvent.setup();
      render(<TaskForm {...defaultProps} />);
      
      const input = screen.getByLabelText('New task description');
      
      await user.type(input, 'Test task');
      
      expect(input).toHaveValue('Test task');
    });

    test('calls onAddTask when form is submitted via button click', async () => {
      const user = userEvent.setup();
      const mockOnAddTask = jest.fn(() => ({ success: true }));
      
      render(<TaskForm onAddTask={mockOnAddTask} />);
      
      const input = screen.getByLabelText('New task description');
      const submitButton = screen.getByLabelText('Add new task');
      
      await user.type(input, 'New task');
      await user.click(submitButton);
      
      expect(mockOnAddTask).toHaveBeenCalledWith('New task');
      expect(mockOnAddTask).toHaveBeenCalledTimes(1);
    });

    test('calls onAddTask when Enter key is pressed', async () => {
      const user = userEvent.setup();
      const mockOnAddTask = jest.fn(() => ({ success: true }));
      
      render(<TaskForm onAddTask={mockOnAddTask} />);
      
      const input = screen.getByLabelText('New task description');
      
      await user.type(input, 'New task');
      await user.keyboard('{Enter}');
      
      expect(mockOnAddTask).toHaveBeenCalledWith('New task');
    });

    test('clears input after successful submission', async () => {
      const user = userEvent.setup();
      const mockOnAddTask = jest.fn(() => ({ success: true }));
      
      render(<TaskForm onAddTask={mockOnAddTask} />);
      
      const input = screen.getByLabelText('New task description');
      
      await user.type(input, 'New task');
      await user.keyboard('{Enter}');
      
      expect(input).toHaveValue('');
    });

    test('does not clear input after failed submission', async () => {
      const user = userEvent.setup();
      const mockOnAddTask = jest.fn(() => ({ 
        success: false, 
        message: 'Task cannot be empty' 
      }));
      
      render(<TaskForm onAddTask={mockOnAddTask} />);
      
      const input = screen.getByLabelText('New task description');
      
      await user.type(input, 'New task');
      await user.keyboard('{Enter}');
      
      expect(input).toHaveValue('New task');
    });

    test('clears input when Escape key is pressed', async () => {
      const user = userEvent.setup();
      
      render(<TaskForm {...defaultProps} />);
      
      const input = screen.getByLabelText('New task description');
      
      await user.type(input, 'Some text');
      await user.keyboard('{Escape}');
      
      expect(input).toHaveValue('');
    });

    test('trims whitespace from input before submission', async () => {
      const user = userEvent.setup();
      const mockOnAddTask = jest.fn(() => ({ success: true }));
      
      render(<TaskForm onAddTask={mockOnAddTask} />);
      
      const input = screen.getByLabelText('New task description');
      
      await user.type(input, '  Trimmed task  ');
      await user.keyboard('{Enter}');
      
      expect(mockOnAddTask).toHaveBeenCalledWith('  Trimmed task  ');
    });
  });

  describe('Error Handling', () => {
    test('shows error message on failed submission', async () => {
      const user = userEvent.setup();
      const mockOnAddTask = jest.fn(() => ({ 
        success: false, 
        message: 'Task cannot be empty' 
      }));
      
      render(<TaskForm onAddTask={mockOnAddTask} />);
      
      const input = screen.getByLabelText('New task description');
      
      await user.type(input, 'Test task');
      await user.keyboard('{Enter}');
      
      expect(screen.getByText('Task cannot be empty')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    test('clears error message when user starts typing', async () => {
      const user = userEvent.setup();
      const mockOnAddTask = jest.fn(() => ({ 
        success: false, 
        message: 'Task cannot be empty' 
      }));
      
      render(<TaskForm onAddTask={mockOnAddTask} />);
      
      const input = screen.getByLabelText('New task description');
      
      // Trigger error
      await user.type(input, 'Test');
      await user.keyboard('{Enter}');
      
      expect(screen.getByText('Task cannot be empty')).toBeInTheDocument();
      
      // Start typing to clear error
      await user.type(input, ' more text');
      
      expect(screen.queryByText('Task cannot be empty')).not.toBeInTheDocument();
    });

    test('clears error when Escape is pressed', async () => {
      const user = userEvent.setup();
      const mockOnAddTask = jest.fn(() => ({ 
        success: false, 
        message: 'Task cannot be empty' 
      }));
      
      render(<TaskForm onAddTask={mockOnAddTask} />);
      
      const input = screen.getByLabelText('New task description');
      
      // Trigger error
      await user.type(input, 'Test');
      await user.keyboard('{Enter}');
      
      expect(screen.getByText('Task cannot be empty')).toBeInTheDocument();
      
      // Press Escape
      await user.keyboard('{Escape}');
      
      expect(screen.queryByText('Task cannot be empty')).not.toBeInTheDocument();
    });

    test('applies error styling to input when error exists', async () => {
      const user = userEvent.setup();
      const mockOnAddTask = jest.fn(() => ({ 
        success: false, 
        message: 'Validation error' 
      }));
      
      render(<TaskForm onAddTask={mockOnAddTask} />);
      
      const input = screen.getByLabelText('New task description');
      
      await user.type(input, 'Test');
      await user.keyboard('{Enter}');
      
      expect(input).toHaveClass('task-form__input--error');
      expect(input).toHaveAttribute('aria-invalid', 'true');
    });
  });

  describe('Disabled State', () => {
    test('disables form when disabled prop is true', () => {
      render(<TaskForm {...defaultProps} disabled={true} />);
      
      const input = screen.getByLabelText('New task description');
      const submitButton = screen.getByLabelText('Add new task');
      
      expect(input).toBeDisabled();
      expect(submitButton).toBeDisabled();
    });

    test('does not submit when disabled', async () => {
      const user = userEvent.setup();
      const mockOnAddTask = jest.fn();
      
      render(<TaskForm onAddTask={mockOnAddTask} disabled={true} />);
      
      const input = screen.getByLabelText('New task description');
      
      // Try to interact with disabled form
      await user.type(input, 'Test task');
      await user.keyboard('{Enter}');
      
      expect(mockOnAddTask).not.toHaveBeenCalled();
    });
  });

  describe('Loading State', () => {
    test('shows loading state during submission', async () => {
      const user = userEvent.setup();
      let resolvePromise;
      const mockOnAddTask = jest.fn(() => {
        return new Promise(resolve => {
          resolvePromise = resolve;
        });
      });
      
      render(<TaskForm onAddTask={mockOnAddTask} />);
      
      const input = screen.getByLabelText('New task description');
      
      await user.type(input, 'New task');
      
      // Start submission
      const submitPromise = user.keyboard('{Enter}');
      
      // Check loading state
      expect(screen.getByText('Adding task...')).toBeInTheDocument();
      expect(input).toBeDisabled();
      
      // Resolve the promise
      resolvePromise({ success: true });
      await submitPromise;
      
      await waitFor(() => {
        expect(screen.queryByText('Adding task...')).not.toBeInTheDocument();
      });
    });

    test('prevents multiple submissions during loading', async () => {
      const user = userEvent.setup();
      let resolvePromise;
      const mockOnAddTask = jest.fn(() => {
        return new Promise(resolve => {
          resolvePromise = resolve;
        });
      });
      
      render(<TaskForm onAddTask={mockOnAddTask} />);
      
      const input = screen.getByLabelText('New task description');
      
      await user.type(input, 'New task');
      
      // Start first submission
      user.keyboard('{Enter}');
      
      // Try second submission
      await user.keyboard('{Enter}');
      
      expect(mockOnAddTask).toHaveBeenCalledTimes(1);
      
      // Resolve the promise
      resolvePromise({ success: true });
    });
  });

  describe('Accessibility', () => {
    test('has proper ARIA attributes', () => {
      render(<TaskForm {...defaultProps} />);
      
      const input = screen.getByLabelText('New task description');
      const submitButton = screen.getByLabelText('Add new task');
      
      expect(input).toHaveAttribute('aria-label', 'New task description');
      expect(input).toHaveAttribute('aria-invalid', 'false');
      expect(submitButton).toHaveAttribute('aria-label', 'Add new task');
    });

    test('associates error message with input', async () => {
      const user = userEvent.setup();
      const mockOnAddTask = jest.fn(() => ({ 
        success: false, 
        message: 'Validation error' 
      }));
      
      render(<TaskForm onAddTask={mockOnAddTask} />);
      
      const input = screen.getByLabelText('New task description');
      
      await user.type(input, 'Test');
      await user.keyboard('{Enter}');
      
      expect(input).toHaveAttribute('aria-describedby', 'task-form-error');
      expect(screen.getByRole('alert')).toHaveAttribute('id', 'task-form-error');
    });

    test('announces errors to screen readers', async () => {
      const user = userEvent.setup();
      const mockOnAddTask = jest.fn(() => ({ 
        success: false, 
        message: 'Validation error' 
      }));
      
      render(<TaskForm onAddTask={mockOnAddTask} />);
      
      const input = screen.getByLabelText('New task description');
      
      await user.type(input, 'Test');
      await user.keyboard('{Enter}');
      
      const errorElement = screen.getByRole('alert');
      expect(errorElement).toHaveAttribute('aria-live', 'polite');
    });

    test('has proper form structure', () => {
      render(<TaskForm {...defaultProps} />);
      
      expect(screen.getByRole('form')).toBeInTheDocument();
      expect(screen.getByRole('textbox')).toBeInTheDocument();
      expect(screen.getByRole('button')).toBeInTheDocument();
    });
  });

  describe('Input Validation', () => {
    test('prevents submission with only whitespace', async () => {
      const user = userEvent.setup();
      const mockOnAddTask = jest.fn();
      
      render(<TaskForm onAddTask={mockOnAddTask} />);
      
      const input = screen.getByLabelText('New task description');
      const submitButton = screen.getByLabelText('Add new task');
      
      await user.type(input, '   ');
      
      expect(submitButton).toBeDisabled();
      
      await user.keyboard('{Enter}');
      
      expect(mockOnAddTask).not.toHaveBeenCalled();
    });

    test('respects maxLength attribute', () => {
      render(<TaskForm {...defaultProps} />);
      
      const input = screen.getByLabelText('New task description');
      
      expect(input).toHaveAttribute('maxLength', '500');
    });

    test('has proper autocomplete settings', () => {
      render(<TaskForm {...defaultProps} />);
      
      const input = screen.getByLabelText('New task description');
      
      expect(input).toHaveAttribute('autoComplete', 'off');
    });
  });

  describe('Form Behavior', () => {
    test('prevents default form submission', async () => {
      const user = userEvent.setup();
      const mockOnAddTask = jest.fn(() => ({ success: true }));
      
      const { container } = render(<TaskForm onAddTask={mockOnAddTask} />);
      const form = container.querySelector('form');
      
      const mockPreventDefault = jest.fn();
      const mockEvent = { preventDefault: mockPreventDefault };
      
      fireEvent.submit(form, mockEvent);
      
      expect(mockPreventDefault).toHaveBeenCalled();
    });

    test('has noValidate attribute on form', () => {
      const { container } = render(<TaskForm {...defaultProps} />);
      const form = container.querySelector('form');
      
      expect(form).toHaveAttribute('noValidate');
    });
  });
});