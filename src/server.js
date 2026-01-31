require('dotenv').config();
const http = require('http');
const app = require('./app');
const logger = require('./config/logger');
const db = require('./config/db');

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await db.connect(process.env.MONGODB_URI);
    const server = http.createServer(app);
    
    server.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });

    // Graceful shutdown handlers
    process.on('SIGINT', () => shutdown(server));
    process.on('SIGTERM', () => shutdown(server));
    
    process.on('unhandledRejection', (err) => {
      logger.error('unhandledRejection', { message: err?.message || err, stack: err?.stack });
    });
    
    process.on('uncaughtException', (err) => {
      logger.error('uncaughtException', { message: err?.message || err, stack: err?.stack });
      shutdown(server, 1);
    });
  } catch (err) {
    logger.error('Failed to start server', { message: err.message, stack: err.stack });
    process.exit(1);
  }
}

async function shutdown(server, exitCode = 0) {
  logger.info('Shutting down gracefully...');
  
  server.close(() => {
    logger.info('HTTP server closed');
    db.disconnect()
      .then(() => {
        logger.info('Database disconnected');
        process.exit(exitCode);
      })
      .catch((err) => {
        logger.error('Error during shutdown', { message: err.message });
        process.exit(1);
      });
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
}

start();