import cron from 'node-cron';
import dayjs from 'dayjs';
import { Recurring } from '../models/Recurring.model.js';
import { Transaction } from '../models/Transaction.model.js';
import { Account } from '../models/Account.model.js';
import { logger } from '../config/logger.js';
import { calcNextRunDate } from '../controllers/recurring.controller.js';
import { TransactionType } from '@finance/shared/enums';

const processRecurring = async () => {
  const now = new Date();
  const due = await Recurring.find({ isActive: true, nextRunDate: { $lte: now } });
  if (!due.length) return;

  logger.info(`Processing ${due.length} recurring transactions`);

  for (const rule of due) {
    try {
      await Transaction.create({
        type: rule.type,
        amount: rule.amount,
        description: rule.description,
        category: rule.category,
        account: rule.account,
        toAccount: rule.toAccount,
        paymentMethod: rule.paymentMethod,
        tags: rule.tags,
        date: now,
        isRecurring: true,
        recurringId: rule._id,
        currency: rule.currency,
      });

      if (rule.type === TransactionType.INCOME) {
        await Account.findByIdAndUpdate(rule.account, { $inc: { balance: rule.amount } });
      } else if (rule.type === TransactionType.EXPENSE) {
        await Account.findByIdAndUpdate(rule.account, { $inc: { balance: -rule.amount } });
      }

      rule.lastRunDate = now;
      rule.nextRunDate = calcNextRunDate(now, rule.frequency);
      if (rule.endDate && rule.nextRunDate > rule.endDate) rule.isActive = false;
      await rule.save();
    } catch (err) {
      logger.error({ err, ruleId: rule._id }, 'Failed to process recurring transaction');
    }
  }
};

export const startRecurringJob = () => {
  cron.schedule('0 6 * * *', processRecurring);
  logger.info('Recurring transactions job scheduled (daily at 6am)');
};
