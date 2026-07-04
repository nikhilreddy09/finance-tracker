import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as ctrl from '../controllers/upload.controller.js';
import { upload } from '../config/multer.js';
import { uploadLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.post('/', uploadLimiter, upload.single('file'), asyncHandler(ctrl.uploadFile));
router.delete('/:id', asyncHandler(ctrl.deleteFile));

export default router;
