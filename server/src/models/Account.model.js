import mongoose from 'mongoose';
import { AccountType } from '@finance/shared/enums';

const accountSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    institution: { type: String, trim: true, maxlength: 100 },
    type: { type: String, enum: Object.values(AccountType), required: true },
    balance: { type: Number, default: 0 },
    currency: { type: String, default: 'USD', maxlength: 3 },
    color: { type: String, default: '#3b82f6', maxlength: 7 },
    icon: { type: String, default: 'wallet', maxlength: 50 },
    notes: { type: String, maxlength: 500 },
    isActive: { type: Boolean, default: true },
    includeInNetWorth: { type: Boolean, default: true },
  },
  { timestamps: true },
);

accountSchema.index({ type: 1, isActive: 1 });

export const Account = mongoose.model('Account', accountSchema);
