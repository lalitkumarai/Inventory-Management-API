'use strict';
/**
 * @file utils/response.js
 * Standard JSON response helpers — single source of truth for the envelope shape.
 */

const sendSuccess = (res, statusCode, message, data = {}) =>
  res.status(statusCode).json({ success: true, message, ...data });

const sendError = (res, statusCode, message, extra = {}) =>
  res.status(statusCode).json({ success: false, statusCode, message, ...extra });

module.exports = { sendSuccess, sendError };
