'use strict';
/**
 * @file models/InventoryLog.js
 * Immutable audit log — records every quantity change with before/after values.
 */
const mongoose   = require('mongoose');
const { LOG_ACTIONS } = require('../constants');

const inventoryLogSchema = new mongoose.Schema(
  {
    product:     { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, required: true },   // Denormalised for readability after deletion
    sku:         { type: String, required: true },
    action:      { type: String, enum: Object.values(LOG_ACTIONS), required: true },
    oldQuantity: { type: Number, default: null },
    newQuantity: { type: Number, required: true },
    changedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    note:        { type: String, default: '' },      // Optional human-readable description
  },
  { timestamps: true, versionKey: false }
);

// Index for fast per-product log retrieval
inventoryLogSchema.index({ product: 1, createdAt: -1 });
inventoryLogSchema.index({ changedBy: 1 });

module.exports = mongoose.model('InventoryLog', inventoryLogSchema);
