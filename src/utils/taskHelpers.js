/**
 * Task utility functions for filtering and manipulation
 */

export const FILTER_TYPES = {
  ALL: 'all',
  ACTIVE: 'active',
  COMPLETED: 'completed'
};

/**
 * Filter tasks based on the current filter type
 * @param {Array} tasks - Array of task objects
 * @param {string} filter - Current filter type
 * @returns {Array} Filtered tasks
 */
export const filterTasks = (tasks, filter) => {
  switch (filter) {
    case FILTER_TYPES.ACTIVE:
      return tasks.filter(task => !task.completed);
    case FILTER_TYPES.COMPLETED:
      return tasks.filter(task => task.completed);
    default:
      return tasks;
  }
};

/**
 * Get task counts for different filter types
 * @param {Array} tasks - Array of task objects
 * @returns {Object} Counts object with total, active, and completed counts
 */
export const getTaskCounts = (tasks) => {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const active = total - completed;
  
  return { total, active, completed };
};

/**
 * Validate task text input
 * @param {string} text - Task text to validate
 * @returns {Object} Validation result with isValid and message
 */
export const validateTaskText = (text) => {
  const trimmedText = text.trim();
  
  if (!trimmedText) {
    return { isValid: false, message: 'Task cannot be empty' };
  }
  
  if (trimmedText.length > 500) {
    return { isValid: false, message: 'Task cannot exceed 500 characters' };
  }
  
  return { isValid: true, message: '' };
};

/**
 * Create a new task object
 * @param {string} text - Task text
 * @returns {Object} New task object
 */
export const createTask = (text) => {
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
    text: text.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
};

/**
 * Update an existing task
 * @param {Object} task - Task to update
 * @param {Object} updates - Updates to apply
 * @returns {Object} Updated task object
 */
export const updateTask = (task, updates) => {
  return {
    ...task,
    ...updates,
    updatedAt: new Date().toISOString()
  };
};