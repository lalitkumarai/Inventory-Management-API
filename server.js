'use strict';
/**
 * @file server.js
 * Application entry point.
 *  1. Load config (validates env vars — fail fast)
 *  2. Connect to MongoDB
 *  3. Start HTTP server
 *  4. Register OS signal handlers for graceful shutdown
 */
const config    = require('./config');
const connectDB = require('./config/db');
const app       = require('./app');

(async () => {
  await connectDB();

  const server = app.listen(config.port, () => {
    console.log('');
    console.log('╔══════════════════════════════════════════════════╗');
    console.log('║   🏪  Inventory Management API  v2.0             ║');
    console.log('╠══════════════════════════════════════════════════╣');
    console.log(`║  🚀  http://localhost:${config.port}                      ║`);
    console.log(`║  📚  Swagger: http://localhost:${config.port}/api/docs     ║`);
    console.log(`║  🌍  Env: ${config.nodeEnv.padEnd(39)}║`);
    console.log('╚══════════════════════════════════════════════════╝');
    console.log('');
  });

  const shutdown = (signal) => {
    console.log(`\n⚠️  [${signal}] Graceful shutdown...`);
    server.close(() => { console.log('🔌 HTTP server closed.\n'); process.exit(0); });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));
  process.on('unhandledRejection', (reason) => {
    console.error('💥 Unhandled Rejection:', reason);
    server.close(() => process.exit(1));
  });
})();
