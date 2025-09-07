/**
 * Custom hook for managing tasks state and operations
 */

import { useState, useEffect, useCallback } from 'react';
import { storage } from '../utils/storage';
import { createTask, updateTask, validateTaskText } from '../utils/taskHelpers';

export const useTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load tasks from localStorage on mount
  useEffect(() => {
    try {
      const savedTasks = storage.getTasks();
      setTasks(savedTasks);
      setError(null);
    } catch (err) {
      setError('Failed to load tasks');
      console.error('Error loading tasks:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Save tasks to localStorage whenever tasks change
  useEffect(() => {
    if (!loading) {
      const success = storage.saveTasks(tasks);
      if (!success) {
        setError('Failed to save tasks');
      }
    }
  }, [tasks, loading]);

  /**
   * Add a new task
   * @param {string} text - Task text
   * @returns {Object} Result with success status and message
   */
  const addTask = useCallback((text) => {
    const validation = validateTaskText(text);
    if (!validation.isValid) {
      return { success: false, message: validation.message };
    }

    try {
      const newTask = createTask(text);
      setTasks(prevTasks => [...prevTasks, newTask]);
      setError(null);
      return { success: true, message: 'Task added successfully' };
    } catch (err) {
      setError('Failed to add task');
      return { success: false, message: 'Failed to add task' };
    }
  }, []);

  /**
   * Toggle task completion status
   * @param {string} id - Task ID
   */
  const toggleTask = useCallback((id) => {
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === id ? updateTask(task, { completed: !task.completed }) : task
      )
    );
  }, []);

  /**
   * Update task text
   * @param {string} id - Task ID
   * @param {string} text - New task text
   * @returns {Object} Result with success status and message
   */
  const updateTaskText = useCallback((id, text) => {
    const validation = validateTaskText(text);
    if (!validation.isValid) {
      return { success: false, message: validation.message };
    }

    try {
      setTasks(prevTasks =>
        prevTasks.map(task =>
          task.id === id ? updateTask(task, { text: text.trim() }) : task
        )
      );
      setError(null);
      return { success: true, message: 'Task updated successfully' };
    } catch (err) {
      setError('Failed to update task');
      return { success: false, message: 'Failed to update task' };
    }
  }, []);

  /**
   * Delete a task
   * @param {string} id - Task ID
   */
  const deleteTask = useCallback((id) => {
    setTasks(prevTasks => prevTasks.filter(task => task.id !== id));
  }, []);

  /**
   * Clear all completed tasks
   */
  const clearCompleted = useCallback(() => {
    setTasks(prevTasks => prevTasks.filter(task => !task.completed));
  }, []);

  /**
   * Clear all tasks
   */
  const clearAll = useCallback(() => {
    setTasks([]);
  }, []);

  return {
    tasks,
    loading,
    error,
    addTask,
    toggleTask,
    updateTaskText,
    deleteTask,
    clearCompleted,
    clearAll
  };
};