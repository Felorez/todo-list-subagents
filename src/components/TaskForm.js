/**
 * TaskForm component for adding new tasks
 * Features: Input validation, keyboard accessibility, error handling
 */

import React, { useState } from 'react';
import './TaskForm.css';

const TaskForm = ({ onAddTask, disabled = false }) => {
  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isSubmitting || disabled) return;
    
    setIsSubmitting(true);
    setError('');

    const result = onAddTask(inputValue);
    
    if (result.success) {
      setInputValue('');
    } else {
      setError(result.message);
    }
    
    setIsSubmitting(false);
  };

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleKeyDown = (e) => {
    // Submit on Enter, clear on Escape
    if (e.key === 'Escape') {
      setInputValue('');
      setError('');
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <div className="task-form__input-group">
        <input
          type="text"
          className={`task-form__input ${error ? 'task-form__input--error' : ''}`}
          placeholder="What needs to be done?"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          disabled={disabled || isSubmitting}
          maxLength={500}
          aria-label="New task description"
          aria-describedby={error ? 'task-form-error' : undefined}
          aria-invalid={error ? 'true' : 'false'}
          autoComplete="off"
        />
        
        <button
          type="submit"
          className="task-form__submit"
          disabled={!inputValue.trim() || disabled || isSubmitting}
          aria-label="Add new task"
        >
          {isSubmitting ? (
            <span className="task-form__spinner" aria-hidden="true"></span>
          ) : (
            <span aria-hidden="true">+</span>
          )}
          <span className="sr-only">
            {isSubmitting ? 'Adding task...' : 'Add task'}
          </span>
        </button>
      </div>
      
      {error && (
        <div 
          id="task-form-error" 
          className="task-form__error"
          role="alert"
          aria-live="polite"
        >
          {error}
        </div>
      )}
      
      <div className="task-form__hint">
        Press Enter to add task, Escape to clear
      </div>
    </form>
  );
};

export default TaskForm;