import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import authRouter from './auth.route.js';
import healthRouter from './health.route.js';
import profileRouter from './profile.route.js';
import accountRouter from './account.route.js';
import categoryRouter from './category.route.js';
import transactionRouter from './transaction.route.js';
import budgetRouter from './budget.route.js';
import billRouter from './bill.route.js';
import savingsGoalRouter from './savingsGoal.route.js';
import investmentRouter from './investment.route.js';
import assetRouter from './asset.route.js';
import liabilityRouter from './liability.route.js';
import recurringRouter from './recurring.route.js';
import dashboardRouter from './dashboard.route.js';
import analyticsRouter from './analytics.route.js';
import reportsRouter from './reports.route.js';
import searchRouter from './search.route.js';
import notificationRouter from './notification.route.js';
import uploadRouter from './upload.route.js';
import calendarRouter from './calendar.route.js';
import healthScoreRouter from './healthScore.route.js';

const router = Router();

// Public routes
router.use('/health', healthRouter);
router.use('/auth', authRouter);

// Protected routes — all require a valid access token
router.use(requireAuth);
router.use('/profile', profileRouter);
router.use('/accounts', accountRouter);
router.use('/categories', categoryRouter);
router.use('/transactions', transactionRouter);
router.use('/budgets', budgetRouter);
router.use('/bills', billRouter);
router.use('/savings-goals', savingsGoalRouter);
router.use('/investments', investmentRouter);
router.use('/assets', assetRouter);
router.use('/liabilities', liabilityRouter);
router.use('/recurring', recurringRouter);
router.use('/dashboard', dashboardRouter);
router.use('/analytics', analyticsRouter);
router.use('/reports', reportsRouter);
router.use('/search', searchRouter);
router.use('/notifications', notificationRouter);
router.use('/uploads', uploadRouter);
router.use('/calendar', calendarRouter);
router.use('/health-score', healthScoreRouter);

export default router;
