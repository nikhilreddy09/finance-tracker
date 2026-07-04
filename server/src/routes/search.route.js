import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as ctrl from '../controllers/search.controller.js';

const router = Router();

router.get('/', asyncHandler(ctrl.globalSearch));

export default router;
