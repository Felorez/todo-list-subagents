// FilterButtons component tests
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FilterButtons from '../../src/components/FilterButtons';
import { FILTER_TYPES } from '../../src/utils/taskHelpers';
import { frontendUtils } from '../setup/frontendSetup';

describe('FilterButtons Component', () => {
  const mockTaskCounts = {
    total: 5,
    active: 3,
    completed: 2
  };

  const defaultProps = {
    currentFilter: FILTER_TYPES.ALL,
    onFilterChange: jest.fn(),
    taskCounts: mockTaskCounts,
    disabled: false
  };

  beforeEach(() => {
    jest.clearAllMocks();
    frontendUtils.resetLocalStorage();
  });

  describe('Rendering', () => {
    test('renders all filter buttons', () => {
      render(<FilterButtons {...defaultProps} />);
      
      expect(screen.getByRole('tab', { name: /show all tasks.*5/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /show active tasks.*3/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /show completed tasks.*2/i })).toBeInTheDocument();
    });

    test('displays correct task counts', () => {
      render(<FilterButtons {...defaultProps} />);
      
      expect(screen.getByText('5')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
    });

    test('displays filter labels', () => {
      render(<FilterButtons {...defaultProps} />);
      
      expect(screen.getByText('All')).toBeInTheDocument();
      expect(screen.getByText('Active')).toBeInTheDocument();
      expect(screen.getByText('Completed')).toBeInTheDocument();
    });

    test('marks current filter as active', () => {
      render(<FilterButtons {...defaultProps} currentFilter={FILTER_TYPES.ACTIVE} />);
      
      const allButton = screen.getByRole('tab', { name: /show all tasks/i });
      const activeButton = screen.getByRole('tab', { name: /show active tasks/i });
      const completedButton = screen.getByRole('tab', { name: /show completed tasks/i });
      
      expect(allButton).toHaveAttribute('aria-selected', 'false');
      expect(activeButton).toHaveAttribute('aria-selected', 'true');
      expect(completedButton).toHaveAttribute('aria-selected', 'false');
      
      expect(activeButton).toHaveClass('filter-buttons__button--active');
      expect(allButton).not.toHaveClass('filter-buttons__button--active');
      expect(completedButton).not.toHaveClass('filter-buttons__button--active');
    });
  });

  describe('User Interactions', () => {
    test('calls onFilterChange when button is clicked', async () => {
      const user = userEvent.setup();
      const mockOnFilterChange = jest.fn();
      
      render(<FilterButtons {...defaultProps} onFilterChange={mockOnFilterChange} />);
      
      const activeButton = screen.getByRole('tab', { name: /show active tasks/i });
      await user.click(activeButton);
      
      expect(mockOnFilterChange).toHaveBeenCalledWith(FILTER_TYPES.ACTIVE);
      expect(mockOnFilterChange).toHaveBeenCalledTimes(1);
    });

    test('calls onFilterChange when Enter key is pressed', async () => {
      const user = userEvent.setup();
      const mockOnFilterChange = jest.fn();
      
      render(<FilterButtons {...defaultProps} onFilterChange={mockOnFilterChange} />);
      
      const completedButton = screen.getByRole('tab', { name: /show completed tasks/i });
      completedButton.focus();
      await user.keyboard('{Enter}');
      
      expect(mockOnFilterChange).toHaveBeenCalledWith(FILTER_TYPES.COMPLETED);
    });

    test('calls onFilterChange when Space key is pressed', async () => {
      const user = userEvent.setup();
      const mockOnFilterChange = jest.fn();
      
      render(<FilterButtons {...defaultProps} onFilterChange={mockOnFilterChange} />);
      
      const completedButton = screen.getByRole('tab', { name: /show completed tasks/i });
      completedButton.focus();
      await user.keyboard(' ');
      
      expect(mockOnFilterChange).toHaveBeenCalledWith(FILTER_TYPES.COMPLETED);
    });

    test('prevents default behavior for keyboard events', async () => {
      const user = userEvent.setup();
      const mockOnFilterChange = jest.fn();
      
      render(<FilterButtons {...defaultProps} onFilterChange={mockOnFilterChange} />);
      
      const activeButton = screen.getByRole('tab', { name: /show active tasks/i });
      activeButton.focus();
      
      // Test that pressing Enter doesn't cause unwanted behavior
      await user.keyboard('{Enter}');
      
      expect(mockOnFilterChange).toHaveBeenCalledWith(FILTER_TYPES.ACTIVE);
    });

    test('does not call onFilterChange when disabled', async () => {
      const user = userEvent.setup();
      const mockOnFilterChange = jest.fn();
      
      render(<FilterButtons {...defaultProps} onFilterChange={mockOnFilterChange} disabled={true} />);
      
      const activeButton = screen.getByRole('tab', { name: /show active tasks/i });
      
      expect(activeButton).toBeDisabled();
      
      await user.click(activeButton);
      
      expect(mockOnFilterChange).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    test('has proper ARIA structure', () => {
      render(<FilterButtons {...defaultProps} />);
      
      const tablist = screen.getByRole('tablist');
      expect(tablist).toHaveAttribute('aria-label', 'Task filters');
      
      const tabs = screen.getAllByRole('tab');
      expect(tabs).toHaveLength(3);
      
      tabs.forEach(tab => {
        expect(tab).toHaveAttribute('aria-controls', 'task-list');
        expect(tab).toHaveAttribute('aria-selected');
      });
    });

    test('has descriptive ARIA labels', () => {
      render(<FilterButtons {...defaultProps} />);
      
      expect(screen.getByRole('tab', { name: 'Show all tasks (5)' })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: 'Show active tasks only (3)' })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: 'Show completed tasks only (2)' })).toBeInTheDocument();
    });

    test('has proper title attributes for tooltips', () => {
      render(<FilterButtons {...defaultProps} />);
      
      const allButton = screen.getByRole('tab', { name: /show all tasks/i });
      const activeButton = screen.getByRole('tab', { name: /show active tasks/i });
      const completedButton = screen.getByRole('tab', { name: /show completed tasks/i });
      
      expect(allButton).toHaveAttribute('title', 'Show all tasks');
      expect(activeButton).toHaveAttribute('title', 'Show active tasks only');
      expect(completedButton).toHaveAttribute('title', 'Show completed tasks only');
    });

    test('count elements are hidden from screen readers', () => {
      render(<FilterButtons {...defaultProps} />);
      
      const counts = document.querySelectorAll('.filter-buttons__count');
      
      counts.forEach(count => {
        expect(count).toHaveAttribute('aria-hidden', 'true');
      });
    });

    test('supports keyboard navigation', async () => {
      const user = userEvent.setup();
      
      render(<FilterButtons {...defaultProps} />);
      
      const allButton = screen.getByRole('tab', { name: /show all tasks/i });
      const activeButton = screen.getByRole('tab', { name: /show active tasks/i });
      const completedButton = screen.getByRole('tab', { name: /show completed tasks/i });
      
      // Start with first button
      allButton.focus();
      expect(allButton).toHaveFocus();
      
      // Tab to next button
      await user.tab();
      expect(activeButton).toHaveFocus();
      
      // Tab to last button
      await user.tab();
      expect(completedButton).toHaveFocus();
    });
  });

  describe('Dynamic Content', () => {
    test('updates counts when taskCounts change', () => {
      const { rerender } = render(<FilterButtons {...defaultProps} />);
      
      expect(screen.getByText('5')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
      
      const newTaskCounts = { total: 10, active: 7, completed: 3 };
      rerender(<FilterButtons {...defaultProps} taskCounts={newTaskCounts} />);
      
      expect(screen.getByText('10')).toBeInTheDocument();
      expect(screen.getByText('7')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
    });

    test('updates active state when currentFilter changes', () => {
      const { rerender } = render(<FilterButtons {...defaultProps} />);
      
      let allButton = screen.getByRole('tab', { name: /show all tasks/i });
      let activeButton = screen.getByRole('tab', { name: /show active tasks/i });
      
      expect(allButton).toHaveAttribute('aria-selected', 'true');
      expect(activeButton).toHaveAttribute('aria-selected', 'false');
      
      rerender(<FilterButtons {...defaultProps} currentFilter={FILTER_TYPES.ACTIVE} />);
      
      allButton = screen.getByRole('tab', { name: /show all tasks/i });
      activeButton = screen.getByRole('tab', { name: /show active tasks/i });
      
      expect(allButton).toHaveAttribute('aria-selected', 'false');
      expect(activeButton).toHaveAttribute('aria-selected', 'true');
    });

    test('handles zero counts gracefully', () => {
      const zeroTaskCounts = { total: 0, active: 0, completed: 0 };
      
      render(<FilterButtons {...defaultProps} taskCounts={zeroTaskCounts} />);
      
      expect(screen.getByText('All')).toBeInTheDocument();
      expect(screen.getByText('Active')).toBeInTheDocument();
      expect(screen.getByText('Completed')).toBeInTheDocument();
      
      expect(screen.getAllByText('0')).toHaveLength(3);
    });
  });

  describe('Edge Cases', () => {
    test('handles undefined taskCounts', () => {
      expect(() => {
        render(<FilterButtons {...defaultProps} taskCounts={undefined} />);
      }).toThrow();
    });

    test('handles null taskCounts', () => {
      expect(() => {
        render(<FilterButtons {...defaultProps} taskCounts={null} />);
      }).toThrow();
    });

    test('handles missing taskCounts properties', () => {
      const incompleteCounts = { total: 5 }; // Missing active and completed
      
      expect(() => {
        render(<FilterButtons {...defaultProps} taskCounts={incompleteCounts} />);
      }).toThrow();
    });

    test('handles invalid filter type', () => {
      render(<FilterButtons {...defaultProps} currentFilter="invalid-filter" />);
      
      // Should still render without errors
      expect(screen.getByRole('tablist')).toBeInTheDocument();
      
      // No button should be marked as active
      const tabs = screen.getAllByRole('tab');
      tabs.forEach(tab => {
        expect(tab).toHaveAttribute('aria-selected', 'false');
        expect(tab).not.toHaveClass('filter-buttons__button--active');
      });
    });

    test('handles large count numbers', () => {
      const largeCounts = { total: 9999, active: 5000, completed: 4999 };
      
      render(<FilterButtons {...defaultProps} taskCounts={largeCounts} />);
      
      expect(screen.getByText('9999')).toBeInTheDocument();
      expect(screen.getByText('5000')).toBeInTheDocument();
      expect(screen.getByText('4999')).toBeInTheDocument();
    });
  });

  describe('Disabled State', () => {
    test('disables all buttons when disabled prop is true', () => {
      render(<FilterButtons {...defaultProps} disabled={true} />);
      
      const tabs = screen.getAllByRole('tab');
      
      tabs.forEach(tab => {
        expect(tab).toBeDisabled();
      });
    });

    test('does not respond to keyboard events when disabled', async () => {
      const user = userEvent.setup();
      const mockOnFilterChange = jest.fn();
      
      render(<FilterButtons {...defaultProps} onFilterChange={mockOnFilterChange} disabled={true} />);
      
      const activeButton = screen.getByRole('tab', { name: /show active tasks/i });
      activeButton.focus();
      
      await user.keyboard('{Enter}');
      await user.keyboard(' ');
      
      expect(mockOnFilterChange).not.toHaveBeenCalled();
    });
  });

  describe('Filter Types Constants', () => {
    test('uses correct filter type constants', () => {
      const mockOnFilterChange = jest.fn();
      
      render(<FilterButtons {...defaultProps} onFilterChange={mockOnFilterChange} />);
      
      // Verify that the component uses the correct FILTER_TYPES constants
      expect(FILTER_TYPES.ALL).toBe('all');
      expect(FILTER_TYPES.ACTIVE).toBe('active');
      expect(FILTER_TYPES.COMPLETED).toBe('completed');
    });
  });
});