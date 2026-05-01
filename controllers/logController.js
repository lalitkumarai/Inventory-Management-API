'use strict';
/**
 * @file controllers/logController.js
 * Inventory log handlers.
 */
const logRepo         = require('../repositories/logRepository');
const asyncHandler    = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const { HTTP, DEFAULT_LIMIT, MAX_LIMIT } = require('../constants');

/** GET /api/logs — Admin/Manager (paginated) */
const getAllLogs = asyncHandler(async (req, res) => {
  const page  = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(MAX_LIMIT, parseInt(req.query.limit, 10) || DEFAULT_LIMIT);
  const skip  = (page - 1) * limit;

  const [logs, total] = await Promise.all([
    logRepo.findAll({ skip, limit }),
    logRepo.countAll(),
  ]);

  sendSuccess(res, HTTP.OK, 'Inventory logs fetched', {
    total, page, limit, totalPages: Math.ceil(total / limit), logs,
  });
});

/** GET /api/logs/product/:productId — Admin/Manager */
const getProductLogs = asyncHandler(async (req, res) => {
  const logs = await logRepo.findByProduct(req.params.productId);
  sendSuccess(res, HTTP.OK, 'Product logs fetched', { count: logs.length, logs });
});

module.exports = { getAllLogs, getProductLogs };
