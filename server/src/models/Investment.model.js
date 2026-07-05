import mongoose from 'mongoose';
import { InvestmentType } from '@finance/shared/enums';

const historyEntrySchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    value: { type: Number, required: true },
    quantity: { type: Number },
  },
  { _id: false },
);

const investmentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: Object.values(InvestmentType), required: true },
    symbol: { type: String, trim: true, uppercase: true, maxlength: 20 },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    quantity: { type: Number, required: true, min: 0 },
    purchasePrice: { type: Number, required: true, min: 0 },
    currentValue: { type: Number, required: true, min: 0 },
    purchaseDate: { type: Date, required: true },
    account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
    currency: { type: String, default: 'USD', maxlength: 3 },
    notes: { type: String, maxlength: 500 },
    history: [historyEntrySchema],
  },
  { timestamps: true },
);

investmentSchema.virtual('totalCost').get(function () {
  return this.purchasePrice * this.quantity;
});

investmentSchema.virtual('gainLoss').get(function () {
  return this.currentValue - this.purchasePrice * this.quantity;
});

investmentSchema.virtual('gainLossPercent').get(function () {
  const cost = this.purchasePrice * this.quantity;
  if (!cost) return 0;
  return ((this.currentValue - cost) / cost) * 100;
});

investmentSchema.index({ type: 1 });
investmentSchema.set('toJSON', { virtuals: true });

export const Investment = mongoose.model('Investment', investmentSchema);
