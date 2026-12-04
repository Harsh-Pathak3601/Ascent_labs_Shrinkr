import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const jwtSecret = process.env.JWT_SECRET || (nodeEnv === 'production' ? '' : 'shrinkr-dev-jwt-secret-change-in-production-2026');

if (nodeEnv === 'production') {
  const missing = [];
  if (!process.env.MONGO_URI) missing.push('MONGO_URI');
  if (!jwtSecret || jwtSecret.length < 24) missing.push('JWT_SECRET (min 24 chars)');
  if (!process.env.CLIENT_ORIGIN) missing.push('CLIENT_ORIGIN');
  if (missing.length > 0) {
    throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);
  }
}

export const env = {
  nodeEnv,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shrinkr',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'shrinkr_token',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  baseUrl: (process.env.BASE_URL || 'http://localhost:5000').replace(/\/+$/, ''),
};
