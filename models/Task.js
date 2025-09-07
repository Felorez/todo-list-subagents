const Joi = require('joi');
const { v4: uuidv4 } = require('uuid');

/**
 * Task data model
 */
class Task {
  constructor(data = {}) {
    this.id = data.id || uuidv4();
    this.title = data.title || '';
    this.completed = data.completed || false;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }

  /**
   * Update task properties and timestamp
   */
  update(data) {
    const allowedFields = ['title', 'completed'];
    
    allowedFields.forEach(field => {
      if (data.hasOwnProperty(field)) {
        this[field] = data[field];
      }
    });
    
    this.updatedAt = new Date().toISOString();
    return this;
  }

  /**
   * Convert task to JSON object
   */
  toJSON() {
    return {
      id: this.id,
      title: this.title,
      completed: this.completed,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }

  /**
   * Validate task data using Joi schema
   */
  static validate(data, isUpdate = false) {
    const baseSchema = {
      title: Joi.string().min(1).max(500).trim().required(),
      completed: Joi.boolean().default(false)
    };

    const createSchema = Joi.object(baseSchema);
    
    const updateSchema = Joi.object({
      title: Joi.string().min(1).max(500).trim().optional(),
      completed: Joi.boolean().optional()
    }).min(1); // At least one field must be provided for update

    return isUpdate ? updateSchema.validate(data) : createSchema.validate(data);
  }

  /**
   * Validate task ID
   */
  static validateId(id) {
    const schema = Joi.string().required();
    return schema.validate(id);
  }

  /**
   * Create task from validated data
   */
  static fromValidatedData(data) {
    return new Task(data);
  }
}

module.exports = Task;