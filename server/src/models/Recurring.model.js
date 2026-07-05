import mongoose from 'mongoose';
import { TransactionType, RecurringFrequency, PaymentMethod } from '@finance/shared/enums';

const recurringSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: Object.values(TransactionType), required: true },
    amount: { type: Number, required: true, min: 0 },
    description: { type: String, required: true, trim: true, maxlength: 200 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    toAccount: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
    paymentMethod: { type: String, enum: [...Object.values(PaymentMethod), null] },
    frequency: { type: String, enum: Object.values(RecurringFrequency), required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    nextRunDate: { type: Date, required: true },
    lastRunDate: { type: Date },
    isActive: { type: Boolean, default: true },
    notes: { type: String, maxlength: 500 },
    currency: { type: String, default: 'USD', maxlength: 3 },
    tags: [{ type: String, maxlength: 50 }],
  },
  { timestamps: true },
);

recurringSchema.index({ isActive: 1, nextRunDate: 1 });

export const Recurring = mongoose.model('Recurring', recurringSchema);
