/**
 * Global error handler middleware
 */
const errorHandler = (err, req, res, next) => {
  // Log error details for debugging
  console.error('Error occurred:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  // Default error response
  let status = 500;
  let message = 'Internal Server Error';
  
  // Handle specific error types
  if (err.message.includes('Validation error')) {
    status = 400;
    message = err.message;
  } else if (err.message.includes('not found') || err.message.includes('Not found')) {
    status = 404;
    message = err.message;
  } else if (err.message.includes('Invalid task ID')) {
    status = 400;
    message = err.message;
  } else if (err.message.includes('Failed to save')) {
    status = 500;
    message = 'Unable to save data. Please try again.';
  }

  // Handle JSON parsing errors
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    status = 400;
    message = 'Invalid JSON format in request body';
  }

  // Send error response
  res.status(status).json({
    error: true,
    message: message,
    timestamp: new Date().toISOString(),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;