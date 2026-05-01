'use strict';
/**
 * @file services/statsService.js
 * Dashboard statistics — aggregates product and log data.
 */
const productRepo = require('../repositories/productRepository');
const logRepo     = require('../repositories/logRepository');

const getDashboardStats = async () => {
  const [statsArr, categoryBreakdown, recentLogs] = await Promise.all([
    productRepo.getStats(),
    productRepo.getCategoryStats(),
    logRepo.findAll({ skip: 0, limit: 10 }),
  ]);

  const stats = statsArr[0] || { totalProducts: 0, totalInventoryValue: 0, lowStockCount: 0 };

  return {
    ...stats,
    totalInventoryValue: parseFloat(stats.totalInventoryValue.toFixed(2)),
    categoryBreakdown,
    recentActivity: recentLogs,
  };
};

module.exports = { getDashboardStats };
