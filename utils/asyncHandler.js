'use strict';
/**
 * @file utils/asyncHandler.js
 * Wraps async route handlers — forwards rejections to Express error middleware.
 * Eliminates try-catch boilerplate in every controller.
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
