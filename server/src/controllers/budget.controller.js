import dayjs from 'dayjs';
import { Budget } from '../models/Budget.model.js';
import { Transaction } from '../models/Transaction.model.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response.js';
import { TransactionType } from '@finance/shared/enums';

const attachSpent = async (budget) => {
  const start = budget.startDate;
  const end = budget.endDate ?? dayjs().endOf('month').toDate();
  const filter = {
    type: TransactionType.EXPENSE,
    date: { $gte: start, $lte: end },
  };
  if (budget.category) filter.category = budget.category;
  const result = await Transaction.aggregate([
    { $match: filter },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  const spent = result[0]?.total ?? 0;
  return { ...budget.toJSON(), spent, remaining: Math.max(0, budget.amount - spent), percentUsed: budget.amount ? (spent / budget.amount) * 100 : 0 };
};

export const listBudgets = async (_req, res) => {
  const budgets = await Budget.find({ isActive: true }).populate('category', 'name color icon').sort({ createdAt: -1 });
  const withSpent = await Promise.all(budgets.map(attachSpent));
  sendSuccess(res, withSpent);
};

export const createBudget = async (req, res) => {
  const budget = await Budget.create(req.body);
  sendCreated(res, await attachSpent(budget));
};

export const getBudget = async (req, res) => {
  const budget = await Budget.findById(req.params.id).populate('category', 'name color icon');
  if (!budget) throw AppError.notFound('Budget');
  sendSuccess(res, await attachSpent(budget));
};

export const updateBudget = async (req, res) => {
  const budget = await Budget.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('category', 'name color icon');
  if (!budget) throw AppError.notFound('Budget');
  sendSuccess(res, await attachSpent(budget));
};

export const deleteBudget = async (req, res) => {
  const budget = await Budget.findByIdAndDelete(req.params.id);
  if (!budget) throw AppError.notFound('Budget');
  sendNoContent(res);
};
