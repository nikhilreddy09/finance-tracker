import mongoose from 'mongoose';
import { TransactionType, PaymentMethod } from '@finance/shared/enums';

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: Object.values(TransactionType), required: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD', maxlength: 3 },
    date: { type: Date, required: true, default: Date.now },
    description: { type: String, trim: true, maxlength: 200 },
    merchant: { type: String, trim: true, maxlength: 100 },
    notes: { type: String, maxlength: 1000 },
    tags: [{ type: String, maxlength: 50 }],
    paymentMethod: { type: String, enum: [...Object.values(PaymentMethod), null] },
    account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    toAccount: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    attachments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Upload' }],
    isRecurring: { type: Boolean, default: false },
    recurringId: { type: mongoose.Schema.Types.ObjectId, ref: 'Recurring' },
    isDuplicate: { type: Boolean, default: false },
  },
  { timestamps: true },
);

transactionSchema.index({ account: 1, date: -1 });
transactionSchema.index({ date: -1 });
transactionSchema.index({ category: 1, date: -1 });
transactionSchema.index({ type: 1, date: -1 });
transactionSchema.index({ tags: 1 });

export const Transaction = mongoose.model('Transaction', transactionSchema);
