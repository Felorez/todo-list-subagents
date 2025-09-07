const Joi = require('joi');

/**
 * Request validation middleware
 */
const validateRequest = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property]);
    
    if (error) {
      return res.status(400).json({
        error: true,
        message: `Validation error: ${error.details[0].message}`,
        timestamp: new Date().toISOString()
      });
    }
    
    // Replace the original data with validated data
    req[property] = value;
    next();
  };
};

/**
 * ID parameter validation middleware
 */
const validateTaskId = (req, res, next) => {
  const schema = Joi.string().required();
  const { error } = schema.validate(req.params.id);
  
  if (error) {
    return res.status(400).json({
      error: true,
      message: 'Invalid task ID format',
      timestamp: new Date().toISOString()
    });
  }
  
  next();
};

/**
 * Request sanitization middleware
 */
const sanitizeInput = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    // Recursively sanitize string values
    const sanitize = (obj) => {
      for (const key in obj) {
        if (typeof obj[key] === 'string') {
          // Basic HTML tag removal and XSS prevention
          obj[key] = obj[key]
            .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
            .replace(/<[^>]*>?/gm, '')
            .trim();
        } else if (typeof obj[key] === 'object' && obj[key] !== null) {
          sanitize(obj[key]);
        }
      }
    };
    
    sanitize(req.body);
  }
  
  next();
};

/**
 * Rate limiting middleware (simple implementation)
 */
const rateLimiter = (() => {
  const requests = new Map();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxRequests = 100; // Max requests per window
  
  return (req, res, next) => {
    const clientId = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    
    // Clean old entries
    requests.forEach((timestamp, ip) => {
      if (now - timestamp > windowMs) {
        requests.delete(ip);
      }
    });
    
    // Check client request count
    const clientRequests = Array.from(requests.entries())
      .filter(([ip, timestamp]) => ip === clientId && now - timestamp <= windowMs)
      .length;
    
    if (clientRequests >= maxRequests) {
      return res.status(429).json({
        error: true,
        message: 'Too many requests. Please try again later.',
        timestamp: new Date().toISOString()
      });
    }
    
    requests.set(clientId, now);
    next();
  };
})();

module.exports = {
  validateRequest,
  validateTaskId,
  sanitizeInput,
  rateLimiter
};