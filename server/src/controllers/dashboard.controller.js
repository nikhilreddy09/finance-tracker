import dayjs from 'dayjs';
import mongoose from 'mongoose';
import { Transaction } from '../models/Transaction.model.js';
import { Account } from '../models/Account.model.js';
import { Budget } from '../models/Budget.model.js';
import { Bill } from '../models/Bill.model.js';
import { SavingsGoal } from '../models/SavingsGoal.model.js';
import { Investment } from '../models/Investment.model.js';
import { Asset } from '../models/Asset.model.js';
import { Liability } from '../models/Liability.model.js';
import { Notification } from '../models/Notification.model.js';
import { sendSuccess } from '../utils/response.js';
import { TransactionType, BillStatus } from '@finance/shared/enums';

export const getDashboard = async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id);
  const now = dayjs();
  const monthStart = now.startOf('month').toDate();
  const monthEnd = now.endOf('month').toDate();
  const prevMonthStart = now.subtract(1, 'month').startOf('month').toDate();
  const prevMonthEnd = now.subtract(1, 'month').endOf('month').toDate();

  const [
    accounts,
    monthlyTx,
    prevMonthTx,
    upcomingBills,
    recentTransactions,
    goals,
    investments,
    assets,
    liabilities,
    unreadCount,
    budgets,
  ] = await Promise.all([
    Account.find({ user: userId, isActive: true }),
    Transaction.aggregate([
      { $match: { user: userId, date: { $gte: monthStart, $lte: monthEnd } } },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
    Transaction.aggregate([
      { $match: { user: userId, date: { $gte: prevMonthStart, $lte: prevMonthEnd } } },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
    Bill.find({ user: userId, dueDate: { $gte: now.toDate(), $lte: now.add(30, 'day').toDate() }, status: BillStatus.PENDING })
      .sort({ dueDate: 1 }).limit(5).populate('category', 'name color icon'),
    Transaction.find({ user: userId }).sort({ date: -1 }).limit(10)
      .populate('account', 'name color icon')
      .populate('category', 'name color icon'),
    SavingsGoal.find({ user: userId, isCompleted: false }).sort({ targetDate: 1 }),
    Investment.find({ user: userId }),
    Asset.find({ user: userId }),
    Liability.find({ user: userId }),
    Notification.countDocuments({ user: userId, isRead: false }),
    Budget.find({ user: userId, isActive: true }).populate('category', 'name color'),
  ]);

  const toMap = (arr) => Object.fromEntries(arr.map((x) => [x._id, x.total]));
  const currMonth = toMap(monthlyTx);
  const prevMonth = toMap(prevMonthTx);

  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0);
  const totalAssets = assets.reduce((s, a) => s + a.currentValue, 0);
  const totalLiabilities = liabilities.reduce((s, l) => s + l.currentBalance, 0);
  const totalInvestments = investments.reduce((s, i) => s + i.currentValue, 0);
  const netWorth = totalBalance + totalAssets + totalInvestments - totalLiabilities;

  const monthIncome = currMonth[TransactionType.INCOME] ?? 0;
  const monthExpense = currMonth[TransactionType.EXPENSE] ?? 0;
  const prevIncome = prevMonth[TransactionType.INCOME] ?? 0;
  const prevExpense = prevMonth[TransactionType.EXPENSE] ?? 0;

  sendSuccess(res, {
    totalBalance,
    netWorth,
    totalAssets: totalAssets + totalInvestments,
    totalLiabilities,
    totalInvestments,
    monthIncome,
    monthExpense,
    monthSavings: monthIncome - monthExpense,
    cashFlow: monthIncome - monthExpense,
    prevMonthIncome: prevIncome,
    prevMonthExpense: prevExpense,
    accounts,
    upcomingBills,
    recentTransactions,
    savingsGoals: goals,
    budgets,
    unreadNotifications: unreadCount,
  });
};
