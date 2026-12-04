import { Link } from '../models/Link.js';
import { logger } from '../utils/logger.js';

/**
 * Periodically marks expired links as inactive so status queries stay consistent.
 */
export function startExpirationJob(intervalMs = 60 * 60 * 1000) {
  const timer = setInterval(async () => {
    try {
      const result = await Link.updateMany(
        {
          isActive: true,
          expiresAt: { $ne: null, $lte: new Date() },
        },
        { $set: { isActive: false } }
      );
      if (result.modifiedCount > 0) {
        logger.info('Deactivated expired links', { count: result.modifiedCount });
      }
    } catch (err) {
      logger.error('Expiration job error', { message: err.message });
    }
  }, intervalMs);

  timer.unref();
  return timer;
}
