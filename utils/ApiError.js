'use strict';
/**
 * @file utils/ApiError.js
 * Custom error class with HTTP status code and isOperational flag.
 */
class ApiError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode    = statusCode;
    this.isOperational = true;       // Distinguishes expected errors from bugs
    this.name          = 'ApiError';
    if (Error.captureStackTrace) Error.captureStackTrace(this, this.constructor);
  }
}
module.exports = ApiError;
