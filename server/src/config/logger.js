import pino from 'pino';
import { env } from './env.js';

export const logger = pino(
  env.IS_PROD
    ? { level: 'info' }
    : {
        level: 'debug',
        transport: {
          target: 'pino-pretty',
          options: { colorize: true, translateTime: 'SYS:HH:MM:ss', ignore: 'pid,hostname' },
        },
      },
);
