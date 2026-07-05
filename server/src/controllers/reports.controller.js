import dayjs from 'dayjs';
import mongoose from 'mongoose';
import { Transaction } from '../models/Transaction.model.js';
import { sendSuccess } from '../utils/response.js';
import { AppError } from '../utils/AppError.js';
import { TransactionType } from '@finance/shared/enums';

export const getReport = async (req, res) => {
  const { type = 'monthly', startDate, endDate } = req.query;
  const start = startDate ? new Date(startDate) : dayjs().startOf('month').toDate();
  const end = endDate ? new Date(endDate) : dayjs().endOf('month').toDate();
  const userId = new mongoose.Types.ObjectId(req.user._id);

  const [income, expenses, byCategory] = await Promise.all([
    Transaction.aggregate([{ $match: { user: userId, type: TransactionType.INCOME, date: { $gte: start, $lte: end } } }, { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
    Transaction.aggregate([{ $match: { user: userId, type: TransactionType.EXPENSE, date: { $gte: start, $lte: end } } }, { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
    Transaction.aggregate([
      { $match: { user: userId, type: TransactionType.EXPENSE, date: { $gte: start, $lte: end } } },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
      { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
      { $sort: { total: -1 } },
    ]),
  ]);

  sendSuccess(res, {
    period: { start, end, type },
    income: income[0] ?? { total: 0, count: 0 },
    expenses: expenses[0] ?? { total: 0, count: 0 },
    netSavings: (income[0]?.total ?? 0) - (expenses[0]?.total ?? 0),
    byCategory,
  });
};

export const exportReport = async (req, res) => {
  const { format = 'csv' } = req.query;
  if (!['csv', 'json'].includes(format)) throw AppError.badRequest('Supported formats: csv, json');

  const start = req.query.startDate ? new Date(req.query.startDate) : dayjs().startOf('month').toDate();
  const end = req.query.endDate ? new Date(req.query.endDate) : dayjs().endOf('month').toDate();

  const transactions = await Transaction.find({ user: req.user._id, date: { $gte: start, $lte: end } })
    .populate('account', 'name')
    .populate('category', 'name')
    .sort({ date: -1 });

  if (format === 'csv') {
    const header = 'Date,Type,Amount,Description,Merchant,Category,Account\n';
    const rows = transactions.map((t) =>
      [
        dayjs(t.date).format('YYYY-MM-DD'),
        t.type,
        t.amount,
        `"${(t.description ?? '').replace(/"/g, '""')}"`,
        `"${(t.merchant ?? '').replace(/"/g, '""')}"`,
        t.category?.name ?? '',
        t.account?.name ?? '',
      ].join(','),
    ).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="report.csv"');
    return res.send(header + rows);
  }

  res.json({ success: true, data: transactions });
};
