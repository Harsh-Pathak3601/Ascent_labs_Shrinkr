import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

export async function connectDatabase(uri = env.mongoUri) {
  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(uri);
    logger.info('Connected to MongoDB');
  } catch (err) {
    logger.error('MongoDB connection failed', { message: err.message });
    throw err;
  }
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}

