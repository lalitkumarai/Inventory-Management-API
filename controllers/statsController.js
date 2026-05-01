'use strict';
/**
 * @file controllers/statsController.js
 * Dashboard stats handler.
 */
const statsService    = require('../services/statsService');
const asyncHandler    = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const { HTTP }        = require('../constants');

/** GET /api/stats — Admin/Manager */
const getDashboardStats = asyncHandler(async (req, res) => {
  const stats = await statsService.getDashboardStats();
  sendSuccess(res, HTTP.OK, 'Dashboard stats fetched', { stats });
});

module.exports = { getDashboardStats };
