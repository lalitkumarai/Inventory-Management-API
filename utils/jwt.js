'use strict';
/**
 * @file utils/jwt.js
 * JWT sign and verify helpers — wraps jsonwebtoken for type safety.
 */
const jwt    = require('jsonwebtoken');
const config = require('../config');

/**
 * Signs a JWT with the payload.
 * @param {Object} payload - Data to encode (e.g. { id, role }).
 * @returns {string} Signed token string.
 */
const signToken = (payload) =>
  jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn });

/**
 * Verifies and decodes a JWT.
 * @param {string} token - JWT string.
 * @returns {Object} Decoded payload.
 * @throws {JsonWebTokenError | TokenExpiredError}
 */
const verifyToken = (token) =>
  jwt.verify(token, config.jwt.secret);

module.exports = { signToken, verifyToken };
