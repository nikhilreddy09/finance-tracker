import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as profileController from '../controllers/profile.controller.js';
import { validate } from '../middleware/validate.js';
import { profileSchema } from '@finance/shared/schemas';

const router = Router();

router.get('/', asyncHandler(profileController.getProfile));
router.patch('/', validate(profileSchema.partial()), asyncHandler(profileController.updateProfile));
router.patch('/dashboard-layout', asyncHandler(profileController.updateDashboardLayout));

export default router;
