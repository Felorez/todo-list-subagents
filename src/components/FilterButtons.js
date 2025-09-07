/**
 * FilterButtons component for filtering tasks by status
 * Features: Keyboard navigation, active state management, accessibility
 */

import React from 'react';
import { FILTER_TYPES } from '../utils/taskHelpers';
import './FilterButtons.css';

const FilterButtons = ({ 
  currentFilter, 
  onFilterChange, 
  taskCounts,
  disabled = false 
}) => {
  const filters = [
    { 
      key: FILTER_TYPES.ALL, 
      label: 'All', 
      count: taskCounts.total,
      description: 'Show all tasks'
    },
    { 
      key: FILTER_TYPES.ACTIVE, 
      label: 'Active', 
      count: taskCounts.active,
      description: 'Show active tasks only'
    },
    { 
      key: FILTER_TYPES.COMPLETED, 
      label: 'Completed', 
      count: taskCounts.completed,
      description: 'Show completed tasks only'
    }
  ];

  const handleKeyDown = (e, filterKey) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onFilterChange(filterKey);
    }
  };

  return (
    <div className="filter-buttons" role="tablist" aria-label="Task filters">
      {filters.map(({ key, label, count, description }) => (
        <button
          key={key}
          className={`filter-buttons__button ${
            currentFilter === key ? 'filter-buttons__button--active' : ''
          }`}
          onClick={() => onFilterChange(key)}
          onKeyDown={(e) => handleKeyDown(e, key)}
          disabled={disabled}
          role="tab"
          aria-selected={currentFilter === key}
          aria-controls="task-list"
          aria-label={`${description} (${count})`}
          title={description}
        >
          <span className="filter-buttons__label">{label}</span>
          <span className="filter-buttons__count" aria-hidden="true">
            {count}
          </span>
        </button>
      ))}
    </div>
  );
};

export default FilterButtons;