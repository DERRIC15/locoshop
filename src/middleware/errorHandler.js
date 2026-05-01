const { ApiError } = require('../utils/apiError');
const logger = require('../utils/logger');

function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

function errorHandler(err, _req, res, _next) {
  logger.error(err);

  if (err.name === 'ZodError') {
    return res.status(400).json({
      message: 'Validation failed',
      details: err.errors
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource id' });
  }

  if (err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate value', details: err.keyValue });
  }

  const statusCode = err instanceof ApiError ? err.statusCode : 500;
  return res.status(statusCode).json({
    message: err.message || 'Internal server error',
    details: err.details
  });
}

module.exports = { notFoundHandler, errorHandler };
