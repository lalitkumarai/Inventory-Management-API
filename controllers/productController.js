'use strict';
/**
 * @file controllers/productController.js
 * Thin HTTP handlers for products — delegates all logic to productService.
 *
 * Layer responsibilities:
 *  - Extract data from req (params / body / query)
 *  - Call the service
 *  - Send the HTTP response
 */
const productService  = require('../services/productService');
const asyncHandler    = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const { HTTP }        = require('../constants');

/** POST /api/products — Admin/Manager */
const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body, req.user._id);
  sendSuccess(res, HTTP.CREATED, 'Product created successfully', { product });
});

/** GET /api/products — All authenticated */
const getAllProducts = asyncHandler(async (req, res) => {
  const result = await productService.getAllProducts(req.query);
  sendSuccess(res, HTTP.OK, 'Products fetched', result);
});

/** GET /api/products/low-stock — All authenticated */
const getLowStockProducts = asyncHandler(async (req, res) => {
  const { products, count } = await productService.getLowStockProducts();
  sendSuccess(res, HTTP.OK, 'Low-stock products fetched', { count, products });
});

/** GET /api/products/search?name= — All authenticated */
const searchProducts = asyncHandler(async (req, res) => {
  const { products, count } = await productService.searchProducts(req.query.name);
  sendSuccess(res, HTTP.OK, `Search results for "${req.query.name}"`, { count, products });
});

/** GET /api/products/:id — All authenticated */
const getProductById = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  sendSuccess(res, HTTP.OK, 'Product fetched', { product });
});

/** PUT /api/products/:id — Manager/Admin */
const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body, req.user._id);
  sendSuccess(res, HTTP.OK, 'Product updated', { product });
});

/** POST /api/products/bulk — Admin/Manager */
const bulkCreateProducts = asyncHandler(async (req, res) => {
  const result = await productService.bulkCreateProducts(req.body, req.user._id);
  sendSuccess(res, HTTP.CREATED, `Bulk upload complete: ${result.inserted} inserted`, result);
});

/** DELETE /api/products/:id — Admin only (soft delete) */
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await productService.softDeleteProduct(req.params.id, req.user._id);
  sendSuccess(res, HTTP.OK, 'Product soft-deleted successfully', { product });
});

module.exports = {
  createProduct, getAllProducts, getLowStockProducts, searchProducts,
  getProductById, updateProduct, bulkCreateProducts, deleteProduct,
};
