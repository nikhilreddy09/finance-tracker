import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

export const generalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { code: 'RATE_LIMIT', message: 'Too many requests' } },
});

export const uploadLimiter = rateLimit({
  windowMs: 60_000,
  max: 20,
  message: { success: false, error: { code: 'RATE_LIMIT', message: 'Too many uploads' } },
});
