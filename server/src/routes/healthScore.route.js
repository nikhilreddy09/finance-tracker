import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as ctrl from '../controllers/healthScore.controller.js';

const router = Router();

router.get('/', asyncHandler(ctrl.getHealthScore));

export default router;
