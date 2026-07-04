import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import { env } from './env.js';
import { ALLOWED_UPLOAD_TYPES } from '@finance/shared/constants';

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, env.UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uid = crypto.randomBytes(16).toString('hex');
    cb(null, `${uid}${ext}`);
  },
});

const fileFilter = (_req, file, cb) => {
  if (ALLOWED_UPLOAD_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type not allowed: ${file.mimetype}`), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: env.MAX_UPLOAD_MB * 1024 * 1024 },
});
