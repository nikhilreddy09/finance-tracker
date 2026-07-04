import { Account } from '../models/Account.model.js';
import { Transaction } from '../models/Transaction.model.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response.js';
import { TransactionType } from '@finance/shared/enums';

export const listAccounts = async (_req, res) => {
  const accounts = await Account.find({ isActive: true }).sort({ createdAt: 1 });
  sendSuccess(res, accounts);
};

export const createAccount = async (req, res) => {
  const account = await Account.create(req.body);
  sendCreated(res, account);
};

export const getAccount = async (req, res) => {
  const account = await Account.findById(req.params.id);
  if (!account) throw AppError.notFound('Account');
  sendSuccess(res, account);
};

export const updateAccount = async (req, res) => {
  const account = await Account.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!account) throw AppError.notFound('Account');
  sendSuccess(res, account);
};

export const deleteAccount = async (req, res) => {
  const account = await Account.findById(req.params.id);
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
  const [from, to] = await Promise.all([
    Account.findById(fromAccount),
    Account.findById(toAccount),
  ]);
  if (!from) throw AppError.notFound('Source account');
  if (!to) throw AppError.notFound('Destination account');
  if (from.balance < amount) throw AppError.badRequest('Insufficient balance');

  from.balance -= amount;
  to.balance += amount;

  const transaction = await Transaction.create({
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
