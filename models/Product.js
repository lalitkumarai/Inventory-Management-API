'use strict';
/**
 * @file models/Product.js
 * Production product schema with SKU, category, reorderLevel, and soft delete.
 */
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    productName: {
      type: String, required: [true, 'Product name is required'],
      trim: true, maxlength: [200, 'Name cannot exceed 200 characters'],
    },
    sku: {
      type: String, required: [true, 'SKU is required'],
      unique: true, uppercase: true, trim: true,
      match: [/^[A-Z0-9-]+$/, 'SKU may only contain letters, digits, and hyphens'],
    },
    quantity: {
      type: Number, required: [true, 'Quantity is required'],
      min: [0, 'Quantity cannot be negative'], default: 0,
    },
    price: {
      type: Number, required: [true, 'Price is required'],
      min: [0.01, 'Price must be greater than 0'],
    },
    supplier:     { type: String, trim: true, default: '' },
    category:     { type: String, trim: true, default: 'Uncategorized' },
    reorderLevel: { type: Number, default: 5, min: [0, 'Reorder level cannot be negative'] },
    instock:      { type: Boolean, default: true },

    // Soft delete fields
    isDeleted:  { type: Boolean, default: false },
    deletedAt:  { type: Date, default: null },
    deletedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true, versionKey: false }
);

// Auto-set instock based on quantity
productSchema.pre('save', function (next) {
  this.instock = this.quantity > 0;
  next();
});

productSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate();
  if (update.quantity !== undefined) update.instock = update.quantity > 0;
  next();
});

// Global query filter — exclude soft-deleted products by default
productSchema.pre(/^find/, function (next) {
  // Only filter if the query hasn't explicitly set isDeleted
  if (this.getQuery().isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
  next();
});

// Text + performance indexes
productSchema.index({ productName: 'text', category: 'text' }); // sku excluded — already unique-indexed by schema field
productSchema.index({ category: 1 });
productSchema.index({ isDeleted: 1, createdAt: -1 });

module.exports = mongoose.model('Product', productSchema);
