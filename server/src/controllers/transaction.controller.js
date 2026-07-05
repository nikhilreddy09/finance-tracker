import { Transaction } from '../models/Transaction.model.js';
import { Account } from '../models/Account.model.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response.js';
import { parsePagination, buildPaginationMeta, paginatedResponse } from '../utils/pagination.js';
import { TransactionType } from '@finance/shared/enums';

const adjustAccountBalance = async (accountId, userId, amount, type) => {
  const account = await Account.findOne({ _id: accountId, user: userId });
  if (!account) return;
  if (type === TransactionType.INCOME) account.balance += amount;
  if (type === TransactionType.EXPENSE) account.balance -= amount;
  await account.save();
};

export const listTransactions = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { user: req.user._id };

  if (req.query.type) filter.type = req.query.type;
  if (req.query.account) filter.account = req.query.account;
  if (req.query.category) filter.category = req.query.category;
  if (req.query.tags) filter.tags = { $in: req.query.tags.split(',') };
  if (req.query.search) {
    const re = new RegExp(req.query.search, 'i');
    filter.$or = [{ description: re }, { merchant: re }, { notes: re }];
  }
  if (req.query.startDate || req.query.endDate) {
    filter.date = {};
    if (req.query.startDate) filter.date.$gte = new Date(req.query.startDate);
    if (req.query.endDate) filter.date.$lte = new Date(req.query.endDate);
  }
  if (req.query.minAmount || req.query.maxAmount) {
    filter.amount = {};
    if (req.query.minAmount) filter.amount.$gte = Number(req.query.minAmount);
    if (req.query.maxAmount) filter.amount.$lte = Number(req.query.maxAmount);
  }

  const sortField = req.query.sortBy ?? 'date';
  const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

  const [total, data] = await Promise.all([
    Transaction.countDocuments(filter),
    Transaction.find(filter)
      .populate('account', 'name color icon')
      .populate('toAccount', 'name color icon')
      .populate('category', 'name color icon')
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(limit),
  ]);

  paginatedResponse(res, data, buildPaginationMeta(total, page, limit));
};

export const createTransaction = async (req, res) => {
  const transaction = await Transaction.create({ ...req.body, user: req.user._id });
  await adjustAccountBalance(req.body.account, req.user._id, req.body.amount, req.body.type);
  const populated = await transaction.populate([
    { path: 'account', select: 'name color icon' },
    { path: 'category', select: 'name color icon' },
  ]);
  sendCreated(res, populated);
};

export const getTransaction = async (req, res) => {
  const tx = await Transaction.findOne({ _id: req.params.id, user: req.user._id })
    .populate('account', 'name color icon type')
    .populate('toAccount', 'name color icon')
    .populate('category', 'name color icon type');
  if (!tx) throw AppError.notFound('Transaction');
  sendSuccess(res, tx);
};

export const updateTransaction = async (req, res) => {
  const tx = await Transaction.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true },
  )
    .populate('account', 'name color icon')
    .populate('category', 'name color icon');
  if (!tx) throw AppError.notFound('Transaction');
  sendSuccess(res, tx);
};

export const deleteTransaction = async (req, res) => {
  const tx = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!tx) throw AppError.notFound('Transaction');
  sendNoContent(res);
};

export const duplicateTransaction = async (req, res) => {
  const original = await Transaction.findOne({ _id: req.params.id, user: req.user._id });
  if (!original) throw AppError.notFound('Transaction');
  const { _id, createdAt, updatedAt, ...data } = original.toObject();
  const duplicate = await Transaction.create({ ...data, date: new Date(), isDuplicate: true });
  sendCreated(res, duplicate);
};

export const bulkAction = async (req, res) => {
  const { action, ids, update } = req.body;
  if (!ids?.length) throw AppError.badRequest('No IDs provided');
  const userFilter = { _id: { $in: ids }, user: req.user._id };

  if (action === 'delete') {
    const result = await Transaction.deleteMany(userFilter);
    sendSuccess(res, { deleted: result.deletedCount });
  } else if (action === 'update' && update) {
    const result = await Transaction.updateMany(userFilter, update);
    sendSuccess(res, { modified: result.modifiedCount });
  } else {
    throw AppError.badRequest('Invalid bulk action');
  }
};
