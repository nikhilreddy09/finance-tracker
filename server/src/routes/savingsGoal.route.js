import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as ctrl from '../controllers/savingsGoal.controller.js';
import { validate } from '../middleware/validate.js';
import { savingsGoalSchema } from '@finance/shared/schemas';

const router = Router();

router.get('/', asyncHandler(ctrl.listGoals));
router.post('/', validate(savingsGoalSchema), asyncHandler(ctrl.createGoal));
router.get('/:id', asyncHandler(ctrl.getGoal));
router.put('/:id', validate(savingsGoalSchema.partial()), asyncHandler(ctrl.updateGoal));
router.delete('/:id', asyncHandler(ctrl.deleteGoal));
router.patch('/:id/deposit', asyncHandler(ctrl.deposit));

export default router;
