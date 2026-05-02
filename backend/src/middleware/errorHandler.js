import { env } from '../config/env.js';

const handleCastError = (error) => ({
  statusCode: 400,
  message: `Invalid ${error.path}: ${error.value}`,
  code: 'INVALID_ID',
});

const handleDuplicateFields = (error) => {
  const field = Object.keys(error.keyValue || {})[0] || 'field';
  return {
    statusCode: 409,
    message: `A record with that ${field} already exists.`,
    code: 'DUPLICATE_FIELD',
  };
};

const handleValidationError = (error) => ({
  statusCode: 400,
  message: Object.values(error.errors)
    .map((validationError) => validationError.message)
    .join(' '),
  code: 'VALIDATION_ERROR',
});

const normalizeError = (error) => {
  if (error.name === 'CastError') return handleCastError(error);
  if (error.code === 11000) return handleDuplicateFields(error);
  if (error.name === 'ValidationError') return handleValidationError(error);

  return {
    statusCode: error.statusCode || 500,
    message: error.isOperational ? error.message : 'Something went wrong.',
    code: error.code || 'SERVER_ERROR',
  };
};

export const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  error.code = 'ROUTE_NOT_FOUND';
  error.isOperational = true;
  next(error);
};

export const errorHandler = (error, req, res, _next) => {
  const normalizedError = normalizeError(error);

  if (env.nodeEnv !== 'test') {
    console.error(error);
  }

  res.status(normalizedError.statusCode).json({
    status: 'error',
    message: normalizedError.message,
    code: normalizedError.code,
    ...(env.nodeEnv === 'development' && { stack: error.stack }),
  });
};
