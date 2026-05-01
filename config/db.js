'use strict';
/**
 * @file config/db.js
 * MongoDB connection — exits the process on failure so the server
 * never starts in a partially-degraded state.
 */
const mongoose = require('mongoose');
const config   = require('./index');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(config.mongoUri);
    console.log(`✅ MongoDB Connected: ${conn.connection.host} (${conn.connection.name})`);
  } catch (err) {
    console.error(`❌ MongoDB Error: ${err.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
