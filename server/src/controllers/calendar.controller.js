import dayjs from 'dayjs';
import { Bill } from '../models/Bill.model.js';
import { Recurring } from '../models/Recurring.model.js';
import { SavingsGoal } from '../models/SavingsGoal.model.js';
import { sendSuccess } from '../utils/response.js';

export const getCalendarEvents = async (req, res) => {
  const start = req.query.start ? new Date(req.query.start) : dayjs().startOf('month').toDate();
  const end = req.query.end ? new Date(req.query.end) : dayjs().endOf('month').toDate();
  const userId = req.user._id;

  const [bills, recurring, goals] = await Promise.all([
    Bill.find({ user: userId, dueDate: { $gte: start, $lte: end } }).populate('category', 'name color'),
    Recurring.find({ user: userId, nextRunDate: { $gte: start, $lte: end }, isActive: true }).populate('category', 'name color'),
    SavingsGoal.find({ user: userId, targetDate: { $gte: start, $lte: end }, isCompleted: false }),
  ]);

  const events = [
    ...bills.map((b) => ({ id: b._id, type: 'bill', title: b.name, date: b.dueDate, amount: b.amount, status: b.status, color: b.category?.color ?? '#ef4444' })),
    ...recurring.map((r) => ({ id: r._id, type: 'recurring', title: r.description, date: r.nextRunDate, amount: r.amount, txType: r.type, color: r.category?.color ?? '#3b82f6' })),
    ...goals.map((g) => ({ id: g._id, type: 'goal', title: g.name, date: g.targetDate, amount: g.targetAmount, color: g.color })),
  ].sort((a, b) => new Date(a.date) - new Date(b.date));

  sendSuccess(res, events);
};
