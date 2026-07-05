import mongoose from 'mongoose';

const notificationPrefsSchema = new mongoose.Schema(
  {
    billsDue: { type: Boolean, default: true },
    budgetAlerts: { type: Boolean, default: true },
    largeTransactions: { type: Boolean, default: true },
    lowBalance: { type: Boolean, default: true },
    goalMilestones: { type: Boolean, default: true },
    recurringTransactions: { type: Boolean, default: false },
    largeTransactionThreshold: { type: Number, default: 500 },
    lowBalanceThreshold: { type: Number, default: 100 },
  },
  { _id: false },
);

const dashboardWidgetSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    type: { type: String, required: true },
    position: { x: Number, y: Number, w: Number, h: Number },
    isVisible: { type: Boolean, default: true },
  },
  { _id: false },
);

const profileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    householdName: { type: String, required: true, trim: true, maxlength: 100 },
    currency: { type: String, default: 'USD', maxlength: 3 },
    locale: { type: String, default: 'en-US', maxlength: 10 },
    timezone: { type: String, default: 'America/New_York', maxlength: 60 },
    theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
    dateFormat: { type: String, default: 'MM/dd/yyyy', maxlength: 30 },
    notificationPreferences: { type: notificationPrefsSchema, default: () => ({}) },
    dashboardLayout: { type: [dashboardWidgetSchema], default: [] },
  },
  { timestamps: true },
);

export const Profile = mongoose.model('Profile', profileSchema);
