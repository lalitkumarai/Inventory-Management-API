'use strict';
/**
 * @file repositories/productRepository.js
 * Data-access for the Product collection.
 */
const Product = require('../models/Product');

const create = (data)               => Product.create(data);
const insertMany = (docs)           => Product.insertMany(docs, { ordered: false });

const findAll = ({ filter, sortOption, skip, limit }) =>
  Product.find(filter).sort(sortOption).skip(skip).limit(limit).lean();

const countDocuments = (filter)     => Product.countDocuments(filter);
const findById       = (id)         => Product.findById(id).lean();
const findBySku      = (sku)        => Product.findOne({ sku: sku.toUpperCase() }).lean();

const findLowStock   = ()           =>
  Product.find({ $expr: { $lt: ['$quantity', '$reorderLevel'] } })
    .sort({ quantity: 1 }).lean();

const findByName     = (name)       =>
  Product.find({ productName: { $regex: name, $options: 'i' } })
    .sort({ productName: 1 }).lean();

const updateById = (id, data)       =>
  Product.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();

/** Soft delete — sets isDeleted=true and records who deleted it */
const softDeleteById = (id, userId) =>
  Product.findByIdAndUpdate(
    id,
    { isDeleted: true, deletedAt: new Date(), deletedBy: userId },
    { new: true }
  ).lean();

/** Stats aggregation — total products, low-stock count, total inventory value */
const getStats = () =>
  Product.aggregate([
    { $match: { isDeleted: false } },
    {
      $group: {
        _id: null,
        totalProducts:        { $sum: 1 },
        totalInventoryValue:  { $sum: { $multiply: ['$price', '$quantity'] } },
        lowStockCount: {
          $sum: {
            $cond: [{ $lt: ['$quantity', '$reorderLevel'] }, 1, 0],
          },
        },
      },
    },
    { $project: { _id: 0, totalProducts: 1, totalInventoryValue: 1, lowStockCount: 1 } },
  ]);

/** Category breakdown */
const getCategoryStats = () =>
  Product.aggregate([
    { $match: { isDeleted: false } },
    { $group: { _id: '$category', count: { $sum: 1 }, value: { $sum: { $multiply: ['$price', '$quantity'] } } } },
    { $sort: { value: -1 } },
  ]);

module.exports = {
  create, insertMany, findAll, countDocuments, findById, findBySku,
  findLowStock, findByName, updateById, softDeleteById, getStats, getCategoryStats,
};
