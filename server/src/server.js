import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { startExpirationJob } from './jobs/expirationJob.js';
import { logger } from './utils/logger.js';

async function bootstrap() {
  await connectDatabase(env.mongoUri);
  startExpirationJob();

  app.listen(env.port, () => {
    logger.info(`SHRINKR server listening on port ${env.port}`, {
      env: env.nodeEnv,
      baseUrl: env.baseUrl,
    });
  });
}

bootstrap().catch((err) => {
  logger.error('Failed to start SHRINKR server', { message: err.message });
  process.exit(1);
});
