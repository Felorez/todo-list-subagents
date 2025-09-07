/**
 * TaskList component for displaying a list of tasks
 * Features: Virtual scrolling ready, accessibility support, empty states
 */

import React from 'react';
import TaskItem from './TaskItem';
import './TaskList.css';

const TaskList = ({ 
  tasks = [], 
  onToggle, 
  onUpdate, 
  onDelete, 
  loading = false,
  error = null,
  emptyMessage = "No tasks yet. Add one above!"
}) => {
  // Loading state
  if (loading) {
    return (
      <div className="task-list__loading" role="status" aria-live="polite">
        <div className="task-list__spinner" aria-hidden="true"></div>
        <span>Loading tasks...</span>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="task-list__error" role="alert" aria-live="assertive">
        <span className="task-list__error-icon" aria-hidden="true">⚠️</span>
        <div>
          <div className="task-list__error-title">Error loading tasks</div>
          <div className="task-list__error-message">{error}</div>
        </div>
      </div>
    );
  }

  // Empty state
  if (tasks.length === 0) {
    return (
      <div className="task-list__empty">
        <div className="task-list__empty-icon" aria-hidden="true">📝</div>
        <div className="task-list__empty-message">{emptyMessage}</div>
      </div>
    );
  }

  // Task list
  return (
    <div className="task-list">
      <ul 
        className="task-list__items"
        role="list"
        aria-label={`Task list with ${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`}
      >
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={onToggle}
            onUpdate={onUpdate}
            onDelete={onDelete}
          />
        ))}
      </ul>
      
      <div className="task-list__summary" aria-live="polite">
        {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} total
      </div>
    </div>
  );
};

export default TaskList;