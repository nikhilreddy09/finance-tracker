import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { Download, FileText, TrendingUp, TrendingDown, PiggyBank, BarChart2 } from 'lucide-react';
import { reportsApi } from '@/api/reports';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/cn';

const PRESETS = [
  { label: 'This Month', getRange: () => ({ start: dayjs().startOf('month'), end: dayjs().endOf('month') }) },
  { label: 'Last Month', getRange: () => ({ start: dayjs().subtract(1, 'month').startOf('month'), end: dayjs().subtract(1, 'month').endOf('month') }) },
  { label: 'This Quarter', getRange: () => ({ start: dayjs().startOf('quarter'), end: dayjs().endOf('quarter') }) },
  { label: 'Last Quarter', getRange: () => ({ start: dayjs().subtract(1, 'quarter').startOf('quarter'), end: dayjs().subtract(1, 'quarter').endOf('quarter') }) },
  { label: 'This Year', getRange: () => ({ start: dayjs().startOf('year'), end: dayjs().endOf('year') }) },
  { label: 'Custom', getRange: null },
];

const CATEGORY_COLORS = [
  '#3b5bff', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4',
  '#22c55e', '#ef4444', '#f97316', '#14b8a6', '#6366f1',
];

const StatCard = ({ icon: Icon, label, value, sub, color, loading }) => (
  <div className="card p-5">
    <div className="flex items-center gap-3 mb-3">
      <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center', color)}>
        <Icon className="w-4 h-4" />
      </div>
      <p className="text-sm text-surface-500">{label}</p>
    </div>
    {loading ? (
      <Skeleton className="h-7 w-32" />
    ) : (
      <p className="text-2xl font-bold tabular-nums text-surface-900 dark:text-surface-50">{value}</p>
    )}
    {sub && !loading && <p className="text-xs text-surface-400 mt-1">{sub}</p>}
  </div>
);

