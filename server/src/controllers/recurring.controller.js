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

export const listRecurring = async (_req, res) => {
  const rules = await Recurring.find().populate('category', 'name color icon').populate('account', 'name').sort({ nextRunDate: 1 });
  sendSuccess(res, rules);
};

export const createRecurring = async (req, res) => {
  const nextRunDate = calcNextRunDate(req.body.startDate, req.body.frequency);
  const rule = await Recurring.create({ ...req.body, nextRunDate });
  sendCreated(res, rule);
};

export const getRecurring = async (req, res) => {
  const rule = await Recurring.findById(req.params.id).populate('category').populate('account', 'name');
  if (!rule) throw AppError.notFound('Recurring rule');
  sendSuccess(res, rule);
};

export const updateRecurring = async (req, res) => {
  const rule = await Recurring.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!rule) throw AppError.notFound('Recurring rule');
  sendSuccess(res, rule);
};

export const deleteRecurring = async (req, res) => {
  if (!await Recurring.findByIdAndDelete(req.params.id)) throw AppError.notFound('Recurring rule');
  sendNoContent(res);
};

export const toggleRecurring = async (req, res) => {
  const rule = await Recurring.findById(req.params.id);
  if (!rule) throw AppError.notFound('Recurring rule');
  rule.isActive = !rule.isActive;
  await rule.save();
  sendSuccess(res, rule);
};
