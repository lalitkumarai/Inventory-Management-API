'use strict';
/**
 * @file app.js
 * Express application factory — configures middleware, security, routes.
 * Kept separate from server.js for testability (no port binding).
 *
 * Middleware order:
 *  1. Security (Helmet, CORS, sanitize, rate limit)
 *  2. Body parsers
 *  3. HTTP logger (Morgan)
 *  4. Static files (frontend dashboard)
 *  5. API routes
 *  6. Swagger docs
 *  7. 404 handler
 *  8. Centralised error handler (must be last)
 */

const path         = require('path');
const express      = require('express');
const helmet       = require('helmet');
const cors         = require('cors');
const morgan       = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');
const swaggerUi    = require('swagger-ui-express');

const swaggerSpec    = require('./swagger');
const errorHandler   = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');
const config         = require('./config');

const authRoutes    = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const statsRoutes   = require('./routes/statsRoutes');
const logRoutes     = require('./routes/logRoutes');

const app = express();

// ── 1. Security middleware ────────────────────────────────────────────────────

// Sets various HTTP headers to protect against common web vulnerabilities
app.use(helmet({ contentSecurityPolicy: false }));

// CORS — allow all origins in development; restrict in production
app.use(cors({
  origin: config.isDev ? '*' : process.env.ALLOWED_ORIGINS?.split(',') || [],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
}));

// Sanitize incoming data to prevent MongoDB operator injection ($where, $gt, etc.)
app.use(mongoSanitize());

// Rate limit all /api/* routes
app.use('/api', apiLimiter);

// ── 2. Body parsers ───────────────────────────────────────────────────────────
app.use(express.json({ limit: '5mb' }));      // Cap payload size — prevent large-body DoS
app.use(express.urlencoded({ extended: false }));

// ── 3. HTTP logger ────────────────────────────────────────────────────────────
app.use(morgan(config.isDev ? 'dev' : 'combined'));

// ── 4. Static frontend ────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ── 5. API Routes ─────────────────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/stats',    statsRoutes);
app.use('/api/logs',     logRoutes);

// ── 6. Swagger UI docs ────────────────────────────────────────────────────────
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'Inventory API Docs',
  swaggerOptions: { persistAuthorization: true },
}));

// ── 7. 404 handler ────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: [${req.method}] ${req.originalUrl}` });
});

// ── 8. Centralised error handler (must be last) ───────────────────────────────
app.use(errorHandler);

module.exports = app;
