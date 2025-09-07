/**
 * TaskItem component for displaying and editing individual tasks
 * Features: Inline editing, keyboard navigation, accessibility support
 */

import React, { useState, useRef, useEffect } from 'react';
import './TaskItem.css';

const TaskItem = ({ 
  task, 
  onToggle, 
  onUpdate, 
  onDelete, 
  disabled = false 
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(task.text);
  const [error, setError] = useState('');
  const editInputRef = useRef(null);

  // Focus input when entering edit mode
  useEffect(() => {
    if (isEditing && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [isEditing]);

  const handleEdit = () => {
    if (disabled) return;
    setIsEditing(true);
    setEditValue(task.text);
    setError('');
  };

  const handleSave = () => {
    const result = onUpdate(task.id, editValue);
    if (result.success) {
      setIsEditing(false);
      setError('');
    } else {
      setError(result.message);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditValue(task.text);
    setError('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const handleToggle = () => {
    if (!disabled) {
      onToggle(task.id);
    }
  };

  const handleDelete = () => {
    if (!disabled && window.confirm('Are you sure you want to delete this task?')) {
      onDelete(task.id);
    }
  };

  const taskDate = new Date(task.createdAt).toLocaleDateString();

  return (
    <li className={`task-item ${task.completed ? 'task-item--completed' : ''}`}>
      <div className="task-item__content">
        {/* Checkbox */}
        <button
          className="task-item__checkbox"
          onClick={handleToggle}
          disabled={disabled}
          aria-label={`Mark task "${task.text}" as ${task.completed ? 'incomplete' : 'complete'}`}
          aria-pressed={task.completed}
        >
          <span className="task-item__checkbox-icon" aria-hidden="true">
            {task.completed ? '✓' : ''}
          </span>
        </button>

        {/* Task text */}
        <div className="task-item__text-container">
          {isEditing ? (
            <div className="task-item__edit-form">
              <input
                ref={editInputRef}
                type="text"
                className={`task-item__edit-input ${error ? 'task-item__edit-input--error' : ''}`}
                value={editValue}
                onChange={(e) => {
                  setEditValue(e.target.value);
                  if (error) setError('');
                }}
                onKeyDown={handleKeyDown}
                onBlur={handleSave}
                disabled={disabled}
                maxLength={500}
                aria-label="Edit task description"
                aria-describedby={error ? `task-error-${task.id}` : undefined}
                aria-invalid={error ? 'true' : 'false'}
              />
              {error && (
                <div 
                  id={`task-error-${task.id}`}
                  className="task-item__error"
                  role="alert"
                >
                  {error}
                </div>
              )}
            </div>
          ) : (
            <span 
              className="task-item__text"
              onClick={handleEdit}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleEdit();
                }
              }}
              tabIndex={disabled ? -1 : 0}
              role="button"
              aria-label={`Edit task: ${task.text}`}
            >
              {task.text}
            </span>
          )}
          
          <div className="task-item__meta">
            <span className="task-item__date" aria-label={`Created on ${taskDate}`}>
              {taskDate}
            </span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="task-item__actions">
          {!isEditing && (
            <>
              <button
                className="task-item__action task-item__action--edit"
                onClick={handleEdit}
                disabled={disabled}
                aria-label={`Edit task: ${task.text}`}
              >
                <span aria-hidden="true">✏️</span>
              </button>
              
              <button
                className="task-item__action task-item__action--delete"
                onClick={handleDelete}
                disabled={disabled}
                aria-label={`Delete task: ${task.text}`}
              >
                <span aria-hidden="true">🗑️</span>
              </button>
            </>
          )}
        </div>
      </div>
    </li>
  );
};

export default TaskItem;