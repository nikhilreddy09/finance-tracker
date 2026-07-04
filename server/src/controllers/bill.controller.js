import dayjs from 'dayjs';
import { Bill } from '../models/Bill.model.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response.js';
import { BillStatus, RecurringFrequency } from '@finance/shared/enums';

const calcNextDue = (current, frequency) => {
  const d = dayjs(current);
  const map = {
    [RecurringFrequency.DAILY]: d.add(1, 'day'),
    [RecurringFrequency.WEEKLY]: d.add(1, 'week'),
    [RecurringFrequency.BIWEEKLY]: d.add(2, 'week'),
    [RecurringFrequency.MONTHLY]: d.add(1, 'month'),
    [RecurringFrequency.QUARTERLY]: d.add(3, 'month'),
    [RecurringFrequency.YEARLY]: d.add(1, 'year'),
  };
  return map[frequency]?.toDate();
};

export const listBills = async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const bills = await Bill.find(filter).populate('category', 'name color icon').populate('account', 'name').sort({ dueDate: 1 });
  sendSuccess(res, bills);
};

export const createBill = async (req, res) => {
  const bill = await Bill.create(req.body);
  sendCreated(res, bill);
};

export const getBill = async (req, res) => {
  const bill = await Bill.findById(req.params.id).populate('category').populate('account', 'name');
  if (!bill) throw AppError.notFound('Bill');
  sendSuccess(res, bill);
};

export const updateBill = async (req, res) => {
  const bill = await Bill.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!bill) throw AppError.notFound('Bill');
  sendSuccess(res, bill);
};

export const deleteBill = async (req, res) => {
  const bill = await Bill.findByIdAndDelete(req.params.id);
  if (!bill) throw AppError.notFound('Bill');
  sendNoContent(res);
};

export const markPaid = async (req, res) => {
  const bill = await Bill.findById(req.params.id);
  if (!bill) throw AppError.notFound('Bill');
  bill.status = BillStatus.PAID;
  bill.paidDate = new Date();
  if (bill.isRecurring && bill.frequency) {
    bill.nextDueDate = calcNextDue(bill.dueDate, bill.frequency);
  }
  await bill.save();
  sendSuccess(res, bill);
};
