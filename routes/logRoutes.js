'use strict';
/**
 * @file routes/logRoutes.js
 */
const express = require('express');
const router  = express.Router();
const { getAllLogs, getProductLogs } = require('../controllers/logController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../constants');

router.use(protect, authorize(ROLES.ADMIN, ROLES.MANAGER));

router.get('/', getAllLogs);
router.get('/product/:productId', getProductLogs);

module.exports = router;
