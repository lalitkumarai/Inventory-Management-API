'use strict';
/**
 * @file services/productService.js
 * Product business logic — enforces rules, calls repository, creates audit logs.
 */
const productRepo = require('../repositories/productRepository');
const logRepo     = require('../repositories/logRepository');
const ApiError    = require('../utils/ApiError');
const { HTTP, LOG_ACTIONS, ALLOWED_SORT_FIELDS, DEFAULT_SORT_FIELD, MAX_LIMIT, DEFAULT_LIMIT } = require('../constants');

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Builds a mongoose sort descriptor from query params. */
const buildSort = (sortParam = DEFAULT_SORT_FIELD, orderParam = 'desc') => {
  const field = ALLOWED_SORT_FIELDS.includes(sortParam) ? sortParam : DEFAULT_SORT_FIELD;
  const dir   = orderParam === 'asc' ? 1 : -1;
  return { [field]: dir };
};

/** Records an inventory change in the audit log. Fires-and-forgets — never blocks the main flow. */
const writeLog = async (productDoc, action, oldQty, newQty, userId, note = '') => {
  try {
    await logRepo.create({
      product: productDoc._id, productName: productDoc.productName,
      sku: productDoc.sku, action, oldQuantity: oldQty,
      newQuantity: newQty, changedBy: userId, note,
    });
  } catch (e) {
    console.error('[LogService] Failed to write inventory log:', e.message);
  }
};

// ─── Service methods ──────────────────────────────────────────────────────────

const createProduct = async (data, userId) => {
  // SKU must be unique — provide a friendly error before the DB does
  const existing = await productRepo.findBySku(data.sku);
  if (existing) throw new ApiError(`SKU "${data.sku.toUpperCase()}" is already in use`, HTTP.CONFLICT);

  const product = await productRepo.create({ ...data, sku: data.sku.toUpperCase() });
  await writeLog(product, LOG_ACTIONS.CREATE, null, product.quantity, userId, 'Product created');
  return product;
};

const getAllProducts = async (queryParams) => {
  const page  = Math.max(1, parseInt(queryParams.page, 10)  || 1);
  const limit = Math.min(MAX_LIMIT, parseInt(queryParams.limit, 10) || DEFAULT_LIMIT);
  const skip  = (page - 1) * limit;
  const sortOption = buildSort(queryParams.sort, queryParams.order);

  // Build filter
  const filter = {};
  if (queryParams.category) filter.category = { $regex: queryParams.category, $options: 'i' };
  if (queryParams.instock !== undefined) filter.instock = queryParams.instock === 'true';

  const [products, total] = await Promise.all([
    productRepo.findAll({ filter, sortOption, skip, limit }),
    productRepo.countDocuments(filter),
  ]);

  return { products, total, page, limit, totalPages: Math.ceil(total / limit) };
};

const getProductById = async (id) => {
  const product = await productRepo.findById(id);
  if (!product) throw new ApiError(`Product not found with ID: ${id}`, HTTP.NOT_FOUND);
  return product;
};

const getLowStockProducts = async () => {
  const products = await productRepo.findLowStock();
  return { products, count: products.length };
};

const searchProducts = async (name) => {
  if (!name || !name.trim()) throw new ApiError('Search term "name" is required', HTTP.BAD_REQUEST);
  const products = await productRepo.findByName(name.trim());
  return { products, count: products.length };
};

const updateProduct = async (id, data, userId) => {
  const existing = await productRepo.findById(id);
  if (!existing) throw new ApiError(`Product not found with ID: ${id}`, HTTP.NOT_FOUND);

  // Whitelist — only these fields can be updated
  const allowed  = ['quantity', 'price', 'supplier', 'category', 'reorderLevel', 'productName'];
  const update   = {};
  allowed.forEach(key => { if (data[key] !== undefined) update[key] = data[key]; });

  if (!Object.keys(update).length) {
    throw new ApiError('No valid fields provided for update', HTTP.BAD_REQUEST);
  }

  const product = await productRepo.updateById(id, update);

  // Log quantity changes
  if (data.quantity !== undefined && data.quantity !== existing.quantity) {
    await writeLog(product, LOG_ACTIONS.UPDATE, existing.quantity, product.quantity, userId);
  }

  return product;
};

const bulkCreateProducts = async (items, userId) => {
  // Uppercase all SKUs and flag duplicates
  const upperItems = items.map(i => ({ ...i, sku: i.sku.toUpperCase() }));

  let inserted = [], errors = [];

  try {
    const result = await productRepo.insertMany(upperItems);
    inserted = result;
  } catch (err) {
    // insertMany with ordered:false continues despite duplicate key errors
    if (err.name === 'BulkWriteError' || err.code === 11000) {
      inserted = err.insertedDocs || [];
      errors   = (err.writeErrors || []).map(e => ({ sku: upperItems[e.index]?.sku, reason: e.errmsg }));
    } else {
      throw err;
    }
  }

  // Log each inserted product
  for (const p of inserted) {
    await writeLog(p, LOG_ACTIONS.BULK_CREATE, null, p.quantity, userId, 'Bulk upload');
  }

  return { inserted: inserted.length, errors, insertedProducts: inserted };
};

const softDeleteProduct = async (id, userId) => {
  const existing = await productRepo.findById(id);
  if (!existing) throw new ApiError(`Product not found with ID: ${id}`, HTTP.NOT_FOUND);

  const product = await productRepo.softDeleteById(id, userId);
  await writeLog(product, LOG_ACTIONS.SOFT_DELETE, existing.quantity, existing.quantity, userId, 'Soft deleted');
  return product;
};

module.exports = {
  createProduct, getAllProducts, getProductById, getLowStockProducts,
  searchProducts, updateProduct, bulkCreateProducts, softDeleteProduct,
};
