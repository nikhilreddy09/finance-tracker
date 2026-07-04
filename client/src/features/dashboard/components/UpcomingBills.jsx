import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { cn } from '@/lib/cn';

const billStatus = (dueDate) => {
  const today = new Date();
  const due = new Date(dueDate);
  const daysUntil = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
  if (daysUntil < 0) return { label: 'Overdue', className: 'text-red-500', icon: AlertCircle };
  if (daysUntil <= 3) return { label: `Due in ${daysUntil}d`, className: 'text-amber-500', icon: Clock };
  return { label: formatDate(dueDate, 'MMM d'), className: 'text-surface-400', icon: CheckCircle2 };
};

export const UpcomingBills = ({ data, loading }) => {
  const navigate = useNavigate();
  const bills = data?.upcomingBills ?? [];

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="section-title">Upcoming Bills</h2>
        <button onClick={() => navigate('/bills')} className="btn-ghost text-xs px-2 py-1">View all</button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-11" />)}
        </div>
      ) : bills.length === 0 ? (
        <p className="text-sm text-surface-400 text-center py-6">No upcoming bills in the next 30 days.</p>
      ) : (
        <div className="space-y-2">
          {bills.slice(0, 5).map((bill) => {
            const status = billStatus(bill.dueDate);
            const StatusIcon = status.icon;
            return (
              <div
                key={bill._id}
                onClick={() => navigate('/bills')}
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-700/50 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <StatusIcon className={cn('w-4 h-4 flex-shrink-0', status.className)} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-surface-900 dark:text-surface-50 truncate">{bill.name}</p>
                    <p className={cn('text-xs', status.className)}>{status.label}</p>
                  </div>
                </div>
                <p className="text-sm font-semibold tabular-nums text-surface-900 dark:text-surface-50 flex-shrink-0">
                  {formatCurrency(bill.amount)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};
