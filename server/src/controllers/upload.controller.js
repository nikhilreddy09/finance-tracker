import path from 'node:path';
import fs from 'node:fs/promises';
import { Upload } from '../models/Upload.model.js';
import { AppError } from '../utils/AppError.js';
import { sendCreated, sendNoContent } from '../utils/response.js';

export const uploadFile = async (req, res) => {
  if (!req.file) throw AppError.badRequest('No file uploaded');
  const upload = await Upload.create({
    filename: req.file.filename,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
    path: req.file.path,
    url: `/uploads/${req.file.filename}`,
    relatedModel: req.body.relatedModel,
    relatedId: req.body.relatedId,
  });
  sendCreated(res, upload);
};

export const deleteFile = async (req, res) => {
  const upload = await Upload.findByIdAndDelete(req.params.id);
  if (!upload) throw AppError.notFound('Upload');
  try { await fs.unlink(upload.path); } catch {}
  sendNoContent(res);
};
