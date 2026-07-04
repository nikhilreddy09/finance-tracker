export const AccountType = Object.freeze({
  CHECKING: 'checking',
  SAVINGS: 'savings',
  CASH: 'cash',
  CREDIT_CARD: 'credit_card',
  INVESTMENT: 'investment',
  LOAN: 'loan',
  OTHER: 'other',
});

export const TransactionType = Object.freeze({
  INCOME: 'income',
  EXPENSE: 'expense',
  TRANSFER: 'transfer',
});

export const CategoryType = Object.freeze({
  INCOME: 'income',
  EXPENSE: 'expense',
});

export const BudgetPeriod = Object.freeze({
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  YEARLY: 'yearly',
  CUSTOM: 'custom',
});

export const RecurringFrequency = Object.freeze({
  DAILY: 'daily',
  WEEKLY: 'weekly',
  BIWEEKLY: 'biweekly',
  MONTHLY: 'monthly',
  QUARTERLY: 'quarterly',
  YEARLY: 'yearly',
});

export const AssetType = Object.freeze({
  HOUSE: 'house',
  CAR: 'car',
  PROPERTY: 'property',
  GOLD: 'gold',
  JEWELRY: 'jewelry',
  ELECTRONICS: 'electronics',
  RETIREMENT: 'retirement',
  COLLECTIBLE: 'collectible',
  OTHER: 'other',
});

export const LiabilityType = Object.freeze({
  MORTGAGE: 'mortgage',
  CAR_LOAN: 'car_loan',
  PERSONAL_LOAN: 'personal_loan',
  STUDENT_LOAN: 'student_loan',
  CREDIT_CARD: 'credit_card',
  OTHER: 'other',
});

export const InvestmentType = Object.freeze({
  STOCK: 'stock',
  ETF: 'etf',
  MUTUAL_FUND: 'mutual_fund',
  CRYPTO: 'crypto',
  GOLD: 'gold',
  BOND: 'bond',
  REAL_ESTATE: 'real_estate',
  OTHER: 'other',
});

export const PaymentMethod = Object.freeze({
  CASH: 'cash',
  DEBIT_CARD: 'debit_card',
  CREDIT_CARD: 'credit_card',
  BANK_TRANSFER: 'bank_transfer',
  CHECK: 'check',
  DIGITAL_WALLET: 'digital_wallet',
  OTHER: 'other',
});

export const BillStatus = Object.freeze({
  PENDING: 'pending',
  PAID: 'paid',
  OVERDUE: 'overdue',
  CANCELLED: 'cancelled',
});

export const NotificationType = Object.freeze({
  BILL_DUE: 'bill_due',
  BUDGET_ALERT: 'budget_alert',
  LARGE_TRANSACTION: 'large_transaction',
  LOW_BALANCE: 'low_balance',
  GOAL_MILESTONE: 'goal_milestone',
  RECURRING_TRANSACTION: 'recurring_transaction',
  GENERAL: 'general',
});

export const Theme = Object.freeze({
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
});
