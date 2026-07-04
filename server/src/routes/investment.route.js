import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as ctrl from '../controllers/investment.controller.js';
import { validate } from '../middleware/validate.js';
import { investmentSchema } from '@finance/shared/schemas';

const router = Router();

router.get('/', asyncHandler(ctrl.listInvestments));
router.post('/', validate(investmentSchema), asyncHandler(ctrl.createInvestment));
router.get('/:id', asyncHandler(ctrl.getInvestment));
router.put('/:id', validate(investmentSchema.partial()), asyncHandler(ctrl.updateInvestment));
router.delete('/:id', asyncHandler(ctrl.deleteInvestment));

export default router;
