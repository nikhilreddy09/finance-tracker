import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as ctrl from '../controllers/bill.controller.js';
import { validate } from '../middleware/validate.js';
import { billSchema } from '@finance/shared/schemas';

const router = Router();

router.get('/', asyncHandler(ctrl.listBills));
router.post('/', validate(billSchema), asyncHandler(ctrl.createBill));
router.get('/:id', asyncHandler(ctrl.getBill));
router.put('/:id', validate(billSchema.partial()), asyncHandler(ctrl.updateBill));
router.delete('/:id', asyncHandler(ctrl.deleteBill));
router.patch('/:id/mark-paid', asyncHandler(ctrl.markPaid));

export default router;
