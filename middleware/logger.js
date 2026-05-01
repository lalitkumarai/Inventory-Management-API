/**
 * @file middleware/logger.js
 * @description HTTP request logging middleware.
 *
 * Logs each request on response finish (not on request arrival) so that the
 * final HTTP status code is available.  The `finish` event fires after the
 * last byte of the response is flushed, making the logged duration accurate.
 *
 * Output format:
 *   [ISO-timestamp] METHOD /path STATUS_CODE - Xms
 *
 * Status codes are colour-coded for quick visual scanning in the terminal:
 *   2xx → green   | 3xx → cyan   | 4xx → yellow   | 5xx → red
 *
 * In production, replace this with a structured logger (e.g. Winston, Pino)
 * that outputs JSON lines for ingestion by log-aggregation pipelines.
 */

'use strict';

// ─── ANSI colour codes ────────────────────────────────────────────────────────

const COLOURS = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  cyan: '\x1b[36m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  dim: '\x1b[2m',
};

/**
 * Returns the ANSI colour code appropriate for the given HTTP status code.
 *
 * @param {number} status - HTTP status code.
 * @returns {string} ANSI escape sequence.
 */
const colourForStatus = (status) => {
  if (status >= 500) return COLOURS.red;
  if (status >= 400) return COLOURS.yellow;
  if (status >= 300) return COLOURS.cyan;
  return COLOURS.green;
};

// ─── Middleware ───────────────────────────────────────────────────────────────

/**
 * Express middleware that logs each HTTP request with method, URL, status,
 * and total response time.
 *
 * @param {import('express').Request}      req  - Incoming request.
 * @param {import('express').Response}     res  - Outgoing response.
 * @param {import('express').NextFunction} next - Next middleware in the chain.
 */
const logger = (req, res, next) => {
  // Capture start time before yielding to the next middleware / handler.
  const startedAt = Date.now();

  // Register a listener on the `finish` event so we log after the response
  // status code has been set (which happens in the route handler / controller).
  res.on('finish', () => {
    const durationMs = Date.now() - startedAt;
    const statusCode = res.statusCode;
    const colour = colourForStatus(statusCode);
    const timestamp = new Date().toISOString();

    process.stdout.write(
      `${COLOURS.dim}[${timestamp}]${COLOURS.reset} ` +
        `${req.method.padEnd(7)} ` +
        `${req.originalUrl.padEnd(40)} ` +
        `${colour}${statusCode}${COLOURS.reset} ` +
        `${COLOURS.dim}${durationMs}ms${COLOURS.reset}\n`
    );
  });

  next();
};

module.exports = logger;
