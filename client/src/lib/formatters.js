import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns';

export const formatCurrency = (amount, currency = 'USD', locale = 'en-US') => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount ?? 0);
};

export const formatCompact = (amount, currency = 'USD', locale = 'en-US') => {
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) return `${amount < 0 ? '-' : ''}${new Intl.NumberFormat(locale, { style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1 }).format(abs)}`;
  if (abs >= 1_000) return `${amount < 0 ? '-' : ''}${new Intl.NumberFormat(locale, { style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1 }).format(abs)}`;
  return formatCurrency(amount, currency, locale);
};

export const formatPercent = (value, decimals = 1) => {
  return `${Number(value ?? 0).toFixed(decimals)}%`;
};

export const formatDate = (date, fmt = 'MMM d, yyyy') => {
  if (!date) return '—';
  return format(new Date(date), fmt);
};

export const formatRelativeDate = (date) => {
  if (!date) return '—';
  const d = new Date(date);
  if (isToday(d)) return 'Today';
  if (isYesterday(d)) return 'Yesterday';
  return formatDistanceToNow(d, { addSuffix: true });
};

export const formatNumber = (value, locale = 'en-US') => {
  return new Intl.NumberFormat(locale).format(value ?? 0);
};

export const signedAmount = (amount, type) => {
  if (type === 'income') return `+${formatCurrency(amount)}`;
  if (type === 'expense') return `-${formatCurrency(amount)}`;
  return formatCurrency(amount);
};
