'use strict';
/**
 * @file middleware/auth.js
 * JWT authentication and role-based authorization middleware.
 */
const { verifyToken } = require('../utils/jwt');
const ApiError        = require('../utils/ApiError');
const asyncHandler    = require('../utils/asyncHandler');
const User            = require('../models/User');
const { HTTP }        = require('../constants');

/**
 * protect — verifies Bearer JWT and attaches req.user.
 * Usage: router.get('/route', protect, handler)
 */
const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError('Authentication required. Provide a Bearer token.', HTTP.UNAUTHORIZED);
  }

  const token = authHeader.split(' ')[1];

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    const msg = err.name === 'TokenExpiredError' ? 'Token has expired' : 'Invalid token';
    throw new ApiError(msg, HTTP.UNAUTHORIZED);
  }

  // Confirm the user still exists and is active
  const user = await User.findById(decoded.id).select('-password');
  if (!user || !user.isActive) {
    throw new ApiError('User no longer exists or has been deactivated', HTTP.UNAUTHORIZED);
  }

  req.user = user;
  next();
});

/**
 * authorize — restricts access to specified roles.
 * Must be used AFTER protect.
 * Usage: router.delete('/route', protect, authorize('admin'), handler)
 *
 * @param {...string} roles - Allowed role strings.
 */
const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new ApiError(
      `Access denied. Required role(s): [${roles.join(', ')}]. Your role: "${req.user.role}"`,
      HTTP.FORBIDDEN
    );
  }
  next();
};

module.exports = { protect, authorize };
