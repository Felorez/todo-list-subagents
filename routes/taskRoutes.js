const express = require('express');
const router = express.Router();
const Joi = require('joi');
const TaskService = require('../services/TaskService');
const { validateRequest, validateTaskId, sanitizeInput, rateLimiter } = require('../middleware/validation');

// Apply rate limiting to all routes
router.use(rateLimiter);

// Apply input sanitization to all routes
router.use(sanitizeInput);

// Validation schemas
const createTaskSchema = Joi.object({
  title: Joi.string().min(1).max(500).trim().required(),
  completed: Joi.boolean().default(false)
});

const updateTaskSchema = Joi.object({
  title: Joi.string().min(1).max(500).trim().optional(),
  completed: Joi.boolean().optional()
}).min(1);

/**
 * GET /api/tasks
 * Retrieve all tasks
 */
router.get('/', async (req, res, next) => {
  try {
    const tasks = await TaskService.getAllTasks();
    const stats = await TaskService.getTaskStats();
    
    res.status(200).json({
      success: true,
      data: {
        tasks: tasks.map(task => task.toJSON()),
        stats: stats
      },
      message: 'Tasks retrieved successfully',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/tasks/:id
 * Retrieve a specific task by ID
 */
router.get('/:id', validateTaskId, async (req, res, next) => {
  try {
    const { id } = req.params;
    const task = await TaskService.getTaskById(id);
    
    if (!task) {
      return res.status(404).json({
        error: true,
        message: 'Task not found',
        timestamp: new Date().toISOString()
      });
    }
    
    res.status(200).json({
      success: true,
      data: task.toJSON(),
      message: 'Task retrieved successfully',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/tasks
 * Create a new task
 */
router.post('/', validateRequest(createTaskSchema), async (req, res, next) => {
  try {
    const taskData = req.body;
    const newTask = await TaskService.createTask(taskData);
    
    res.status(201).json({
      success: true,
      data: newTask.toJSON(),
      message: 'Task created successfully',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/tasks/:id
 * Update an existing task
 */
router.put('/:id', validateTaskId, validateRequest(updateTaskSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const updatedTask = await TaskService.updateTask(id, updateData);
    
    if (!updatedTask) {
      return res.status(404).json({
        error: true,
        message: 'Task not found',
        timestamp: new Date().toISOString()
      });
    }
    
    res.status(200).json({
      success: true,
      data: updatedTask.toJSON(),
      message: 'Task updated successfully',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/tasks/:id
 * Delete a task
 */
router.delete('/:id', validateTaskId, async (req, res, next) => {
  try {
    const { id } = req.params;
    const deletedTask = await TaskService.deleteTask(id);
    
    if (!deletedTask) {
      return res.status(404).json({
        error: true,
        message: 'Task not found',
        timestamp: new Date().toISOString()
      });
    }
    
    res.status(200).json({
      success: true,
      data: deletedTask.toJSON(),
      message: 'Task deleted successfully',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/tasks/stats
 * Get task statistics
 */
router.get('/stats', async (req, res, next) => {
  try {
    const stats = await TaskService.getTaskStats();
    
    res.status(200).json({
      success: true,
      data: stats,
      message: 'Task statistics retrieved successfully',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;