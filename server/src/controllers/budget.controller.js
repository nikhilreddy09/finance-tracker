import dayjs from 'dayjs';
import { Budget } from '../models/Budget.model.js';
import { Transaction } from '../models/Transaction.model.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response.js';
import { TransactionType } from '@finance/shared/enums';

const attachSpent = async (budget, userId) => {
  const start = budget.startDate;
  const end = budget.endDate ?? dayjs().endOf('month').toDate();
  const filter = {
    user: userId,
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

export const listBudgets = async (req, res) => {
  const budgets = await Budget.find({ user: req.user._id, isActive: true }).populate('category', 'name color icon').sort({ createdAt: -1 });
  const withSpent = await Promise.all(budgets.map((b) => attachSpent(b, req.user._id)));
  sendSuccess(res, withSpent);
};

export const createBudget = async (req, res) => {
  const budget = await Budget.create({ ...req.body, user: req.user._id });
  sendCreated(res, await attachSpent(budget, req.user._id));
};

export const getBudget = async (req, res) => {
  const budget = await Budget.findOne({ _id: req.params.id, user: req.user._id }).populate('category', 'name color icon');
  if (!budget) throw AppError.notFound('Budget');
  sendSuccess(res, await attachSpent(budget, req.user._id));
};

export const updateBudget = async (req, res) => {
  const budget = await Budget.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true },
  ).populate('category', 'name color icon');
  if (!budget) throw AppError.notFound('Budget');
  sendSuccess(res, await attachSpent(budget, req.user._id));
};

export const deleteBudget = async (req, res) => {
  const budget = await Budget.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!budget) throw AppError.notFound('Budget');
  sendNoContent(res);
};
