import { Pencil, Trash2, PlusCircle, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { cn } from '@/lib/cn';

export const GoalCard = ({ goal, onEdit, onDelete, onDeposit }) => {
  const pct = goal.targetAmount > 0 ? (goal.savedAmount / goal.targetAmount) * 100 : 0;
  const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
  const color = goal.color || '#3b5bff';

  return (
    <Card className="p-5 group flex flex-col gap-4 relative overflow-hidden">
      {/* Color accent */}
      <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl" style={{ backgroundColor: color }} />

      <div className="flex items-start justify-between mt-1">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{ backgroundColor: `${color}20` }}>
            {goal.icon || '🎯'}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-surface-900 dark:text-surface-50 truncate">{goal.name}</p>
            {goal.account && <p className="text-xs text-surface-400">{goal.account.name}</p>}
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

      {/* Amounts */}
      <div>
        <div className="flex items-end justify-between mb-2">
          <div>
            <p className="text-2xl font-bold tabular-nums text-surface-900 dark:text-surface-50">{formatCurrency(goal.savedAmount)}</p>
            <p className="text-xs text-surface-400">of {formatCurrency(goal.targetAmount)} goal</p>
          </div>
          <p className="text-lg font-bold tabular-nums" style={{ color }}>{pct.toFixed(0)}%</p>
        </div>
        <ProgressBar value={pct} max={100} color={pct >= 100 ? '#22c55e' : color} />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-surface-400 border-t border-surface-100 dark:border-surface-700 pt-3">
        <span>{formatCurrency(remaining)} to go</span>
        {goal.targetDate && <span>Target: {formatDate(goal.targetDate, 'MMM d, yyyy')}</span>}
      </div>

      {/* Actions */}
      {goal.isCompleted ? (
        <div className="flex items-center justify-center gap-2 text-green-600 dark:text-green-400 text-sm font-medium py-1">
          <CheckCircle2 className="w-4 h-4" /> Goal completed!
        </div>
      ) : (
        <button onClick={onDeposit} className="w-full btn-secondary text-sm py-2 flex items-center justify-center gap-2">
          <PlusCircle className="w-4 h-4" /> Add Funds
        </button>
      )}
    </Card>
  );
};
