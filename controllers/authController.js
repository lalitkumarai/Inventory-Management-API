'use strict';
/**
 * @file controllers/authController.js
 * Thin HTTP handlers for auth — delegates all logic to authService.
 */
const authService    = require('../services/authService');
const asyncHandler   = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const { HTTP }        = require('../constants');

/**
 * @route POST /api/auth/register
 * @access Public
 */
const register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.register(req.body);
  sendSuccess(res, HTTP.CREATED, 'Registration successful', { token, user });
});

/**
 * @route POST /api/auth/login
 * @access Public
 */
const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.login(req.body.email, req.body.password);
  sendSuccess(res, HTTP.OK, 'Login successful', { token, user });
});

/**
 * @route GET /api/auth/me
 * @access Private
 */
const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, HTTP.OK, 'User profile fetched', { user: req.user });
});

module.exports = { register, login, getMe };
