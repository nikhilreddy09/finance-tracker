import dayjs from 'dayjs';
import { Recurring } from '../models/Recurring.model.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response.js';
import { RecurringFrequency } from '@finance/shared/enums';

export const calcNextRunDate = (from, frequency) => {
  const d = dayjs(from);
  const map = {
    [RecurringFrequency.DAILY]: d.add(1, 'day'),
    [RecurringFrequency.WEEKLY]: d.add(1, 'week'),
    [RecurringFrequency.BIWEEKLY]: d.add(2, 'week'),
    [RecurringFrequency.MONTHLY]: d.add(1, 'month'),
    [RecurringFrequency.QUARTERLY]: d.add(3, 'month'),
    [RecurringFrequency.YEARLY]: d.add(1, 'year'),
  };
  return map[frequency]?.toDate() ?? d.add(1, 'month').toDate();
};

export const listRecurring = async (req, res) => {
  const rules = await Recurring.find({ user: req.user._id }).populate('category', 'name color icon').populate('account', 'name').sort({ nextRunDate: 1 });
  sendSuccess(res, rules);
};

export const createRecurring = async (req, res) => {
  const nextRunDate = calcNextRunDate(req.body.startDate, req.body.frequency);
  const rule = await Recurring.create({ ...req.body, user: req.user._id, nextRunDate });
  sendCreated(res, rule);
};

export const getRecurring = async (req, res) => {
  const rule = await Recurring.findOne({ _id: req.params.id, user: req.user._id }).populate('category').populate('account', 'name');
  if (!rule) throw AppError.notFound('Recurring rule');
  sendSuccess(res, rule);
};

export const updateRecurring = async (req, res) => {
  const rule = await Recurring.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true },
  );
  if (!rule) throw AppError.notFound('Recurring rule');
  sendSuccess(res, rule);
};

export const deleteRecurring = async (req, res) => {
  if (!await Recurring.findOneAndDelete({ _id: req.params.id, user: req.user._id })) throw AppError.notFound('Recurring rule');
  sendNoContent(res);
};

export const toggleRecurring = async (req, res) => {
  const rule = await Recurring.findOne({ _id: req.params.id, user: req.user._id });
  if (!rule) throw AppError.notFound('Recurring rule');
  rule.isActive = !rule.isActive;
  await rule.save();
  sendSuccess(res, rule);
};
