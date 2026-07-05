import { Transaction } from '../models/Transaction.model.js';
import { Account } from '../models/Account.model.js';
import { Bill } from '../models/Bill.model.js';
import { Investment } from '../models/Investment.model.js';
import { SavingsGoal } from '../models/SavingsGoal.model.js';
import { Asset } from '../models/Asset.model.js';
import { Category } from '../models/Category.model.js';
import { sendSuccess } from '../utils/response.js';
import { AppError } from '../utils/AppError.js';

export const globalSearch = async (req, res) => {
  const q = req.query.q?.trim();
  if (!q || q.length < 2) throw AppError.badRequest('Query must be at least 2 characters');
  const re = new RegExp(q, 'i');
  const limit = 5;
  const userId = req.user._id;

  const [transactions, accounts, bills, investments, goals, assets, categories] = await Promise.all([
    Transaction.find({ user: userId, $or: [{ description: re }, { merchant: re }, { notes: re }] }).limit(limit).populate('account', 'name').populate('category', 'name color'),
    Account.find({ user: userId, name: re, isActive: true }).limit(limit),
    Bill.find({ user: userId, name: re }).limit(limit),
    Investment.find({ user: userId, $or: [{ name: re }, { symbol: re }] }).limit(limit),
    SavingsGoal.find({ user: userId, name: re }).limit(limit),
    Asset.find({ user: userId, name: re }).limit(limit),
    Category.find({ user: userId, name: re, isArchived: false }).limit(limit),
  ]);

  sendSuccess(res, { transactions, accounts, bills, investments, goals, assets, categories });
};
