'use strict';
/**
 * @file middleware/validate.js
 * Runs express-validator rules and short-circuits with a 400 if errors found.
 */
const { validationResult } = require('express-validator');
const { HTTP } = require('../constants');

/**
 * Pass this middleware AFTER the rules array in the route chain.
 * Example:  router.post('/', createProductRules, validate, handler)
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  const messages = errors.array().map(e => `${e.path}: ${e.msg}`).join('; ');
  return res.status(HTTP.BAD_REQUEST).json({ success: false, message: messages });
};

module.exports = validate;
