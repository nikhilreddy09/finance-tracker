import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as ctrl from '../controllers/budget.controller.js';
import { validate } from '../middleware/validate.js';
import { budgetSchema } from '@finance/shared/schemas';

const router = Router();

router.get('/', asyncHandler(ctrl.listBudgets));
router.post('/', validate(budgetSchema), asyncHandler(ctrl.createBudget));
router.get('/:id', asyncHandler(ctrl.getBudget));
router.put('/:id', validate(budgetSchema.partial()), asyncHandler(ctrl.updateBudget));
router.delete('/:id', asyncHandler(ctrl.deleteBudget));

export default router;