const ReportsPage = () => {
  const [activePreset, setActivePreset] = useState(0);
  const [customStart, setCustomStart] = useState(dayjs().startOf('month').format('YYYY-MM-DD'));
  const [customEnd, setCustomEnd] = useState(dayjs().format('YYYY-MM-DD'));

  const { startDate, endDate } = useMemo(() => {
    if (activePreset === PRESETS.length - 1) {
      return { startDate: customStart, endDate: customEnd };
    }
    const { start, end } = PRESETS[activePreset].getRange();
    return { startDate: start.format('YYYY-MM-DD'), endDate: end.format('YYYY-MM-DD') };
  }, [activePreset, customStart, customEnd]);

  const { data, isLoading } = useQuery({
    queryKey: ['reports', startDate, endDate],
    queryFn: () => reportsApi.get({ startDate, endDate }),
    enabled: !!startDate && !!endDate,
  });

  const savingsRate = data && data.income.total > 0 ? (data.netSavings / data.income.total) * 100 : 0;
  const totalByCategory = data?.byCategory.reduce((s, r) => s + r.total, 0) ?? 0;
  const dayCount = Math.max(1, dayjs(endDate).diff(dayjs(startDate), 'day') + 1);

  const periodLabel = useMemo(() => {
    const s = dayjs(startDate).format('MMM D, YYYY');
    const e = dayjs(endDate).format('MMM D, YYYY');
    return s === e ? s : `${s} – ${e}`;
  }, [startDate, endDate]);

  return (
    <div className="animate-fade-in space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="text-sm text-surface-500 mt-0.5">{periodLabel}</p>
        </div>
        <Button
          variant="outline"
          icon={<Download className="w-4 h-4" />}
          onClick={() => reportsApi.exportCsv({ startDate, endDate })}
        >
          Export CSV
        </Button>
      </div>

      {/* Period selector */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset, i) => (
            <button
              key={preset.label}
              onClick={() => setActivePreset(i)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                activePreset === i
                  ? 'bg-brand-600 text-white'
                  : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 hover:bg-surface-200 dark:hover:bg-surface-700',
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {activePreset === PRESETS.length - 1 && (
          <div className="flex items-center gap-3 mt-4 pt-4 border-t border-surface-100 dark:border-surface-700">
            <div className="flex-1">
              <label className="block text-xs text-surface-400 mb-1">Start Date</label>
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-surface-200 dark:border-surface-700 rounded-lg bg-white dark:bg-surface-800 text-surface-900 dark:text-surface-50 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <span className="text-surface-400 mt-4">→</span>
            <div className="flex-1">
              <label className="block text-xs text-surface-400 mb-1">End Date</label>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-surface-200 dark:border-surface-700 rounded-lg bg-white dark:bg-surface-800 text-surface-900 dark:text-surface-50 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>
        )}
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={TrendingUp}
          label="Total Income"
          value={formatCurrency(data?.income.total ?? 0)}
          sub={`${data?.income.count ?? 0} transactions`}
          color="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
          loading={isLoading}
        />
        <StatCard
          icon={TrendingDown}
          label="Total Expenses"
          value={formatCurrency(data?.expenses.total ?? 0)}
          sub={`${data?.expenses.count ?? 0} transactions`}
          color="bg-red-100 dark:bg-red-900/30 text-red-500"
          loading={isLoading}
        />
        <StatCard
          icon={PiggyBank}
          label="Net Savings"
          value={`${(data?.netSavings ?? 0) < 0 ? '-' : ''}${formatCurrency(Math.abs(data?.netSavings ?? 0))}`}
          sub={data?.income.total > 0 ? `${savingsRate.toFixed(1)}% savings rate` : undefined}
          color={(data?.netSavings ?? 0) >= 0
            ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
            : 'bg-red-100 dark:bg-red-900/30 text-red-500'}
          loading={isLoading}
        />
        <StatCard
          icon={BarChart2}
          label="Avg. Daily Spend"
          value={formatCurrency(data ? data.expenses.total / dayCount : 0)}
          sub="per day"
          color="bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400"
          loading={isLoading}
        />
      </div>

      {/* Category breakdown */}
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-5">
          <FileText className="w-4 h-4 text-surface-400" />
          <h3 className="font-semibold text-surface-900 dark:text-surface-50">Spending by Category</h3>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10" />)}
          </div>
        ) : !data?.byCategory.length ? (
          <p className="text-center text-surface-400 text-sm py-8">No expense data for this period.</p>
        ) : (
          <>
            <div className="grid grid-cols-3 text-xs text-surface-400 font-medium pb-2 border-b border-surface-100 dark:border-surface-700 mb-1">
              <span>Category</span>
              <span className="text-center">Transactions</span>
              <span className="text-right">Amount</span>
            </div>
            <div className="space-y-1">
              {data.byCategory.map((row, i) => {
                const pct = totalByCategory > 0 ? (row.total / totalByCategory) * 100 : 0;
                const catColor = row.category?.color || CATEGORY_COLORS[i % CATEGORY_COLORS.length];
                return (
                  <div key={i} className="group relative py-2.5">
                    <div
                      className="absolute inset-y-0 left-0 rounded-lg opacity-10 transition-all"
                      style={{ width: `${pct}%`, backgroundColor: catColor }}
                    />
                    <div className="relative grid grid-cols-3 items-center">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: catColor }} />
                        {row.category?.icon && <span className="text-sm">{row.category.icon}</span>}
                        <span className="text-sm font-medium text-surface-800 dark:text-surface-200 truncate">
                          {row.category?.name ?? 'Uncategorized'}
                        </span>
                      </div>
                      <div className="text-center">
                        <span className="text-sm text-surface-500">{row.count}</span>
                      </div>
                      <div className="text-right flex items-center justify-end gap-3">
                        <span className="text-xs text-surface-400 tabular-nums">{pct.toFixed(1)}%</span>
                        <span className="text-sm font-semibold text-surface-900 dark:text-surface-50 tabular-nums">
                          {formatCurrency(row.total)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="border-t border-surface-100 dark:border-surface-700 mt-2 pt-3 flex justify-between items-center">
              <span className="text-sm font-medium text-surface-600 dark:text-surface-400">Total Expenses</span>
              <span className="text-sm font-bold text-surface-900 dark:text-surface-50 tabular-nums">
                {formatCurrency(totalByCategory)}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ReportsPage;
