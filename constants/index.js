'use strict';
/**
 * @file constants/index.js
 * Centralised magic values — no raw strings/numbers elsewhere.
 */

// User roles — used in JWT payload and route guards
const ROLES = Object.freeze({ ADMIN: 'admin', MANAGER: 'manager', STAFF: 'staff' });

// Low-stock: fallback when product has no reorderLevel set
const DEFAULT_REORDER_LEVEL = 5;

// Pagination defaults
const DEFAULT_PAGE        = 1;
const DEFAULT_LIMIT       = 10;
const MAX_LIMIT           = 100;
const DEFAULT_SORT_FIELD  = 'createdAt';
const ALLOWED_SORT_FIELDS = ['price', 'quantity', 'productName', 'createdAt', 'sku'];

// HTTP status codes (semantic aliases)
const HTTP = Object.freeze({
  OK: 200, CREATED: 201, NO_CONTENT: 204,
  BAD_REQUEST: 400, UNAUTHORIZED: 401, FORBIDDEN: 403,
  NOT_FOUND: 404, CONFLICT: 409,
  INTERNAL: 500,
});

// Inventory log action types
const LOG_ACTIONS = Object.freeze({
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  BULK_CREATE: 'BULK_CREATE',
  SOFT_DELETE: 'SOFT_DELETE',
  RESTORE: 'RESTORE',
});

module.exports = { ROLES, DEFAULT_REORDER_LEVEL, DEFAULT_PAGE, DEFAULT_LIMIT, MAX_LIMIT, DEFAULT_SORT_FIELD, ALLOWED_SORT_FIELDS, HTTP, LOG_ACTIONS };
