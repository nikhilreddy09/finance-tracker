import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as ctrl from '../controllers/reports.controller.js';

const router = Router();

router.get('/', asyncHandler(ctrl.getReport));
router.get('/export', asyncHandler(ctrl.exportReport));

export default router;
