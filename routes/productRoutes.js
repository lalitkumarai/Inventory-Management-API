'use strict';
/**
 * @file routes/productRoutes.js
 * Product routes with role-based guards.
 *
 * Role permissions:
 *  POST   /            → admin, manager
 *  GET    /            → all authenticated
 *  GET    /low-stock   → all authenticated
 *  GET    /search      → all authenticated
 *  POST   /bulk        → admin, manager
 *  GET    /:id         → all authenticated
 *  PUT    /:id         → admin, manager
 *  DELETE /:id         → admin only (soft delete)
 */
const express = require('express');
const router  = express.Router();

const {
  createProduct, getAllProducts, getLowStockProducts, searchProducts,
  getProductById, updateProduct, bulkCreateProducts, deleteProduct,
} = require('../controllers/productController');

const { protect, authorize } = require('../middleware/auth');
const validate               = require('../middleware/validate');
const { ROLES }              = require('../constants');
const {
  createProductRules, updateProductRules, bulkCreateRules, searchQueryRules,
} = require('../validations/productValidation');

// All product routes require authentication
router.use(protect);

// ── Specific paths (must precede /:id) ───────────────────────────────────────
router.get('/low-stock', getLowStockProducts);
router.get('/search', searchQueryRules, validate, searchProducts);

router.post(
  '/bulk',
  authorize(ROLES.ADMIN, ROLES.MANAGER),
  bulkCreateRules, validate,
  bulkCreateProducts
);

// ── Collection routes ─────────────────────────────────────────────────────────
router
  .route('/')
  .post(authorize(ROLES.ADMIN, ROLES.MANAGER), createProductRules, validate, createProduct)
  .get(getAllProducts);

// ── Document routes ───────────────────────────────────────────────────────────
router
  .route('/:id')
  .get(getProductById)
  .put(authorize(ROLES.ADMIN, ROLES.MANAGER), updateProductRules, validate, updateProduct)
  .delete(authorize(ROLES.ADMIN), deleteProduct);

module.exports = router;
