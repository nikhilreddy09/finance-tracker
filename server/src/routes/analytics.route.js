import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as ctrl from '../controllers/analytics.controller.js';

const router = Router();

router.get('/overview', asyncHandler(ctrl.getOverview));
router.get('/spending', asyncHandler(ctrl.getSpendingByCategory));
router.get('/cashflow', asyncHandler(ctrl.getCashFlow));
router.get('/net-worth', asyncHandler(ctrl.getNetWorthHistory));
router.get('/income-expense', asyncHandler(ctrl.getIncomeVsExpense));
router.get('/budget-usage', asyncHandler(ctrl.getBudgetUsage));

export default router;
