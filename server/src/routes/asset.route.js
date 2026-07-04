import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as ctrl from '../controllers/asset.controller.js';
import { validate } from '../middleware/validate.js';
import { assetSchema } from '@finance/shared/schemas';

const router = Router();

router.get('/', asyncHandler(ctrl.listAssets));
router.post('/', validate(assetSchema), asyncHandler(ctrl.createAsset));
router.get('/:id', asyncHandler(ctrl.getAsset));
router.put('/:id', validate(assetSchema.partial()), asyncHandler(ctrl.updateAsset));
router.delete('/:id', asyncHandler(ctrl.deleteAsset));

export default router;
