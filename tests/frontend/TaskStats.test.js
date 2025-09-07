// TaskStats component tests
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskStats from '../../src/components/TaskStats';
import { frontendUtils } from '../setup/frontendSetup';

describe('TaskStats Component', () => {
  const mockTaskCounts = {
    total: 10,
    active: 6,
    completed: 4
  };

  const defaultProps = {
    taskCounts: mockTaskCounts,
    onClearCompleted: jest.fn(),
    onClearAll: jest.fn(),
    disabled: false
  };

  beforeEach(() => {
    jest.clearAllMocks();
    frontendUtils.resetLocalStorage();
    window.confirm = jest.fn(() => true);
  });

  describe('Rendering', () => {
    test('renders progress information', () => {
      render(<TaskStats {...defaultProps} />);
      
      expect(screen.getByText('4 of 10 completed (40%)')).toBeInTheDocument();
    });

    test('renders progress bar with correct percentage', () => {
      render(<TaskStats {...defaultProps} />);
      
      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuenow', '40');
      expect(progressBar).toHaveAttribute('aria-valuemin', '0');
      expect(progressBar).toHaveAttribute('aria-valuemax', '100');
      expect(progressBar).toHaveAttribute('aria-label', '40% of tasks completed');
      
      const progressFill = document.querySelector('.task-stats__progress-fill');
      expect(progressFill).toHaveStyle('width: 40%');
    });

    test('renders quick stats summary', () => {
      render(<TaskStats {...defaultProps} />);
      
      expect(screen.getByText('6')).toBeInTheDocument();
      expect(screen.getByText('Active')).toBeInTheDocument();
      
      expect(screen.getByText('4')).toBeInTheDocument();
      expect(screen.getByText('Done')).toBeInTheDocument();
      
      expect(screen.getByText('10')).toBeInTheDocument();
      expect(screen.getByText('Total')).toBeInTheDocument();
    });

    test('renders clear completed button when there are completed tasks', () => {
      render(<TaskStats {...defaultProps} />);
      
      const clearCompletedButton = screen.getByRole('button', { name: /clear 4 completed tasks/i });
      expect(clearCompletedButton).toBeInTheDocument();
      expect(clearCompletedButton).toHaveTextContent('Clear Completed (4)');
    });

    test('renders clear all button', () => {
      render(<TaskStats {...defaultProps} />);
      
      const clearAllButton = screen.getByRole('button', { name: /clear all 10 tasks/i });
      expect(clearAllButton).toBeInTheDocument();
      expect(clearAllButton).toHaveTextContent('Clear All (10)');
    });

    test('does not render when total tasks is zero', () => {
      const zeroTaskCounts = { total: 0, active: 0, completed: 0 };
      
      const { container } = render(<TaskStats {...defaultProps} taskCounts={zeroTaskCounts} />);
      
      expect(container.firstChild).toBeNull();
    });

    test('does not render clear completed button when no completed tasks', () => {
      const noCompletedCounts = { total: 5, active: 5, completed: 0 };
      
      render(<TaskStats {...defaultProps} taskCounts={noCompletedCounts} />);
      
      expect(screen.queryByRole('button', { name: /clear.*completed/i })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: /clear all 5 tasks/i })).toBeInTheDocument();
    });
  });

  describe('Progress Calculations', () => {
    test('calculates 0% completion correctly', () => {
      const zeroCompletedCounts = { total: 5, active: 5, completed: 0 };
      
      render(<TaskStats {...defaultProps} taskCounts={zeroCompletedCounts} />);
      
      expect(screen.getByText('0 of 5 completed (0%)')).toBeInTheDocument();
      
      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuenow', '0');
      
      const progressFill = document.querySelector('.task-stats__progress-fill');
      expect(progressFill).toHaveStyle('width: 0%');
    });

    test('calculates 100% completion correctly', () => {
      const fullCompletedCounts = { total: 5, active: 0, completed: 5 };
      
      render(<TaskStats {...defaultProps} taskCounts={fullCompletedCounts} />);
      
      expect(screen.getByText('5 of 5 completed (100%)')).toBeInTheDocument();
      
      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuenow', '100');
      
      const progressFill = document.querySelector('.task-stats__progress-fill');
      expect(progressFill).toHaveStyle('width: 100%');
    });

    test('rounds percentage correctly', () => {
      const oddCounts = { total: 3, active: 2, completed: 1 };
      
      render(<TaskStats {...defaultProps} taskCounts={oddCounts} />);
      
      // 1/3 = 33.333... should round to 33%
      expect(screen.getByText('1 of 3 completed (33%)')).toBeInTheDocument();
      
      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuenow', '33');
    });

    test('handles decimal percentages correctly', () => {
      const decimalCounts = { total: 7, active: 4, completed: 3 };
      
      render(<TaskStats {...defaultProps} taskCounts={decimalCounts} />);
      
      // 3/7 = 42.857... should round to 43%
      expect(screen.getByText('3 of 7 completed (43%)')).toBeInTheDocument();
    });
  });

  describe('Clear Completed Functionality', () => {
    test('shows confirmation dialog when clear completed is clicked', async () => {
      const user = userEvent.setup();
      window.confirm = jest.fn(() => true);
      
      render(<TaskStats {...defaultProps} />);
      
      const clearCompletedButton = screen.getByRole('button', { name: /clear 4 completed tasks/i });
      await user.click(clearCompletedButton);
      
      expect(window.confirm).toHaveBeenCalledWith('Clear 4 completed tasks?');
    });

    test('calls onClearCompleted when confirmed', async () => {
      const user = userEvent.setup();
      const mockOnClearCompleted = jest.fn();
      window.confirm = jest.fn(() => true);
      
      render(<TaskStats {...defaultProps} onClearCompleted={mockOnClearCompleted} />);
      
      const clearCompletedButton = screen.getByRole('button', { name: /clear 4 completed tasks/i });
      await user.click(clearCompletedButton);
      
      expect(mockOnClearCompleted).toHaveBeenCalledTimes(1);
    });

    test('does not call onClearCompleted when cancelled', async () => {
      const user = userEvent.setup();
      const mockOnClearCompleted = jest.fn();
      window.confirm = jest.fn(() => false);
      
      render(<TaskStats {...defaultProps} onClearCompleted={mockOnClearCompleted} />);
      
      const clearCompletedButton = screen.getByRole('button', { name: /clear 4 completed tasks/i });
      await user.click(clearCompletedButton);
      
      expect(mockOnClearCompleted).not.toHaveBeenCalled();
    });

    test('handles singular task correctly in confirmation', async () => {
      const user = userEvent.setup();
      const singleCompletedCounts = { total: 2, active: 1, completed: 1 };
      window.confirm = jest.fn(() => true);
      
      render(<TaskStats {...defaultProps} taskCounts={singleCompletedCounts} />);
      
      const clearCompletedButton = screen.getByRole('button', { name: /clear 1 completed task/i });
      await user.click(clearCompletedButton);
      
      expect(window.confirm).toHaveBeenCalledWith('Clear 1 completed task?');
    });

    test('does not call onClearCompleted when no completed tasks', async () => {
      const user = userEvent.setup();
      const mockOnClearCompleted = jest.fn();
      const noCompletedCounts = { total: 5, active: 5, completed: 0 };
      
      render(<TaskStats {...defaultProps} taskCounts={noCompletedCounts} onClearCompleted={mockOnClearCompleted} />);
      
      // Button should not exist
      expect(screen.queryByRole('button', { name: /clear.*completed/i })).not.toBeInTheDocument();
    });
  });

  describe('Clear All Functionality', () => {
    test('shows confirmation dialog when clear all is clicked', async () => {
      const user = userEvent.setup();
      window.confirm = jest.fn(() => true);
      
      render(<TaskStats {...defaultProps} />);
      
      const clearAllButton = screen.getByRole('button', { name: /clear all 10 tasks/i });
      await user.click(clearAllButton);
      
      expect(window.confirm).toHaveBeenCalledWith('Clear all 10 tasks? This cannot be undone.');
    });

    test('calls onClearAll when confirmed', async () => {
      const user = userEvent.setup();
      const mockOnClearAll = jest.fn();
      window.confirm = jest.fn(() => true);
      
      render(<TaskStats {...defaultProps} onClearAll={mockOnClearAll} />);
      
      const clearAllButton = screen.getByRole('button', { name: /clear all 10 tasks/i });
      await user.click(clearAllButton);
      
      expect(mockOnClearAll).toHaveBeenCalledTimes(1);
    });

    test('does not call onClearAll when cancelled', async () => {
      const user = userEvent.setup();
      const mockOnClearAll = jest.fn();
      window.confirm = jest.fn(() => false);
      
      render(<TaskStats {...defaultProps} onClearAll={mockOnClearAll} />);
      
      const clearAllButton = screen.getByRole('button', { name: /clear all 10 tasks/i });
      await user.click(clearAllButton);
      
      expect(mockOnClearAll).not.toHaveBeenCalled();
    });

    test('handles singular task correctly in confirmation', async () => {
      const user = userEvent.setup();
      const singleTaskCounts = { total: 1, active: 0, completed: 1 };
      window.confirm = jest.fn(() => true);
      
      render(<TaskStats {...defaultProps} taskCounts={singleTaskCounts} />);
      
      const clearAllButton = screen.getByRole('button', { name: /clear all 1 task/i });
      await user.click(clearAllButton);
      
      expect(window.confirm).toHaveBeenCalledWith('Clear all 1 task? This cannot be undone.');
    });
  });

  describe('Accessibility', () => {
    test('progress bar has proper ARIA attributes', () => {
      render(<TaskStats {...defaultProps} />);
      
      const progressBar = screen.getByRole('progressbar');
      
      expect(progressBar).toHaveAttribute('aria-valuenow', '40');
      expect(progressBar).toHaveAttribute('aria-valuemin', '0');
      expect(progressBar).toHaveAttribute('aria-valuemax', '100');
      expect(progressBar).toHaveAttribute('aria-label', '40% of tasks completed');
    });

    test('buttons have descriptive ARIA labels', () => {
      render(<TaskStats {...defaultProps} />);
      
      const clearCompletedButton = screen.getByRole('button', { name: 'Clear 4 completed tasks' });
      const clearAllButton = screen.getByRole('button', { name: 'Clear all 10 tasks' });
      
      expect(clearCompletedButton).toBeInTheDocument();
      expect(clearAllButton).toBeInTheDocument();
    });

    test('handles singular vs plural correctly in ARIA labels', () => {
      const singleTaskCounts = { total: 1, active: 0, completed: 1 };
      
      render(<TaskStats {...defaultProps} taskCounts={singleTaskCounts} />);
      
      const clearCompletedButton = screen.getByRole('button', { name: 'Clear 1 completed task' });
      const clearAllButton = screen.getByRole('button', { name: 'Clear all 1 task' });
      
      expect(clearCompletedButton).toBeInTheDocument();
      expect(clearAllButton).toBeInTheDocument();
    });
  });

  describe('Disabled State', () => {
    test('disables buttons when disabled prop is true', () => {
      render(<TaskStats {...defaultProps} disabled={true} />);
      
      const clearCompletedButton = screen.getByRole('button', { name: /clear.*completed/i });
      const clearAllButton = screen.getByRole('button', { name: /clear all/i });
      
      expect(clearCompletedButton).toBeDisabled();
      expect(clearAllButton).toBeDisabled();
    });

    test('does not show confirmation dialog when disabled', async () => {
      const user = userEvent.setup();
      window.confirm = jest.fn();
      
      render(<TaskStats {...defaultProps} disabled={true} />);
      
      const clearAllButton = screen.getByRole('button', { name: /clear all/i });
      
      expect(clearAllButton).toBeDisabled();
      
      await user.click(clearAllButton);
      
      expect(window.confirm).not.toHaveBeenCalled();
    });
  });

  describe('Dynamic Updates', () => {
    test('updates when task counts change', () => {
      const { rerender } = render(<TaskStats {...defaultProps} />);
      
      expect(screen.getByText('4 of 10 completed (40%)')).toBeInTheDocument();
      
      const newTaskCounts = { total: 8, active: 3, completed: 5 };
      rerender(<TaskStats {...defaultProps} taskCounts={newTaskCounts} />);
      
      expect(screen.getByText('5 of 8 completed (63%)')).toBeInTheDocument();
      
      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuenow', '63');
    });

    test('hides clear completed button when completed becomes zero', () => {
      const { rerender } = render(<TaskStats {...defaultProps} />);
      
      expect(screen.getByRole('button', { name: /clear.*completed/i })).toBeInTheDocument();
      
      const noCompletedCounts = { total: 6, active: 6, completed: 0 };
      rerender(<TaskStats {...defaultProps} taskCounts={noCompletedCounts} />);
      
      expect(screen.queryByRole('button', { name: /clear.*completed/i })).not.toBeInTheDocument();
    });

    test('unmounts when total becomes zero', () => {
      const { rerender } = render(<TaskStats {...defaultProps} />);
      
      expect(screen.getByText('4 of 10 completed (40%)')).toBeInTheDocument();
      
      const zeroTaskCounts = { total: 0, active: 0, completed: 0 };
      const { container } = render(<TaskStats {...defaultProps} taskCounts={zeroTaskCounts} />);
      
      expect(container.firstChild).toBeNull();
    });
  });

  describe('Edge Cases', () => {
    test('handles undefined taskCounts gracefully', () => {
      expect(() => {
        render(<TaskStats {...defaultProps} taskCounts={undefined} />);
      }).toThrow();
    });

    test('handles invalid task counts gracefully', () => {
      const invalidCounts = { total: -1, active: -5, completed: 10 };
      
      render(<TaskStats {...defaultProps} taskCounts={invalidCounts} />);
      
      // Should not crash, though the display might be unusual
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    test('handles very large numbers', () => {
      const largeCounts = { total: 999999, active: 500000, completed: 499999 };
      
      render(<TaskStats {...defaultProps} taskCounts={largeCounts} />);
      
      expect(screen.getByText('499999 of 999999 completed (50%)')).toBeInTheDocument();
      expect(screen.getByText('Clear All (999999)')).toBeInTheDocument();
    });

    test('handles zero total with non-zero completed (data inconsistency)', () => {
      const inconsistentCounts = { total: 0, active: 0, completed: 5 };
      
      const { container } = render(<TaskStats {...defaultProps} taskCounts={inconsistentCounts} />);
      
      // Should not render when total is 0
      expect(container.firstChild).toBeNull();
    });
  });

  describe('Button Text Formatting', () => {
    test('formats button text correctly with counts', () => {
      render(<TaskStats {...defaultProps} />);
      
      expect(screen.getByText('Clear Completed (4)')).toBeInTheDocument();
      expect(screen.getByText('Clear All (10)')).toBeInTheDocument();
    });

    test('updates button text when counts change', () => {
      const { rerender } = render(<TaskStats {...defaultProps} />);
      
      expect(screen.getByText('Clear Completed (4)')).toBeInTheDocument();
      
      const newCounts = { total: 15, active: 8, completed: 7 };
      rerender(<TaskStats {...defaultProps} taskCounts={newCounts} />);
      
      expect(screen.getByText('Clear Completed (7)')).toBeInTheDocument();
      expect(screen.getByText('Clear All (15)')).toBeInTheDocument();
    });
  });
});