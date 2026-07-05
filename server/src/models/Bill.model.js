import mongoose from 'mongoose';
import { RecurringFrequency, BillStatus } from '@finance/shared/enums';

const billSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    amount: { type: Number, required: true, min: 0 },
    dueDate: { type: Date, required: true },
    status: { type: String, enum: Object.values(BillStatus), default: BillStatus.PENDING },
    isRecurring: { type: Boolean, default: false },
    frequency: { type: String, enum: [...Object.values(RecurringFrequency), null] },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
    reminderDays: { type: Number, default: 3, min: 0, max: 30 },
    notes: { type: String, maxlength: 500 },
    paidDate: { type: Date },
    nextDueDate: { type: Date },
    autoPay: { type: Boolean, default: false },
    currency: { type: String, default: 'USD', maxlength: 3 },
  },
  { timestamps: true },
);

billSchema.index({ dueDate: 1, status: 1 });
billSchema.index({ isRecurring: 1, nextDueDate: 1 });

export const Bill = mongoose.model('Bill', billSchema);
