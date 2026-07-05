import { Account } from '../models/Account.model.js';
import { Transaction } from '../models/Transaction.model.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response.js';
import { TransactionType } from '@finance/shared/enums';

export const listAccounts = async (req, res) => {
  const accounts = await Account.find({ user: req.user._id, isActive: true }).sort({ createdAt: 1 });
  sendSuccess(res, accounts);
};

export const createAccount = async (req, res) => {
  const account = await Account.create({ ...req.body, user: req.user._id });
  sendCreated(res, account);
};

export const getAccount = async (req, res) => {
  const account = await Account.findOne({ _id: req.params.id, user: req.user._id });
  if (!account) throw AppError.notFound('Account');
  sendSuccess(res, account);
};

export const updateAccount = async (req, res) => {
  const account = await Account.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true },
  );
  if (!account) throw AppError.notFound('Account');
  sendSuccess(res, account);
};

export const deleteAccount = async (req, res) => {
  const account = await Account.findOne({ _id: req.params.id, user: req.user._id });
  if (!account) throw AppError.notFound('Account');
  account.isActive = false;
  await account.save();
  sendNoContent(res);
};

export const transferFunds = async (req, res) => {
  const { fromAccount, toAccount, amount, description, date } = req.body;
  if (!fromAccount || !toAccount || !amount) {
    throw AppError.badRequest('fromAccount, toAccount, and amount are required');
  }
  const userId = req.user._id;
  const [from, to] = await Promise.all([
    Account.findOne({ _id: fromAccount, user: userId }),
    Account.findOne({ _id: toAccount, user: userId }),
  ]);
  if (!from) throw AppError.notFound('Source account');
  if (!to) throw AppError.notFound('Destination account');
  if (from.balance < amount) throw AppError.badRequest('Insufficient balance');

  from.balance -= amount;
  to.balance += amount;

  const transaction = await Transaction.create({
    user: userId,
    type: TransactionType.TRANSFER,
    amount,
    account: fromAccount,
    toAccount,
    description: description ?? 'Transfer',
    date: date ?? new Date(),
  });

  await Promise.all([from.save(), to.save()]);
  sendCreated(res, { transaction, fromBalance: from.balance, toBalance: to.balance });
};
