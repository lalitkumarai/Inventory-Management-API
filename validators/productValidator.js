/**
 * @file validators/productValidator.js
 * @description Request-body and query-param validation rules for Product endpoints.
 *
 * Validation belongs in its own layer so that:
 *  - Controllers stay thin (no inline `if (!body.price)` checks).
 *  - Service layer focuses on business logic, not input sanitisation.
 *  - Validation rules are co-located and easy to audit / extend.
 *  - Each validator is a reusable Express middleware function.
 *
 * How it integrates:
 *  The `validate` middleware (middleware/validate.js) runs the validators
 *  in a chain and throws a formatted ApiError on the first failure.
 *
 * Design choice — no external library:
 *  Plain JavaScript validation is used here to keep the dependency footprint
 *  small.  If the project grows, drop-in replacements such as Joi or Zod
 *  can be added without touching the controller or service layers.
 */

'use strict';

const ApiError = require('../utils/ApiError');
const { HTTP_STATUS } = require('../constants');

// ─── Shared helpers ───────────────────────────────────────────────────────────

/**
 * Returns true when the value is a finite number (not NaN, not Infinity).
 *
 * @param {*} v - Value to test.
 * @returns {boolean}
 */
const isFiniteNumber = (v) => typeof v === 'number' && Number.isFinite(v);

/**
 * Returns true when the value is a non-empty string after trimming.
 *
 * @param {*} v - Value to test.
 * @returns {boolean}
 */
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;

// ─── Validators ───────────────────────────────────────────────────────────────

/**
 * Validates the request body for POST /api/products (create product).
 *
 * Rules:
 *  - `productName` must be a non-empty string.
 *  - `quantity` must be a finite number >= 0.
 *  - `price` must be a finite number > 0.
 *  - `supplier` is optional; if provided it must be a string.
 *
 * @param {import('express').Request}  req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const validateCreateProduct = (req, res, next) => {
  const { productName, quantity, price, supplier } = req.body;
  const errors = [];

  // productName
  if (!isNonEmptyString(productName)) {
    errors.push('productName is required and must be a non-empty string');
  }

  // quantity
  if (quantity === undefined || quantity === null) {
    errors.push('quantity is required');
  } else if (!isFiniteNumber(Number(quantity))) {
    errors.push('quantity must be a valid number');
  } else if (Number(quantity) < 0) {
    errors.push('quantity cannot be negative');
  }

  // price
  if (price === undefined || price === null) {
    errors.push('price is required');
  } else if (!isFiniteNumber(Number(price))) {
    errors.push('price must be a valid number');
  } else if (Number(price) <= 0) {
    errors.push('price must be greater than 0');
  }

  // supplier (optional)
  if (supplier !== undefined && typeof supplier !== 'string') {
    errors.push('supplier must be a string');
  }

  if (errors.length > 0) {
    return next(new ApiError(errors.join('; '), HTTP_STATUS.BAD_REQUEST));
  }

  // Coerce numeric strings to numbers so the service / model receives the
  // correct types even when the client sends them as strings in JSON.
  req.body.quantity = Number(quantity);
  req.body.price = Number(price);

  next();
};

/**
 * Validates the request body for PUT /api/products/:id (update product).
 *
 * Rules:
 *  - At least one of `quantity` or `price` must be present.
 *  - `quantity`, if present, must be a finite number >= 0.
 *  - `price`, if present, must be a finite number > 0.
 *
 * Note: The additional existence and business-rule checks in the service
 * layer act as a second line of defence — validation here is the first.
 *
 * @param {import('express').Request}  req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const validateUpdateProduct = (req, res, next) => {
  const { quantity, price } = req.body;
  const errors = [];

  // Neither field provided at all
  if (quantity === undefined && price === undefined) {
    return next(
      new ApiError(
        'At least one field is required to update: "quantity" or "price"',
        HTTP_STATUS.BAD_REQUEST
      )
    );
  }

  // quantity (optional, but if present must be valid)
  if (quantity !== undefined) {
    if (!isFiniteNumber(Number(quantity))) {
      errors.push('quantity must be a valid number');
    } else if (Number(quantity) < 0) {
      errors.push('quantity cannot be negative');
    } else {
      req.body.quantity = Number(quantity);
    }
  }

  // price (optional, but if present must be valid)
  if (price !== undefined) {
    if (!isFiniteNumber(Number(price))) {
      errors.push('price must be a valid number');
    } else if (Number(price) <= 0) {
      errors.push('price must be greater than 0');
    } else {
      req.body.price = Number(price);
    }
  }

  if (errors.length > 0) {
    return next(new ApiError(errors.join('; '), HTTP_STATUS.BAD_REQUEST));
  }

  next();
};

/**
 * Validates the `name` query parameter for GET /api/products/search.
 *
 * @param {import('express').Request}  req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const validateSearchQuery = (req, res, next) => {
  const { name } = req.query;

  if (!name || name.trim() === '') {
    return next(
      new ApiError(
        'Query parameter "name" is required and cannot be empty',
        HTTP_STATUS.BAD_REQUEST
      )
    );
  }

  next();
};

// ─── Exports ──────────────────────────────────────────────────────────────────

module.exports = {
  validateCreateProduct,
  validateUpdateProduct,
  validateSearchQuery,
};
