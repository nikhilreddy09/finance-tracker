import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as ctrl from '../controllers/account.controller.js';
import { validate } from '../middleware/validate.js';
import { accountSchema } from '@finance/shared/schemas';

const router = Router();

router.get('/', asyncHandler(ctrl.listAccounts));
router.post('/', validate(accountSchema), asyncHandler(ctrl.createAccount));
router.get('/:id', asyncHandler(ctrl.getAccount));
router.put('/:id', validate(accountSchema.partial()), asyncHandler(ctrl.updateAccount));
router.delete('/:id', asyncHandler(ctrl.deleteAccount));
router.post('/transfer', asyncHandler(ctrl.transferFunds));

export default router;
