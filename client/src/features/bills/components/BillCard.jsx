import { Pencil, Trash2, CheckCircle2, AlertCircle, Clock, RefreshCw } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { cn } from '@/lib/cn';

const STATUS_CONFIG = {
  pending: { label: 'Pending', icon: Clock, className: 'text-amber-500 bg-amber-50 dark:bg-amber-900/20' },
  overdue: { label: 'Overdue', icon: AlertCircle, className: 'text-red-500 bg-red-50 dark:bg-red-900/20' },
  paid: { label: 'Paid', icon: CheckCircle2, className: 'text-green-600 bg-green-50 dark:bg-green-900/20' },
  cancelled: { label: 'Cancelled', icon: Clock, className: 'text-surface-400 bg-surface-100 dark:bg-surface-700' },
};

const FREQ_LABELS = { daily: 'Daily', weekly: 'Weekly', biweekly: 'Bi-weekly', monthly: 'Monthly', quarterly: 'Quarterly', yearly: 'Yearly' };

export const BillCard = ({ bill, onEdit, onDelete, onMarkPaid, markingPaid }) => {
  const cfg = STATUS_CONFIG[bill.status] ?? STATUS_CONFIG.pending;
  const StatusIcon = cfg.icon;
  const isPaid = bill.status === 'paid';

  return (
    <Card className="p-5 group flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0"
            style={{ backgroundColor: bill.category?.color || '#94a3b8' }}
          >
            {bill.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-surface-900 dark:text-surface-50 truncate">{bill.name}</p>
            <p className="text-xs text-surface-400">{bill.category?.name ?? 'Uncategorized'}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 ml-2">
          <button onClick={onEdit} className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400 hover:text-surface-600">
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button onClick={onDelete} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-surface-400 hover:text-red-500">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Amount + status */}
      <div className="flex items-center justify-between">
        <p className="text-2xl font-bold tabular-nums text-surface-900 dark:text-surface-50">{formatCurrency(bill.amount)}</p>
        <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium', cfg.className)}>
          <StatusIcon className="w-3.5 h-3.5" />
          {cfg.label}
        </span>
      </div>

      {/* Due date */}
      <div className="flex items-center justify-between text-sm border-t border-surface-100 dark:border-surface-700 pt-3">
        <div>
          <p className="text-xs text-surface-400 mb-0.5">Due Date</p>
          <p className="font-medium text-surface-700 dark:text-surface-300">{formatDate(bill.dueDate)}</p>
        </div>
        {bill.isRecurring && (
          <div className="flex items-center gap-1 text-xs text-surface-400">
            <RefreshCw className="w-3.5 h-3.5" />
            {FREQ_LABELS[bill.frequency] ?? bill.frequency}
          </div>
        )}
      </div>

      {/* Mark paid button */}
      {!isPaid && (
        <button
          onClick={onMarkPaid}
          disabled={markingPaid}
          className="w-full btn-secondary text-sm py-2 flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4" />
          {markingPaid ? 'Marking...' : 'Mark as Paid'}
        </button>
      )}
      {isPaid && bill.paidDate && (
        <p className="text-xs text-center text-surface-400">Paid on {formatDate(bill.paidDate)}</p>
      )}
    </Card>
  );
};
