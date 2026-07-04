import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as ctrl from '../controllers/notification.controller.js';

const router = Router();

router.get('/', asyncHandler(ctrl.listNotifications));
router.patch('/mark-all-read', asyncHandler(ctrl.markAllRead));
router.patch('/:id/read', asyncHandler(ctrl.markRead));
router.delete('/:id', asyncHandler(ctrl.deleteNotification));

export default router;
