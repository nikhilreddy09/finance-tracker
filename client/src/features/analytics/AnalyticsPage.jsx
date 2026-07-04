import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import dayjs from 'dayjs';
import { analyticsApi } from '@/api/analytics';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/cn';

const PERIOD_OPTIONS = [
  { value: 3, label: '3 Months' },
  { value: 6, label: '6 Months' },
  { value: 12, label: '12 Months' },
];

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const CATEGORY_COLORS = [
  '#3b5bff', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4',
  '#22c55e', '#ef4444', '#f97316', '#14b8a6', '#6366f1',
];

const ChartCard = ({ title, subtitle, children, className }) => (
  <div className={cn('card p-5', className)}>
    <div className="mb-4">
      <h3 className="font-semibold text-surface-900 dark:text-surface-50">{title}</h3>
      {subtitle && <p className="text-xs text-surface-400 mt-0.5">{subtitle}</p>}
    </div>
    {children}
  </div>
);

const CurrencyTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl p-3 shadow-lg">
      <p className="text-xs font-medium text-surface-500 mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2 text-sm">
          <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
          <span className="text-surface-600 dark:text-surface-300">{p.name}:</span>
          <span className="font-semibold text-surface-900 dark:text-surface-50">{formatCurrency(p.value)}</span>
        </div>
      ))}
    </div>
  );
};

const PieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl p-3 shadow-lg">
      <p className="text-sm font-medium text-surface-900 dark:text-surface-50">{item.name}</p>
      <p className="text-sm text-surface-600 dark:text-surface-300">{formatCurrency(item.value)}</p>
      <p className="text-xs text-surface-400">{item.payload.percent?.toFixed(1)}%</p>
    </div>
  );
};

const useIncomeExpenseData = (raw, months) =>
  useMemo(() => {
    const monthsArr = [];
    for (let i = months - 1; i >= 0; i--) {
      const d = dayjs().subtract(i, 'month');
      monthsArr.push({ year: d.year(), month: d.month() + 1, label: MONTH_NAMES[d.month()] });
    }
    return monthsArr.map(({ year, month, label }) => {
      const income = raw?.find((r) => r._id.year === year && r._id.month === month && r._id.type === 'income')?.total ?? 0;
      const expense = raw?.find((r) => r._id.year === year && r._id.month === month && r._id.type === 'expense')?.total ?? 0;
      return { label, income, expense, net: income - expense };
    });
  }, [raw, months]);

