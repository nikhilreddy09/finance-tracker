import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as ctrl from '../controllers/dashboard.controller.js';

const router = Router();

router.get('/', asyncHandler(ctrl.getDashboard));

export default router;
