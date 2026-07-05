import mongoose from 'mongoose';
import { LiabilityType } from '@finance/shared/enums';

const liabilitySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    type: { type: String, enum: Object.values(LiabilityType), required: true },
    originalBalance: { type: Number, required: true, min: 0 },
    currentBalance: { type: Number, required: true, min: 0 },
    interestRate: { type: Number, default: 0, min: 0, max: 100 },
    monthlyPayment: { type: Number, default: 0, min: 0 },
    startDate: { type: Date },
    endDate: { type: Date },
    account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
    notes: { type: String, maxlength: 500 },
    currency: { type: String, default: 'USD', maxlength: 3 },
  },
  { timestamps: true },
);

liabilitySchema.virtual('paidOff').get(function () {
  return this.originalBalance - this.currentBalance;
});

liabilitySchema.virtual('payoffPercent').get(function () {
  if (!this.originalBalance) return 0;
  return ((this.originalBalance - this.currentBalance) / this.originalBalance) * 100;
});

liabilitySchema.index({ type: 1 });
liabilitySchema.set('toJSON', { virtuals: true });

export const Liability = mongoose.model('Liability', liabilitySchema);
