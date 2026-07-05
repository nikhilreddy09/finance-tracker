import dayjs from 'dayjs';
import mongoose from 'mongoose';
import { Transaction } from '../models/Transaction.model.js';
import { Account } from '../models/Account.model.js';
import { Liability } from '../models/Liability.model.js';
import { SavingsGoal } from '../models/SavingsGoal.model.js';
import { Investment } from '../models/Investment.model.js';
import { Budget } from '../models/Budget.model.js';
import { sendSuccess } from '../utils/response.js';
import { TransactionType } from '@finance/shared/enums';

export const getHealthScore = async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id);
  const now = dayjs();
  const start = now.startOf('month').toDate();
  const end = now.endOf('month').toDate();

  const [txAgg, accounts, liabilities, goals, investments, budgets] = await Promise.all([
    Transaction.aggregate([
      { $match: { user: userId, date: { $gte: start, $lte: end }, type: { $ne: TransactionType.TRANSFER } } },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
    Account.find({ user: userId, isActive: true }),
    Liability.find({ user: userId }),
    SavingsGoal.find({ user: userId, isCompleted: false }),
    Investment.find({ user: userId }),
    Budget.find({ user: userId, isActive: true }),
  ]);

  const incomeMap = Object.fromEntries(txAgg.map((x) => [x._id, x.total]));
  const monthIncome = incomeMap[TransactionType.INCOME] ?? 0;
  const monthExpense = incomeMap[TransactionType.EXPENSE] ?? 0;

  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0);
  const totalDebt = liabilities.reduce((s, l) => s + l.currentBalance, 0);
  const monthlyDebt = liabilities.reduce((s, l) => s + l.monthlyPayment, 0);
  const totalInvestments = investments.reduce((s, i) => s + i.currentValue, 0);

  const savingsRate = monthIncome > 0 ? ((monthIncome - monthExpense) / monthIncome) * 100 : 0;
  const dti = monthIncome > 0 ? (monthlyDebt / monthIncome) * 100 : 100;
  const emergencyFundMonths = monthExpense > 0 ? totalBalance / monthExpense : 0;
  const hasEmergencyFund = emergencyFundMonths >= 3;

  const scores = {
    savingsRate: Math.min(25, (savingsRate / 20) * 25),
    debtToIncome: Math.min(25, Math.max(0, 25 - (dti / 36) * 25)),
    emergencyFund: hasEmergencyFund ? 25 : (emergencyFundMonths / 3) * 25,
    investments: totalInvestments > 0 ? Math.min(25, (totalInvestments / (monthIncome * 12)) * 25) : 0,
  };

  const totalScore = Math.round(Object.values(scores).reduce((s, v) => s + v, 0));

  const recommendations = [];
  if (savingsRate < 20) recommendations.push('Aim to save at least 20% of your monthly income.');
  if (dti > 36) recommendations.push('High debt-to-income ratio. Consider paying down debt faster.');
  if (!hasEmergencyFund) recommendations.push(`Build your emergency fund to ${Math.ceil(3 - emergencyFundMonths)} more months of expenses.`);
  if (totalInvestments === 0) recommendations.push('Start investing to grow your long-term wealth.');

  sendSuccess(res, { score: totalScore, breakdown: scores, metrics: { savingsRate, dti, emergencyFundMonths, totalInvestments }, recommendations });
};
