import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const requireAuth = (req, _res, next) => {
  const token = req.cookies?.accessToken;
  if (!token) throw AppError.unauthorized('Please log in');

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    req.user = { _id: payload.sub, name: payload.name, email: payload.email };
    next();
  } catch {
    throw AppError.unauthorized('Session expired, please log in again');
  }
};
