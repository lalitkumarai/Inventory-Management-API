'use strict';
/**
 * @file repositories/userRepository.js
 * Data-access for the User collection — all Mongoose calls live here.
 */
const User = require('../models/User');

const findByEmail  = (email)          => User.findOne({ email }).select('+password');
const findById     = (id)             => User.findById(id);
const create       = (data)           => User.create(data);
const findAll      = ()               => User.find({ isActive: true }).select('-password');

module.exports = { findByEmail, findById, create, findAll };
