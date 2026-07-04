import { DEFAULT_CURRENCY, DEFAULT_LOCALE } from './constants.js';

export const formatCurrency = (amount, currency = DEFAULT_CURRENCY, locale = DEFAULT_LOCALE) => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatCompact = (amount, currency = DEFAULT_CURRENCY, locale = DEFAULT_LOCALE) => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(amount);
};

export const formatPercent = (value, locale = DEFAULT_LOCALE, decimals = 1) => {
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value / 100);
};

export const toMinorUnits = (amount) => Math.round(amount * 100);

export const fromMinorUnits = (amount) => amount / 100;

export const roundMoney = (amount, decimals = 2) => {
  const factor = Math.pow(10, decimals);
  return Math.round((amount + Number.EPSILON) * factor) / factor;
};

export const sumAmounts = (items, key = 'amount') =>
  items.reduce((sum, item) => sum + (item[key] ?? 0), 0);

export const calcPercentage = (part, total) => {
  if (!total) return 0;
  return roundMoney((part / total) * 100);
};
