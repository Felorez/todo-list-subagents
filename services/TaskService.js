const fs = require('fs').promises;
const path = require('path');
const Task = require('../models/Task');

/**
 * Task Service - Handles data persistence and business logic
 */
class TaskService {
  constructor() {
    this.dataFile = path.join(__dirname, '../data/tasks.json');
    this.ensureDataFile();
  }

  /**
   * Ensure data file exists
   */
  async ensureDataFile() {
    try {
      await fs.access(this.dataFile);
    } catch (error) {
      // File doesn't exist, create it with empty array
      await fs.writeFile(this.dataFile, JSON.stringify([], null, 2));
    }
  }

  /**
   * Read tasks from JSON file
   */
  async readTasks() {
    try {
      const data = await fs.readFile(this.dataFile, 'utf8');
      const tasksData = JSON.parse(data);
      return tasksData.map(taskData => new Task(taskData));
    } catch (error) {
      console.error('Error reading tasks:', error);
      return [];
    }
  }

  /**
   * Write tasks to JSON file
   */
  async writeTasks(tasks) {
    try {
      const tasksData = tasks.map(task => task.toJSON());
      await fs.writeFile(this.dataFile, JSON.stringify(tasksData, null, 2));
      return true;
    } catch (error) {
      console.error('Error writing tasks:', error);
      throw new Error('Failed to save tasks');
    }
  }

  /**
   * Get all tasks
   */
  async getAllTasks() {
    return await this.readTasks();
  }

  /**
   * Get task by ID
   */
  async getTaskById(id) {
    const tasks = await this.readTasks();
    return tasks.find(task => task.id === id) || null;
  }

  /**
   * Create a new task
   */
  async createTask(taskData) {
    // Validate task data
    const { error, value } = Task.validate(taskData);
    if (error) {
      throw new Error(`Validation error: ${error.details[0].message}`);
    }

    // Create new task
    const newTask = Task.fromValidatedData(value);
    
    // Read existing tasks and add new one
    const tasks = await this.readTasks();
    tasks.push(newTask);
    
    // Save to file
    await this.writeTasks(tasks);
    
    return newTask;
  }

  /**
   * Update an existing task
   */
  async updateTask(id, updateData) {
    // Validate ID
    const { error: idError } = Task.validateId(id);
    if (idError) {
      throw new Error('Invalid task ID');
    }

    // Validate update data
    const { error, value } = Task.validate(updateData, true);
    if (error) {
      throw new Error(`Validation error: ${error.details[0].message}`);
    }

    // Read tasks
    const tasks = await this.readTasks();
    const taskIndex = tasks.findIndex(task => task.id === id);
    
    if (taskIndex === -1) {
      return null; // Task not found
    }

    // Update task
    const updatedTask = tasks[taskIndex].update(value);
    
    // Save to file
    await this.writeTasks(tasks);
    
    return updatedTask;
  }

  /**
   * Delete a task
   */
  async deleteTask(id) {
    // Validate ID
    const { error: idError } = Task.validateId(id);
    if (idError) {
      throw new Error('Invalid task ID');
    }

    // Read tasks
    const tasks = await this.readTasks();
    const taskIndex = tasks.findIndex(task => task.id === id);
    
    if (taskIndex === -1) {
      return null; // Task not found
    }

    // Remove task
    const deletedTask = tasks.splice(taskIndex, 1)[0];
    
    // Save to file
    await this.writeTasks(tasks);
    
    return deletedTask;
  }

  /**
   * Get task statistics
   */
  async getTaskStats() {
    const tasks = await this.readTasks();
    return {
      total: tasks.length,
      completed: tasks.filter(task => task.completed).length,
      pending: tasks.filter(task => !task.completed).length
    };
  }
}

module.exports = new TaskService();