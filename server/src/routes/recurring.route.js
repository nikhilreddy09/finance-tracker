import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as ctrl from '../controllers/recurring.controller.js';
import { validate } from '../middleware/validate.js';
import { recurringSchema } from '@finance/shared/schemas';

const router = Router();

router.get('/', asyncHandler(ctrl.listRecurring));
router.post('/', validate(recurringSchema), asyncHandler(ctrl.createRecurring));
router.get('/:id', asyncHandler(ctrl.getRecurring));
router.put('/:id', validate(recurringSchema.partial()), asyncHandler(ctrl.updateRecurring));
router.delete('/:id', asyncHandler(ctrl.deleteRecurring));
router.patch('/:id/toggle', asyncHandler(ctrl.toggleRecurring));

export default router;
