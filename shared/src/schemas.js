import { z } from 'zod';
import {
  AccountType, TransactionType, CategoryType, BudgetPeriod,
  RecurringFrequency, AssetType, LiabilityType, InvestmentType, PaymentMethod,
} from './enums.js';

const objectIdRegex = /^[a-f\d]{24}$/i;
export const zObjectId = z.string().regex(objectIdRegex, 'Invalid ID');
export const zPositiveMoney = z.number().min(0).finite();
export const zMoney = z.number().finite();

export const accountSchema = z.object({
  name: z.string().min(1).max(100),
  institution: z.string().max(100).optional(),
  type: z.enum(Object.values(AccountType)),
  balance: zMoney.default(0),
  currency: z.string().length(3).default('USD'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#3b82f6'),
  icon: z.string().max(50).default('wallet'),
  notes: z.string().max(500).optional(),
  isActive: z.boolean().default(true),
});

export const transactionSchema = z.object({
  type: z.enum(Object.values(TransactionType)),
  amount: zPositiveMoney,
  currency: z.string().length(3).default('USD'),
  date: z.coerce.date(),
  description: z.string().max(200).optional(),
  merchant: z.string().max(100).optional(),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string().max(50)).max(10).default([]),
  paymentMethod: z.enum(Object.values(PaymentMethod)).optional(),
  account: zObjectId,
  toAccount: zObjectId.optional(),
  category: zObjectId.optional(),
  isRecurring: z.boolean().default(false),
  recurringId: zObjectId.optional(),
});

export const categorySchema = z.object({
  name: z.string().min(1).max(60),
  type: z.enum(Object.values(CategoryType)),
  icon: z.string().max(50).default('tag'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#94a3b8'),
  parent: zObjectId.optional(),
});

export const budgetSchema = z.object({
  name: z.string().min(1).max(100),
  period: z.enum(Object.values(BudgetPeriod)),
  amount: zPositiveMoney,
  category: zObjectId.optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional(),
  alertThreshold: z.number().min(0).max(100).default(80),
  isActive: z.boolean().default(true),
});

export const billSchema = z.object({
  name: z.string().min(1).max(100),
  amount: zPositiveMoney,
  dueDate: z.coerce.date(),
  isRecurring: z.boolean().default(false),
  frequency: z.enum(Object.values(RecurringFrequency)).optional(),
  category: zObjectId.optional(),
  account: zObjectId.optional(),
  reminderDays: z.number().int().min(0).max(30).default(3),
  notes: z.string().max(500).optional(),
  autoPay: z.boolean().default(false),
});

export const savingsGoalSchema = z.object({
  name: z.string().min(1).max(100),
  targetAmount: zPositiveMoney,
  savedAmount: zPositiveMoney.default(0),
  targetDate: z.coerce.date().optional(),
  icon: z.string().max(50).default('piggy-bank'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#22c55e'),
  account: zObjectId.optional(),
  notes: z.string().max(500).optional(),
});

export const assetSchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(Object.values(AssetType)),
  purchasePrice: zPositiveMoney,
  currentValue: zPositiveMoney,
  purchaseDate: z.coerce.date().optional(),
  currency: z.string().length(3).default('USD'),
  notes: z.string().max(500).optional(),
  depreciationRate: z.number().min(0).max(100).default(0),
});

export const liabilitySchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(Object.values(LiabilityType)),
  originalBalance: zPositiveMoney,
  currentBalance: zPositiveMoney,
  interestRate: z.number().min(0).max(100).default(0),
  monthlyPayment: zPositiveMoney.default(0),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  account: zObjectId.optional(),
  notes: z.string().max(500).optional(),
});

export const investmentSchema = z.object({
  type: z.enum(Object.values(InvestmentType)),
  symbol: z.string().max(20).optional(),
  name: z.string().min(1).max(100),
  quantity: z.number().positive(),
  purchasePrice: zPositiveMoney,
  currentValue: zPositiveMoney,
  purchaseDate: z.coerce.date(),
  account: zObjectId.optional(),
  currency: z.string().length(3).default('USD'),
  notes: z.string().max(500).optional(),
});

export const recurringSchema = z.object({
  type: z.enum(Object.values(TransactionType)),
  amount: zPositiveMoney,
  description: z.string().max(200),
  category: zObjectId.optional(),
  account: zObjectId,
  toAccount: zObjectId.optional(),
  paymentMethod: z.enum(Object.values(PaymentMethod)).optional(),
  frequency: z.enum(Object.values(RecurringFrequency)),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional(),
  isActive: z.boolean().default(true),
  notes: z.string().max(500).optional(),
});

export const profileSchema = z.object({
  householdName: z.string().min(1).max(100),
  currency: z.string().length(3).default('USD'),
  locale: z.string().max(10).default('en-US'),
  timezone: z.string().max(60).default('America/New_York'),
  theme: z.enum(['light', 'dark', 'system']).default('system'),
  dateFormat: z.string().max(30).default('MM/dd/yyyy'),
  notificationPreferences: z.object({
    billsDue: z.boolean().default(true),
    budgetAlerts: z.boolean().default(true),
    largeTransactions: z.boolean().default(true),
    lowBalance: z.boolean().default(true),
    goalMilestones: z.boolean().default(true),
    recurringTransactions: z.boolean().default(false),
    largeTransactionThreshold: z.number().default(500),
    lowBalanceThreshold: z.number().default(100),
  }).default({}),
});
