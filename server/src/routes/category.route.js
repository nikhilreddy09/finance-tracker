import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as ctrl from '../controllers/category.controller.js';
import { validate } from '../middleware/validate.js';
import { categorySchema } from '@finance/shared/schemas';

const router = Router();

router.get('/', asyncHandler(ctrl.listCategories));
router.post('/', validate(categorySchema), asyncHandler(ctrl.createCategory));
router.get('/:id', asyncHandler(ctrl.getCategory));
router.put('/:id', validate(categorySchema.partial()), asyncHandler(ctrl.updateCategory));
router.delete('/:id', asyncHandler(ctrl.deleteCategory));

export default router;
