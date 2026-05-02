const { createApp } = require('./app');
const { connectDatabase } = require('./config/database');
const { env } = require('./config/env');
const { seedData } = require('./scripts/seedData');
const logger = require('./utils/logger');

async function bootstrap() {
  await connectDatabase();
  if (env.autoSeed) {
    await seedData({ clear: false });
    logger.info('Sample data ready');
  }

  const app = createApp();
  const server = app.listen(env.port, () => {
    logger.info(`LocalMarket API listening on port ${env.port}`);
  });

  const shutdown = async (signal) => {
    logger.info(`${signal} received. Closing HTTP server.`);
    server.close(() => process.exit(0));
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap().catch((error) => {
  logger.error(error);
  process.exit(1);
});
