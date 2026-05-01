'use strict';
/**
 * @file middleware/rateLimiter.js
 * Configurable rate limiters for general API and auth endpoints.
 */
const rateLimit = require('express-rate-limit');
const config    = require('../config');

/** General API rate limiter */
const apiLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max:      config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders:   false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

/** Stricter limiter for auth routes (login/register) */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max:      20,
  standardHeaders: true,
  legacyHeaders:   false,
  message: { success: false, message: 'Too many auth attempts, please try again in 15 minutes.' },
});

module.exports = { apiLimiter, authLimiter };
