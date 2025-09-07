/**
 * Local Storage utility functions for todo persistence
 * Provides fallback for when localStorage is not available
 */

const STORAGE_KEY = 'mini-todo-tasks';

export const storage = {
  /**
   * Get tasks from localStorage
   * @returns {Array} Array of task objects
   */
  getTasks: () => {
    try {
      const tasks = localStorage.getItem(STORAGE_KEY);
      return tasks ? JSON.parse(tasks) : [];
    } catch (error) {
      console.warn('Failed to load tasks from localStorage:', error);
      return [];
    }
  },

  /**
   * Save tasks to localStorage
   * @param {Array} tasks - Array of task objects
   * @returns {boolean} Success status
   */
  saveTasks: (tasks) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      return true;
    } catch (error) {
      console.warn('Failed to save tasks to localStorage:', error);
      return false;
    }
  },

  /**
   * Clear all tasks from localStorage
   * @returns {boolean} Success status
   */
  clearTasks: () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch (error) {
      console.warn('Failed to clear tasks from localStorage:', error);
      return false;
    }
  },

  /**
   * Check if localStorage is available
   * @returns {boolean} Availability status
   */
  isAvailable: () => {
    try {
      const test = '__localStorage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }
};