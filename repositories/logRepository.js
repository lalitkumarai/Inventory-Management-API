'use strict';
/**
 * @file repositories/logRepository.js
 * Data-access for the InventoryLog collection.
 */
const InventoryLog = require('../models/InventoryLog');

/** Create a single log entry */
const create = (data)       => InventoryLog.create(data);

/** Get all logs for a specific product, newest first */
const findByProduct = (productId) =>
  InventoryLog.find({ product: productId })
    .populate('changedBy', 'name email role')
    .sort({ createdAt: -1 })
    .lean();

/** Get all logs (paginated) */
const findAll = ({ skip, limit }) =>
  InventoryLog.find()
    .populate('product', 'productName sku')
    .populate('changedBy', 'name email role')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

const countAll = () => InventoryLog.countDocuments();

module.exports = { create, findByProduct, findAll, countAll };
