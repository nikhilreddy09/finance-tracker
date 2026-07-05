import mongoose from 'mongoose';
import { BudgetPeriod } from '@finance/shared/enums';

const budgetSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    period: { type: String, enum: Object.values(BudgetPeriod), required: true },
    amount: { type: Number, required: true, min: 0 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    alertThreshold: { type: Number, default: 80, min: 0, max: 100 },
    isActive: { type: Boolean, default: true },
    currency: { type: String, default: 'USD', maxlength: 3 },
  },
  { timestamps: true },
);

budgetSchema.index({ isActive: 1, period: 1 });
budgetSchema.index({ category: 1, isActive: 1 });

export const Budget = mongoose.model('Budget', budgetSchema);
