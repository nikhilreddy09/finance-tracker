import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as ctrl from '../controllers/calendar.controller.js';

const router = Router();

router.get('/', asyncHandler(ctrl.getCalendarEvents));

export default router;
