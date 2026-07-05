import 'dotenv/config';

const required = (key) => {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required env var: ${key}`);
  return val;
};

const optional = (key, fallback) => process.env[key] ?? fallback;

export const env = Object.freeze({
  NODE_ENV: optional('NODE_ENV', 'development'),
  PORT: Number(optional('PORT', '4000')),
  MONGODB_URI: required('MONGODB_URI'),
  CLIENT_ORIGIN: optional('CLIENT_ORIGIN', 'http://localhost:5173'),
  RATE_LIMIT_WINDOW_MS: Number(optional('RATE_LIMIT_WINDOW_MS', '60000')),
  RATE_LIMIT_MAX: Number(optional('RATE_LIMIT_MAX', '300')),
  UPLOAD_DIR: optional('UPLOAD_DIR', './uploads'),
  MAX_UPLOAD_MB: Number(optional('MAX_UPLOAD_MB', '10')),
  LOW_BALANCE_THRESHOLD: Number(optional('LOW_BALANCE_THRESHOLD', '100')),
  LARGE_TRANSACTION_THRESHOLD: Number(optional('LARGE_TRANSACTION_THRESHOLD', '500')),
  IS_PROD: optional('NODE_ENV', 'development') === 'production',
  JWT_SECRET: required('JWT_SECRET'),
  JWT_REFRESH_SECRET: required('JWT_REFRESH_SECRET'),
  JWT_EXPIRES_IN: optional('JWT_EXPIRES_IN', '15m'),
  JWT_REFRESH_EXPIRES_IN: optional('JWT_REFRESH_EXPIRES_IN', '7d'),
});
