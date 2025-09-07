/**
 * Main App component - Mini ToDo Application
 * Features: Complete task management, filtering, persistence, accessibility
 * Extra: Filter state, Derived state, Error handling
 */

import React, { useState, useMemo } from 'react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import FilterButtons from './components/FilterButtons';
import TaskStats from './components/TaskStats';
import { useTasks } from './hooks/useTasks';
import { useLocalStorage } from './hooks/useLocalStorage';
import { filterTasks, getTaskCounts, FILTER_TYPES } from './utils/taskHelpers';
import './App.css';

function App() {
  const {
    tasks,
    loading,
    error: tasksError,
    addTask,
    toggleTask,
    updateTaskText,
    deleteTask,
    clearCompleted,
    clearAll
  } = useTasks();

  // Filter state persisted in localStorage
  const [currentFilter, setCurrentFilter] = useLocalStorage('todo-filter', FILTER_TYPES.ALL);

  // Derived state
  const filteredTasks = useMemo(() => filterTasks(tasks, currentFilter), [tasks, currentFilter]);
  const taskCounts = useMemo(() => getTaskCounts(tasks), [tasks]);

  // Error handling
  const [appError, setAppError] = useState(null);
  const error = tasksError || appError;

  const handleAddTask = (text) => {
    try {
      const result = addTask(text);
      if (!result.success) {
        setAppError(result.message);
        setTimeout(() => setAppError(null), 5000);
      }
      return result;
    } catch (err) {
      setAppError('Failed to add task');
      setTimeout(() => setAppError(null), 5000);
      return { success: false, message: 'Failed to add task' };
    }
  };

  const handleUpdateTask = (id, text) => {
    try {
      const result = updateTaskText(id, text);
      if (!result.success) {
        setAppError(result.message);
        setTimeout(() => setAppError(null), 5000);
      }
      return result;
    } catch (err) {
      setAppError('Failed to update task');
      setTimeout(() => setAppError(null), 5000);
      return { success: false, message: 'Failed to update task' };
    }
  };

  const getEmptyMessage = () => {
    if (currentFilter === FILTER_TYPES.ACTIVE) {
      return tasks.length > 0 ? "All tasks completed! 🎉" : "No tasks yet. Add one above!";
    }
    if (currentFilter === FILTER_TYPES.COMPLETED) {
      return "No completed tasks yet.";
    }
    return "No tasks yet. Add one above!";
  };

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">
          <span className="app__icon" aria-hidden="true">✓</span>
          Mini ToDo
        </h1>
        <p className="app__subtitle">
          Simple task management for your daily productivity
        </p>
      </header>

      <main className="app__main">
        {/* Global error display */}
        {error && (
          <div className="app__error" role="alert" aria-live="assertive">
            <span className="app__error-icon" aria-hidden="true">⚠️</span>
            {error}
          </div>
        )}

        {/* Task input form */}
        <section className="app__section" aria-labelledby="add-task-heading">
          <h2 id="add-task-heading" className="sr-only">Add New Task</h2>
          <TaskForm 
            onAddTask={handleAddTask}
            disabled={loading}
          />
        </section>

        {/* Task statistics */}
        {taskCounts.total > 0 && (
          <section className="app__section" aria-labelledby="task-stats-heading">
            <h2 id="task-stats-heading" className="sr-only">Task Statistics</h2>
            <TaskStats
              taskCounts={taskCounts}
              onClearCompleted={clearCompleted}
              onClearAll={clearAll}
              disabled={loading}
            />
          </section>
        )}

        {/* Filter buttons */}
        <section className="app__section" aria-labelledby="filter-heading">
          <h2 id="filter-heading" className="sr-only">Filter Tasks</h2>
          <FilterButtons
            currentFilter={currentFilter}
            onFilterChange={setCurrentFilter}
            taskCounts={taskCounts}
            disabled={loading}
          />
        </section>

        {/* Task list */}
        <section className="app__section app__section--main" aria-labelledby="task-list-heading">
          <h2 id="task-list-heading" className="sr-only">
            {currentFilter === FILTER_TYPES.ALL && 'All Tasks'}
            {currentFilter === FILTER_TYPES.ACTIVE && 'Active Tasks'}
            {currentFilter === FILTER_TYPES.COMPLETED && 'Completed Tasks'}
          </h2>
          
          <div id="task-list">
            <TaskList
              tasks={filteredTasks}
              onToggle={toggleTask}
              onUpdate={handleUpdateTask}
              onDelete={deleteTask}
              loading={loading}
              error={error}
              emptyMessage={getEmptyMessage()}
            />
          </div>
        </section>
      </main>

      <footer className="app__footer">
        <p className="app__footer-text">
          Made with React • Data stored locally
        </p>
        <div className="app__footer-shortcuts">
          <kbd>Enter</kbd> Add task • <kbd>Esc</kbd> Clear input • <kbd>Click</kbd> Edit task
        </div>
      </footer>
    </div>
  );
}

export default App;