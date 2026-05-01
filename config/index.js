'use strict';
/**
 * @file config/index.js
 * Centralised configuration — fail fast on missing required env vars.
 */
require('dotenv').config();

const requireEnv = (name) => {
  const val = process.env[name];
  if (!val) throw new Error(`[Config] Missing required env variable: "${name}"`);
  return val;
};

const config = {
  nodeEnv:    process.env.NODE_ENV || 'development',
  port:       parseInt(process.env.PORT, 10) || 5000,
  mongoUri:   requireEnv('MONGO_URI'),
  jwt: {
    secret:    requireEnv('JWT_SECRET'),
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000, // 15 min
    max:      parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
  },
  get isDev() { return this.nodeEnv === 'development'; },
};

module.exports = config;
