import cron from 'node-cron';
import dayjs from 'dayjs';
import { Bill } from '../models/Bill.model.js';
import { Notification } from '../models/Notification.model.js';
import { logger } from '../config/logger.js';
import { BillStatus, NotificationType } from '@finance/shared/enums';

const checkBillReminders = async () => {
  const today = dayjs().startOf('day');
  const bills = await Bill.find({ status: BillStatus.PENDING });

  for (const bill of bills) {
    const daysUntilDue = dayjs(bill.dueDate).diff(today, 'day');

    if (daysUntilDue < 0) {
      await Bill.findByIdAndUpdate(bill._id, { status: BillStatus.OVERDUE });
    } else if (daysUntilDue <= bill.reminderDays) {
      const existing = await Notification.findOne({ relatedId: bill._id, relatedModel: 'Bill', createdAt: { $gte: today.toDate() } });
      if (!existing) {
        await Notification.create({
          type: NotificationType.BILL_DUE,
          title: daysUntilDue === 0 ? `${bill.name} is due today!` : `${bill.name} due in ${daysUntilDue} day${daysUntilDue !== 1 ? 's' : ''}`,
          message: `Amount: $${bill.amount}`,
          priority: daysUntilDue <= 1 ? 'high' : 'medium',
          relatedModel: 'Bill',
          relatedId: bill._id,
        });
      }
    }
  }
};

export const startBillReminderJob = () => {
  cron.schedule('0 8 * * *', checkBillReminders);
  logger.info('Bill reminder job scheduled (daily at 8am)');
};
