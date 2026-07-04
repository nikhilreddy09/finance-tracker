import { Pencil, Trash2, AlertTriangle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/cn';

const PERIOD_LABELS = { weekly: 'Weekly', monthly: 'Monthly', yearly: 'Yearly', custom: 'Custom' };

export const BudgetCard = ({ budget, onEdit, onDelete }) => {
  const pct = budget.amount > 0 ? ((budget.spent ?? 0) / budget.amount) * 100 : 0;
  const isOver = pct > 100;
  const isWarning = pct >= (budget.alertThreshold ?? 80) && !isOver;

  return (
    <Card className="p-5 group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3 min-w-0">
          {budget.category && (
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
              style={{ backgroundColor: budget.category.color || '#94a3b8' }}
            >
              {budget.category.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="font-semibold text-surface-900 dark:text-surface-50 truncate">{budget.name}</p>
            <p className="text-xs text-surface-400">
              {budget.category?.name ?? 'All expenses'} · {PERIOD_LABELS[budget.period] ?? budget.period}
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

      <div className="mb-3">
        <div className="flex items-end justify-between mb-1.5">
          <div>
            <span className={cn('text-2xl font-bold tabular-nums', isOver ? 'text-red-500' : isWarning ? 'text-amber-500' : 'text-surface-900 dark:text-surface-50')}>
              {formatCurrency(budget.spent ?? 0)}
            </span>
            <span className="text-sm text-surface-400 ml-1">/ {formatCurrency(budget.amount)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            {(isOver || isWarning) && <AlertTriangle className={cn('w-4 h-4', isOver ? 'text-red-500' : 'text-amber-500')} />}
            <span className={cn('text-sm font-semibold tabular-nums', isOver ? 'text-red-500' : isWarning ? 'text-amber-500' : 'text-surface-500')}>
              {pct.toFixed(0)}%
            </span>
          </div>
        </div>
        <ProgressBar value={pct} max={100} />
      </div>

      <div className="flex justify-between text-xs text-surface-400 pt-2 border-t border-surface-100 dark:border-surface-700">
        <span>Remaining: <span className={cn('font-medium', isOver ? 'text-red-500' : 'text-green-600 dark:text-green-400')}>{formatCurrency(Math.max(0, budget.amount - (budget.spent ?? 0)))}</span></span>
        {isOver && <span className="text-red-500 font-medium">Over by {formatCurrency((budget.spent ?? 0) - budget.amount)}</span>}
      </div>
    </Card>
  );
};
