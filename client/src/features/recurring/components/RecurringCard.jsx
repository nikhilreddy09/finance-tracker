import { Pencil, Trash2, ArrowDownLeft, ArrowUpRight, ArrowLeftRight, Pause, Play } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { cn } from '@/lib/cn';

const TYPE_CONFIG = {
  income: { icon: ArrowDownLeft, textClass: 'income-text', prefix: '+' },
  expense: { icon: ArrowUpRight, textClass: 'expense-text', prefix: '-' },
  transfer: { icon: ArrowLeftRight, textClass: 'transfer-text', prefix: '' },
};

const FREQ_LABELS = {
  daily: 'Daily', weekly: 'Weekly', biweekly: 'Bi-weekly',
  monthly: 'Monthly', quarterly: 'Quarterly', yearly: 'Yearly',
};

export const RecurringCard = ({ rule, onEdit, onDelete, onToggle, toggling }) => {
  const cfg = TYPE_CONFIG[rule.type] ?? TYPE_CONFIG.expense;
  const TypeIcon = cfg.icon;

  return (
    <Card className={cn('p-5 group', !rule.isActive && 'opacity-60')}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', rule.isActive ? 'bg-surface-100 dark:bg-surface-700' : 'bg-surface-50 dark:bg-surface-800')}>
            <TypeIcon className={cn('w-5 h-5', cfg.textClass)} />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-surface-900 dark:text-surface-50 truncate">{rule.description}</p>
            <p className="text-xs text-surface-400">
              {rule.category?.name ?? 'No category'} · {rule.account?.name ?? 'No account'}
            </p>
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

      <div className="flex items-center justify-between mb-4">
        <div>
          <p className={cn('text-2xl font-bold tabular-nums', cfg.textClass)}>
            {cfg.prefix}{formatCurrency(rule.amount)}
          </p>
          <p className="text-xs text-surface-400 mt-0.5">{FREQ_LABELS[rule.frequency] ?? rule.frequency}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-surface-400 mb-0.5">Next run</p>
          <p className="text-sm font-medium text-surface-700 dark:text-surface-300">
            {rule.nextRunDate ? formatDate(rule.nextRunDate, 'MMM d, yyyy') : '—'}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-surface-100 dark:border-surface-700 pt-3">
        <span className={cn('text-xs font-medium px-2.5 py-1 rounded-full', rule.isActive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-surface-100 text-surface-500 dark:bg-surface-700')}>
          {rule.isActive ? 'Active' : 'Paused'}
        </span>
        <button
          onClick={onToggle}
          disabled={toggling}
          className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1.5"
        >
          {rule.isActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {rule.isActive ? 'Pause' : 'Resume'}
        </button>
      </div>
    </Card>
  );
};
