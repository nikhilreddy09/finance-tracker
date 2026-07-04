import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as ctrl from '../controllers/liability.controller.js';
import { validate } from '../middleware/validate.js';
import { liabilitySchema } from '@finance/shared/schemas';

const router = Router();

router.get('/', asyncHandler(ctrl.listLiabilities));
router.post('/', validate(liabilitySchema), asyncHandler(ctrl.createLiability));
router.get('/:id', asyncHandler(ctrl.getLiability));
router.put('/:id', validate(liabilitySchema.partial()), asyncHandler(ctrl.updateLiability));
router.delete('/:id', asyncHandler(ctrl.deleteLiability));

export default router;
