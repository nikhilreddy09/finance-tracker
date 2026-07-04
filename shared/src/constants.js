export const DEFAULT_CURRENCY = 'USD';
export const DEFAULT_LOCALE = 'en-US';
export const DEFAULT_TIMEZONE = 'America/New_York';
export const DEFAULT_DATE_FORMAT = 'MM/dd/yyyy';

export const SUPPORTED_CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'MXN', symbol: 'MX$', name: 'Mexican Peso' },
];

export const SUPPORTED_LOCALES = [
  { code: 'en-US', name: 'English (US)' },
  { code: 'en-GB', name: 'English (UK)' },
  { code: 'es-ES', name: 'Spanish' },
  { code: 'fr-FR', name: 'French' },
  { code: 'de-DE', name: 'German' },
  { code: 'pt-BR', name: 'Portuguese (Brazil)' },
  { code: 'ja-JP', name: 'Japanese' },
  { code: 'zh-CN', name: 'Chinese (Simplified)' },
  { code: 'hi-IN', name: 'Hindi' },
];

export const DATE_FORMATS = [
  { value: 'MM/dd/yyyy', label: '12/31/2024' },
  { value: 'dd/MM/yyyy', label: '31/12/2024' },
  { value: 'yyyy-MM-dd', label: '2024-12-31' },
  { value: 'MMMM d, yyyy', label: 'December 31, 2024' },
  { value: 'd MMMM yyyy', label: '31 December 2024' },
];

export const HEALTH_SCORE_THRESHOLDS = Object.freeze({
  EXCELLENT: 80,
  GOOD: 60,
  FAIR: 40,
  POOR: 0,
});

export const BUDGET_ALERT_THRESHOLDS = Object.freeze({
  WARNING: 80,
  DANGER: 100,
});

export const DEFAULT_INCOME_CATEGORIES = [
  { name: 'Salary', icon: 'briefcase', color: '#22c55e' },
  { name: 'Freelance', icon: 'laptop', color: '#16a34a' },
  { name: 'Investments', icon: 'trending-up', color: '#15803d' },
  { name: 'Business', icon: 'building', color: '#166534' },
  { name: 'Rental', icon: 'home', color: '#4ade80' },
  { name: 'Gifts', icon: 'gift', color: '#86efac' },
  { name: 'Refunds', icon: 'rotate-ccw', color: '#bbf7d0' },
  { name: 'Other Income', icon: 'plus-circle', color: '#a7f3d0' },
];

export const DEFAULT_EXPENSE_CATEGORIES = [
  { name: 'Housing', icon: 'home', color: '#3b82f6' },
  { name: 'Food & Dining', icon: 'utensils', color: '#f97316' },
  { name: 'Transportation', icon: 'car', color: '#8b5cf6' },
  { name: 'Shopping', icon: 'shopping-bag', color: '#ec4899' },
  { name: 'Entertainment', icon: 'film', color: '#f43f5e' },
  { name: 'Healthcare', icon: 'heart-pulse', color: '#ef4444' },
  { name: 'Utilities', icon: 'zap', color: '#eab308' },
  { name: 'Insurance', icon: 'shield', color: '#06b6d4' },
  { name: 'Education', icon: 'book-open', color: '#6366f1' },
  { name: 'Personal Care', icon: 'sparkles', color: '#a855f7' },
  { name: 'Travel', icon: 'plane', color: '#14b8a6' },
  { name: 'Subscriptions', icon: 'repeat', color: '#0ea5e9' },
  { name: 'Taxes', icon: 'receipt', color: '#64748b' },
  { name: 'Savings', icon: 'piggy-bank', color: '#84cc16' },
  { name: 'Investments', icon: 'trending-up', color: '#22c55e' },
  { name: 'Gifts & Donations', icon: 'gift', color: '#f472b6' },
  { name: 'Other', icon: 'more-horizontal', color: '#94a3b8' },
];

export const MAX_UPLOAD_SIZE_MB = 10;
export const ALLOWED_UPLOAD_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

export const PAGINATION_DEFAULTS = Object.freeze({
  PAGE: 1,
  LIMIT: 25,
  MAX_LIMIT: 100,
});
