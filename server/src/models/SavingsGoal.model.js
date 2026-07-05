import mongoose from 'mongoose';

const milestoneSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true },
    reachedAt: { type: Date },
    label: { type: String, maxlength: 100 },
  },
  { _id: false },
);

const savingsGoalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    targetAmount: { type: Number, required: true, min: 0 },
    savedAmount: { type: Number, default: 0, min: 0 },
    targetDate: { type: Date },
    icon: { type: String, default: 'piggy-bank', maxlength: 50 },
    color: { type: String, default: '#22c55e', maxlength: 7 },
    account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
    notes: { type: String, maxlength: 500 },
    isCompleted: { type: Boolean, default: false },
    completedAt: { type: Date },
    milestones: [milestoneSchema],
    currency: { type: String, default: 'USD', maxlength: 3 },
  },
  { timestamps: true },
);

savingsGoalSchema.virtual('progress').get(function () {
  if (!this.targetAmount) return 0;
  return Math.min(100, (this.savedAmount / this.targetAmount) * 100);
});

savingsGoalSchema.set('toJSON', { virtuals: true });

export const SavingsGoal = mongoose.model('SavingsGoal', savingsGoalSchema);
