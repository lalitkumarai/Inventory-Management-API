'use strict';
/**
 * @file middleware/errorHandler.js
 * Centralised Express error handler. Must be the LAST middleware in app.js.
 */
const config       = require('../config');
const { sendError } = require('../utils/response');
const { HTTP }     = require('../constants');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || HTTP.INTERNAL;
  let message    = err.message    || 'An unexpected error occurred';

  // Mongoose: invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = HTTP.BAD_REQUEST;
    message    = `Invalid value "${err.value}" for field "${err.path}"`;
  }

  // Mongoose: schema validation
  if (err.name === 'ValidationError') {
    statusCode = HTTP.BAD_REQUEST;
    message    = Object.values(err.errors).map(e => e.message).join('; ');
  }

  // MongoDB: duplicate key
  if (err.code === 11000) {
    statusCode = HTTP.CONFLICT;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `Duplicate value for "${field}". It must be unique.`;
  }

  // JWT errors (caught here if not caught in middleware)
  if (err.name === 'JsonWebTokenError')  { statusCode = HTTP.UNAUTHORIZED; message = 'Invalid token'; }
  if (err.name === 'TokenExpiredError')  { statusCode = HTTP.UNAUTHORIZED; message = 'Token has expired'; }

  // Log non-operational errors (programming bugs) fully
  if (!err.isOperational) console.error('💥 Unexpected Error:', err);

  const extra = config.isDev ? { stack: err.stack } : {};
  sendError(res, statusCode, message, extra);
};

module.exports = errorHandler;
