import './config/env.js';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { connectDb, disconnectDb } from './config/db.js';
import { startRecurringJob } from './jobs/recurring.job.js';
import { startBillReminderJob } from './jobs/billReminder.job.js';
import { seedDefaultData } from './utils/seeder.js';

const start = async () => {
  await connectDb();
  await seedDefaultData();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info(`API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  startRecurringJob();
  startBillReminderJob();

  const shutdown = async (signal) => {
    logger.info(`${signal} received — shutting down gracefully...`);
    server.close(async () => {
      await disconnectDb();
      logger.info('Shutdown complete');
      process.exit(0);
    });
    setTimeout(() => { logger.error('Forced exit after 10s'); process.exit(1); }, 10_000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('unhandledRejection', (reason) => logger.error({ reason }, 'unhandledRejection'));
  process.on('uncaughtException', (err) => { logger.fatal({ err }, 'uncaughtException'); process.exit(1); });
};

start().catch((err) => { logger.fatal({ err }, 'Failed to start server'); process.exit(1); });
