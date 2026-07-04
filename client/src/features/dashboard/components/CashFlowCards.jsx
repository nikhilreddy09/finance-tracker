import { ArrowUpCircle, ArrowDownCircle, ArrowLeftRight } from 'lucide-react';
import { StatCard } from '@/components/ui/StatCard';
import { formatCurrency } from '@/lib/formatters';

const pct = (curr, prev) => {
  if (!prev || prev === 0) return null;
  return ((curr - prev) / Math.abs(prev)) * 100;
};

export const CashFlowCards = ({ data, loading }) => {
  const income = data?.monthIncome ?? 0;
  const expenses = data?.monthExpense ?? 0;
  const prevIncome = data?.prevMonthIncome ?? 0;
  const prevExpenses = data?.prevMonthExpense ?? 0;
  const cashFlow = data?.cashFlow ?? 0;
  const prevCashFlow = prevIncome - prevExpenses;

  return (
    <>
      <StatCard
        title="Income (This Month)"
        value={formatCurrency(income)}
        icon={ArrowUpCircle}
        color="#22c55e"
        trend={pct(income, prevIncome)}
        trendLabel="vs last month"
        loading={loading}
      />
      <StatCard
        title="Expenses (This Month)"
        value={formatCurrency(expenses)}
        icon={ArrowDownCircle}
        color="#ef4444"
        trend={pct(expenses, prevExpenses)}
        trendLabel="vs last month"
        loading={loading}
      />
      <StatCard
        title="Net Cash Flow"
        value={formatCurrency(cashFlow)}
        icon={ArrowLeftRight}
        color={cashFlow >= 0 ? '#22c55e' : '#ef4444'}
        trend={pct(cashFlow, prevCashFlow)}
        trendLabel="vs last month"
        loading={loading}
      />
    </>
  );
};
