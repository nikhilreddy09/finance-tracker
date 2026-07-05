import jwt from 'jsonwebtoken';
import { User } from '../models/User.model.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess, sendCreated } from '../utils/response.js';

const cookieOpts = (maxAge) => ({
  httpOnly: true,
  secure: env.IS_PROD,
  sameSite: 'strict',
  maxAge,
});

const issueTokens = (user) => {
  const payload = { sub: user._id, name: user.name, email: user.email };
  const accessToken = jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
  const refreshToken = jwt.sign({ sub: user._id }, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRES_IN });
  return { accessToken, refreshToken };
};

const setTokenCookies = (res, { accessToken, refreshToken }) => {
  res.cookie('accessToken', accessToken, cookieOpts(15 * 60 * 1000));
  res.cookie('refreshToken', refreshToken, { ...cookieOpts(7 * 24 * 60 * 60 * 1000), path: '/api/v1/auth/refresh' });
};

export const register = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) throw AppError.badRequest('Name, email, and password are required');
  if (password.length < 8) throw AppError.badRequest('Password must be at least 8 characters');

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) throw AppError.conflict('An account with this email already exists');

  const user = await User.create({ name, email, password });
  const tokens = issueTokens(user);
  setTokenCookies(res, tokens);

  sendCreated(res, { user: { _id: user._id, name: user.name, email: user.email } });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw AppError.badRequest('Email and password are required');

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw AppError.unauthorized('Invalid email or password');
  }

  const tokens = issueTokens(user);
  setTokenCookies(res, tokens);

  sendSuccess(res, { user: { _id: user._id, name: user.name, email: user.email } });
};

export const logout = (_req, res) => {
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken', { path: '/api/v1/auth/refresh' });
  sendSuccess(res, { message: 'Logged out' });
};

export const refresh = async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw AppError.unauthorized('Please log in');

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_REFRESH_SECRET);
  } catch {
    throw AppError.unauthorized('Session expired, please log in again');
  }

  const user = await User.findById(payload.sub);
  if (!user) throw AppError.unauthorized('User not found');

  const tokens = issueTokens(user);
  setTokenCookies(res, tokens);

  sendSuccess(res, { user: { _id: user._id, name: user.name, email: user.email } });
};

export const me = (req, res) => {
  sendSuccess(res, { user: req.user });
};