const AnalyticsPage = () => {
  const [months, setMonths] = useState(6);

  const { data: incomeExpenseRaw, isLoading: loadingIE } = useQuery({
    queryKey: ['analytics', 'income-expense', months],
    queryFn: () => analyticsApi.incomeExpense(months),
  });

  const { data: spendingRaw, isLoading: loadingSpending } = useQuery({
    queryKey: ['analytics', 'spending', months],
    queryFn: () => analyticsApi.spending(months),
  });

  const { data: netWorthData, isLoading: loadingNW } = useQuery({
    queryKey: ['analytics', 'net-worth'],
    queryFn: () => analyticsApi.netWorth(),
  });

  const { data: budgetUsage, isLoading: loadingBudget } = useQuery({
    queryKey: ['analytics', 'budget-usage'],
    queryFn: () => analyticsApi.budgetUsage(),
  });

  const chartData = useIncomeExpenseData(incomeExpenseRaw, months);

  const spendingData = useMemo(() => {
    if (!spendingRaw) return [];
    const total = spendingRaw.reduce((s, r) => s + r.total, 0);
    return spendingRaw.slice(0, 8).map((r) => ({
      name: r.category?.[0]?.name ?? 'Uncategorized',
      value: r.total,
      color: r.category?.[0]?.color,
      percent: total > 0 ? (r.total / total) * 100 : 0,
    }));
  }, [spendingRaw]);

  const totalIncome = chartData.reduce((s, d) => s + d.income, 0);
  const totalExpense = chartData.reduce((s, d) => s + d.expense, 0);
  const totalNet = totalIncome - totalExpense;

  return (
    <div className="animate-fade-in space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="text-sm text-surface-500 mt-0.5">Insights into your financial patterns</p>
        </div>
        <div className="flex gap-1 p-1 bg-surface-100 dark:bg-surface-800 rounded-xl">
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setMonths(opt.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                months === opt.value
                  ? 'bg-white dark:bg-surface-700 text-surface-900 dark:text-surface-50 shadow-card'
                  : 'text-surface-500 hover:text-surface-700 dark:hover:text-surface-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Income', value: totalIncome, color: 'text-green-600 dark:text-green-400' },
          { label: 'Total Expenses', value: totalExpense, color: 'text-red-500' },
          { label: 'Net Savings', value: totalNet, color: totalNet >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-500' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card p-4 text-center">
            <p className="text-xs text-surface-400 mb-1">{label}</p>
            {loadingIE ? (
              <Skeleton className="h-6 w-24 mx-auto" />
            ) : (
              <p className={cn('text-lg font-bold tabular-nums', color)}>
                {value >= 0 ? '' : '-'}{formatCurrency(Math.abs(value))}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Income vs Expense bar chart */}
      <ChartCard
        title="Income vs Expenses"
        subtitle={`Monthly comparison — last ${months} months`}
      >
        {loadingIE ? (
          <Skeleton className="h-64" />
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData} barCategoryGap="30%" barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(v) => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={52} />
              <Tooltip content={<CurrencyTooltip />} cursor={{ fill: 'rgba(148,163,184,0.08)' }} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
              <Bar dataKey="income" name="Income" fill="#22c55e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" name="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      {/* Net cash flow line chart */}
      <ChartCard title="Net Cash Flow" subtitle="Monthly savings trend">
        {loadingIE ? (
          <Skeleton className="h-52" />
        ) : (
          <ResponsiveContainer width="100%" height={210}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(v) => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={52} />
              <Tooltip content={<CurrencyTooltip />} cursor={{ stroke: 'rgba(148,163,184,0.3)', strokeWidth: 1 }} />
              <Line
                dataKey="net"
                name="Net"
                stroke="#3b5bff"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#3b5bff', strokeWidth: 0 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      {/* Spending by category + Net worth */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending donut */}
        <ChartCard title="Spending by Category" subtitle={`Top categories — last ${months} months`}>
          {loadingSpending ? (
            <Skeleton className="h-64" />
          ) : spendingData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-surface-400 text-sm">No expense data</div>
          ) : (
            <div className="flex flex-col gap-4">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={spendingData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {spendingData.map((entry, i) => (
                      <Cell key={i} fill={entry.color || CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {spendingData.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color || CATEGORY_COLORS[i % CATEGORY_COLORS.length] }} />
                    <span className="text-sm text-surface-700 dark:text-surface-300 truncate flex-1">{item.name}</span>
                    <span className="text-xs text-surface-400 tabular-nums">{item.percent.toFixed(1)}%</span>
                    <span className="text-sm font-medium text-surface-900 dark:text-surface-50 tabular-nums w-20 text-right">{formatCurrency(item.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ChartCard>

        {/* Net worth breakdown */}
        <ChartCard title="Net Worth Breakdown" subtitle="Current snapshot">
          {loadingNW ? (
            <Skeleton className="h-64" />
          ) : netWorthData ? (
            <div className="space-y-4">
              <div className="text-center py-4">
                <p className="text-xs text-surface-400 mb-1">Total Net Worth</p>
                <p className={cn('text-3xl font-bold tabular-nums', netWorthData.current.netWorth >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-500')}>
                  {formatCurrency(netWorthData.current.netWorth)}
                </p>
              </div>
              <div className="space-y-3">
                {[
                  { label: 'Cash & Accounts', value: netWorthData.current.totalBalance, color: '#3b5bff', positive: true },
                  { label: 'Investments', value: netWorthData.current.totalInvestments, color: '#22c55e', positive: true },
                  { label: 'Physical Assets', value: netWorthData.current.totalAssets, color: '#f59e0b', positive: true },
                  { label: 'Liabilities', value: netWorthData.current.totalLiabilities, color: '#ef4444', positive: false },
                ].map(({ label, value, color, positive }) => {
                  const total = netWorthData.current.totalBalance + netWorthData.current.totalInvestments + netWorthData.current.totalAssets;
                  const pct = total > 0 ? Math.min(100, (value / total) * 100) : 0;
                  return (
                    <div key={label}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-surface-600 dark:text-surface-400">{label}</span>
                        <span className={cn('font-semibold tabular-nums', positive ? 'text-surface-900 dark:text-surface-50' : 'text-red-500')}>
                          {positive ? '' : '-'}{formatCurrency(value)}
                        </span>
                      </div>
                      <div className="h-1.5 bg-surface-100 dark:bg-surface-700 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </ChartCard>
      </div>

      {/* Budget usage */}
      {!loadingBudget && budgetUsage?.length > 0 && (
        <ChartCard title="Budget Performance" subtitle="Current month spending vs limits">
          <div className="space-y-4">
            {budgetUsage.map((budget) => {
              const pct = Math.min(budget.percentUsed, 100);
              const isOver = budget.percentUsed > 100;
              const barColor = isOver ? '#ef4444' : pct >= 80 ? '#f59e0b' : '#22c55e';
              return (
                <div key={budget._id}>
                  <div className="flex justify-between items-center mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      {budget.category?.icon && <span>{budget.category.icon}</span>}
                      <span className="text-sm font-medium text-surface-700 dark:text-surface-300 truncate">
                        {budget.category?.name ?? 'Overall'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0 ml-2">
                      <span className="text-xs text-surface-400">{formatCurrency(budget.spent)} / {formatCurrency(budget.amount)}</span>
                      <span className={cn('text-xs font-bold tabular-nums w-10 text-right', isOver ? 'text-red-500' : 'text-surface-600 dark:text-surface-300')}>
                        {budget.percentUsed.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2 bg-surface-100 dark:bg-surface-700 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: barColor }} />
                  </div>
                </div>
              );
            })}
          </div>
        </ChartCard>
      )}
    </div>
  );
};

export default AnalyticsPage;
