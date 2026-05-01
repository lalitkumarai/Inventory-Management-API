'use strict';
/**
 * @file services/authService.js
 * Authentication business logic — registration, login, token generation.
 */
const userRepo    = require('../repositories/userRepository');
const { signToken } = require('../utils/jwt');
const ApiError    = require('../utils/ApiError');
const { HTTP }    = require('../constants');

/**
 * Registers a new user. Throws 409 if email already exists.
 * @param {Object} data - { name, email, password, role }
 * @returns {{ user, token }}
 */
const register = async (data) => {
  const existing = await userRepo.findByEmail(data.email);
  if (existing) throw new ApiError('Email already registered', HTTP.CONFLICT);

  const user  = await userRepo.create(data);
  const token = signToken({ id: user._id, role: user.role });
  return { user, token };
};

/**
 * Authenticates a user by email/password.
 * @param {string} email
 * @param {string} password
 * @returns {{ user, token }}
 */
const login = async (email, password) => {
  const user = await userRepo.findByEmail(email);
  if (!user) throw new ApiError('Invalid email or password', HTTP.UNAUTHORIZED);

  const passwordMatch = await user.comparePassword(password);
  if (!passwordMatch) throw new ApiError('Invalid email or password', HTTP.UNAUTHORIZED);

  if (!user.isActive) throw new ApiError('Account is deactivated. Contact admin.', HTTP.UNAUTHORIZED);

  const token = signToken({ id: user._id, role: user.role });
  return { user, token };
};

module.exports = { register, login };
