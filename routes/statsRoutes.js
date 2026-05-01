'use strict';
/**
 * @file routes/statsRoutes.js
 */
const express = require('express');
const router  = express.Router();
const { getDashboardStats } = require('../controllers/statsController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../constants');

router.get('/', protect, authorize(ROLES.ADMIN, ROLES.MANAGER), getDashboardStats);

module.exports = router;
