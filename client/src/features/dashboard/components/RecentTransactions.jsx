import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, ArrowDownLeft, ArrowLeftRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatCurrency, formatRelativeDate } from '@/lib/formatters';
import { cn } from '@/lib/cn';

const TypeIcon = ({ type }) => {
  if (type === 'income') return <ArrowDownLeft className="w-4 h-4 text-green-500" />;
  if (type === 'transfer') return <ArrowLeftRight className="w-4 h-4 text-blue-500" />;
  return <ArrowUpRight className="w-4 h-4 text-red-500" />;
};

const amountClass = (type) => {
  if (type === 'income') return 'income-text';
  if (type === 'transfer') return 'transfer-text';
  return 'expense-text';
};

const amountPrefix = (type) => (type === 'income' ? '+' : type === 'expense' ? '-' : '');

export const RecentTransactions = ({ data, loading }) => {
  const navigate = useNavigate();
  const transactions = data?.recentTransactions ?? [];

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="section-title">Recent Transactions</h2>
        <button onClick={() => navigate('/transactions')} className="btn-ghost text-xs px-2 py-1">View all</button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="w-9 h-9 rounded-xl flex-shrink-0" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-3/4" />
                <Skeleton className="h-3 w-1/3" />
              </div>
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={ArrowUpRight}
          title="No transactions yet"
          description="Add your first transaction to get started."
          action={<button onClick={() => navigate('/transactions')} className="btn-primary text-xs px-3 py-1.5">Add Transaction</button>}
        />
      ) : (
        <div className="space-y-1">
          {transactions.map((tx) => (
            <div
              key={tx._id}
              onClick={() => navigate('/transactions')}
              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-700/50 cursor-pointer transition-colors"
            >
              <div className="w-9 h-9 rounded-xl bg-surface-100 dark:bg-surface-700 flex items-center justify-center flex-shrink-0">
                <TypeIcon type={tx.type} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-surface-900 dark:text-surface-50 truncate leading-tight">
                  {tx.description || tx.merchant || 'Transaction'}
                </p>
                <p className="text-xs text-surface-400 leading-tight">
                  {tx.category?.name ?? 'Uncategorized'} · {formatRelativeDate(tx.date)}
                </p>
              </div>
              <p className={cn('text-sm font-semibold tabular-nums flex-shrink-0', amountClass(tx.type))}>
                {amountPrefix(tx.type)}{formatCurrency(tx.amount)}
              </p>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
