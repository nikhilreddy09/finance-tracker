import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as ctrl from '../controllers/transaction.controller.js';
import { validate } from '../middleware/validate.js';
import { transactionSchema } from '@finance/shared/schemas';

const router = Router();

router.get('/', asyncHandler(ctrl.listTransactions));
router.post('/', validate(transactionSchema), asyncHandler(ctrl.createTransaction));
router.patch('/bulk', asyncHandler(ctrl.bulkAction));
router.get('/:id', asyncHandler(ctrl.getTransaction));
router.put('/:id', validate(transactionSchema.partial()), asyncHandler(ctrl.updateTransaction));
router.delete('/:id', asyncHandler(ctrl.deleteTransaction));
router.post('/:id/duplicate', asyncHandler(ctrl.duplicateTransaction));

export default router;
