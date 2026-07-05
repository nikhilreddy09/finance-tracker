import dayjs from 'dayjs';
import mongoose from 'mongoose';
import { Transaction } from '../models/Transaction.model.js';
import { Budget } from '../models/Budget.model.js';
import { Asset } from '../models/Asset.model.js';
import { Liability } from '../models/Liability.model.js';
import { Investment } from '../models/Investment.model.js';
import { Account } from '../models/Account.model.js';
import { sendSuccess } from '../utils/response.js';
import { TransactionType } from '@finance/shared/enums';

const parseRange = (req) => {
  const months = Number(req.query.months ?? 6);
  const end = dayjs().endOf('month').toDate();
  const start = dayjs().subtract(months - 1, 'month').startOf('month').toDate();
  return { start, end, months };
};

export const getOverview = async (req, res) => {
  const { start, end } = parseRange(req);
  const userId = new mongoose.Types.ObjectId(req.user._id);
  const result = await Transaction.aggregate([
    { $match: { user: userId, date: { $gte: start, $lte: end } } },
    { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
  ]);
  sendSuccess(res, result);
};

export const getSpendingByCategory = async (req, res) => {
  const { start, end } = parseRange(req);
  const userId = new mongoose.Types.ObjectId(req.user._id);
  const result = await Transaction.aggregate([
    { $match: { user: userId, type: TransactionType.EXPENSE, date: { $gte: start, $lte: end } } },
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
    { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
    { $sort: { total: -1 } },
  ]);
  sendSuccess(res, result);
};

export const getCashFlow = async (req, res) => {
  const { start, end } = parseRange(req);
  const userId = new mongoose.Types.ObjectId(req.user._id);
  const result = await Transaction.aggregate([
    { $match: { user: userId, date: { $gte: start, $lte: end }, type: { $ne: TransactionType.TRANSFER } } },
    {
      $group: {
        _id: { year: { $year: '$date' }, month: { $month: '$date' }, type: '$type' },
        total: { $sum: '$amount' },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);
  sendSuccess(res, result);
};

export const getNetWorthHistory = async (req, res) => {
  const userId = req.user._id;
  const [accounts, assets, liabilities, investments] = await Promise.all([
    Account.find({ user: userId, isActive: true }),
    Asset.find({ user: userId }),
    Liability.find({ user: userId }),
    Investment.find({ user: userId }),
  ]);
  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0);
  const totalAssets = assets.reduce((s, a) => s + a.currentValue, 0);
  const totalLiabilities = liabilities.reduce((s, l) => s + l.currentBalance, 0);
  const totalInvestments = investments.reduce((s, i) => s + i.currentValue, 0);
  sendSuccess(res, {
    current: { totalBalance, totalAssets, totalLiabilities, totalInvestments, netWorth: totalBalance + totalAssets + totalInvestments - totalLiabilities },
  });
};

export const getIncomeVsExpense = async (req, res) => {
  const { start, end } = parseRange(req);
  const userId = new mongoose.Types.ObjectId(req.user._id);
  const result = await Transaction.aggregate([
    { $match: { user: userId, type: { $in: [TransactionType.INCOME, TransactionType.EXPENSE] }, date: { $gte: start, $lte: end } } },
    { $group: { _id: { month: { $month: '$date' }, year: { $year: '$date' }, type: '$type' }, total: { $sum: '$amount' } } },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);
  sendSuccess(res, result);
};

export const getBudgetUsage = async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id);
  const budgets = await Budget.find({ user: userId, isActive: true }).populate('category', 'name color icon');
  const now = dayjs();
  const start = now.startOf('month').toDate();
  const end = now.endOf('month').toDate();

  const results = await Promise.all(
    budgets.map(async (b) => {
      const filter = { user: userId, type: TransactionType.EXPENSE, date: { $gte: start, $lte: end } };
      if (b.category) filter.category = b.category._id;
      const [agg] = await Transaction.aggregate([{ $match: filter }, { $group: { _id: null, total: { $sum: '$amount' } } }]);
      const spent = agg?.total ?? 0;
      return { ...b.toJSON(), spent, remaining: Math.max(0, b.amount - spent), percentUsed: b.amount ? (spent / b.amount) * 100 : 0 };
    }),
  );
  sendSuccess(res, results);
};
