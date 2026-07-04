import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';

mongoose.set('strictQuery', true);

export const connectDb = async () => {
  try {
    await mongoose.connect(env.MONGODB_URI, {
      autoIndex: !env.IS_PROD,
      serverSelectionTimeoutMS: 15_000,
    });
    logger.info('MongoDB connected');
  } catch (err) {
    logger.error({ err }, 'MongoDB connection failed');
    throw err;
  }
};

export const disconnectDb = () => mongoose.disconnect();
