'use strict';
/**
 * @file validations/productValidation.js
 * express-validator rules for product endpoints.
 */
const { body, query } = require('express-validator');

const createProductRules = [
  body('productName').trim().notEmpty().withMessage('productName is required'),
  body('sku').trim().notEmpty().withMessage('SKU is required')
    .matches(/^[A-Za-z0-9-]+$/).withMessage('SKU may only contain letters, digits, and hyphens'),
  body('quantity').isFloat({ min: 0 }).withMessage('quantity must be >= 0'),
  body('price').isFloat({ min: 0.01 }).withMessage('price must be > 0'),
  body('reorderLevel').optional().isFloat({ min: 0 }).withMessage('reorderLevel must be >= 0'),
  body('category').optional().trim(),
  body('supplier').optional().trim(),
];

const updateProductRules = [
  body('quantity').optional().isFloat({ min: 0 }).withMessage('quantity must be >= 0'),
  body('price').optional().isFloat({ min: 0.01 }).withMessage('price must be > 0'),
  body('reorderLevel').optional().isFloat({ min: 0 }).withMessage('reorderLevel must be >= 0'),
  body('category').optional().trim(),
  body('supplier').optional().trim(),
];

const bulkCreateRules = [
  body().isArray({ min: 1 }).withMessage('Body must be a non-empty array'),
  body('*.productName').trim().notEmpty().withMessage('Each item must have productName'),
  body('*.sku').trim().notEmpty().withMessage('Each item must have sku'),
  body('*.quantity').isFloat({ min: 0 }).withMessage('Each item quantity must be >= 0'),
  body('*.price').isFloat({ min: 0.01 }).withMessage('Each item price must be > 0'),
];

const searchQueryRules = [
  query('name').trim().notEmpty().withMessage('Query param "name" is required'),
];

module.exports = { createProductRules, updateProductRules, bulkCreateRules, searchQueryRules };
