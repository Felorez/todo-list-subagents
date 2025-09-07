/**
 * TaskStats component for displaying task statistics and bulk actions
 * Features: Progress visualization, bulk operations, accessibility
 */

import React from 'react';
import './TaskStats.css';

const TaskStats = ({ 
  taskCounts, 
  onClearCompleted, 
  onClearAll, 
  disabled = false 
}) => {
  const { total, active, completed } = taskCounts;
  const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  
  const handleClearCompleted = () => {
    if (completed > 0 && window.confirm(`Clear ${completed} completed task${completed !== 1 ? 's' : ''}?`)) {
      onClearCompleted();
    }
  };

  const handleClearAll = () => {
    if (total > 0 && window.confirm(`Clear all ${total} task${total !== 1 ? 's' : ''}? This cannot be undone.`)) {
      onClearAll();
    }
  };

  if (total === 0) {
    return null;
  }

  return (
    <div className="task-stats">
      {/* Progress bar */}
      <div className="task-stats__progress">
        <div className="task-stats__progress-info">
          <span className="task-stats__progress-text">
            {completed} of {total} completed ({completionPercentage}%)
          </span>
        </div>
        <div 
          className="task-stats__progress-bar"
          role="progressbar"
          aria-valuenow={completionPercentage}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label={`${completionPercentage}% of tasks completed`}
        >
          <div 
            className="task-stats__progress-fill"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </div>

      {/* Quick stats */}
      <div className="task-stats__summary">
        <div className="task-stats__stat">
          <span className="task-stats__stat-value">{active}</span>
          <span className="task-stats__stat-label">Active</span>
        </div>
        <div className="task-stats__stat">
          <span className="task-stats__stat-value">{completed}</span>
          <span className="task-stats__stat-label">Done</span>
        </div>
        <div className="task-stats__stat">
          <span className="task-stats__stat-value">{total}</span>
          <span className="task-stats__stat-label">Total</span>
        </div>
      </div>

      {/* Bulk actions */}
      {(completed > 0 || total > 0) && (
        <div className="task-stats__actions">
          {completed > 0 && (
            <button
              className="task-stats__action task-stats__action--clear-completed"
              onClick={handleClearCompleted}
              disabled={disabled}
              aria-label={`Clear ${completed} completed task${completed !== 1 ? 's' : ''}`}
            >
              Clear Completed ({completed})
            </button>
          )}
          
          <button
            className="task-stats__action task-stats__action--clear-all"
            onClick={handleClearAll}
            disabled={disabled}
            aria-label={`Clear all ${total} task${total !== 1 ? 's' : ''}`}
          >
            Clear All ({total})
          </button>
        </div>
      )}
    </div>
  );
};

export default TaskStats;