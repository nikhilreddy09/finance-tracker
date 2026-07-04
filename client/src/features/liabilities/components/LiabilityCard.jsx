import { Pencil, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatCurrency, formatDate } from '@/lib/formatters';

const TYPE_ICONS = {
  mortgage: '🏠', car_loan: '🚗', personal_loan: '💵',
  student_loan: '🎓', credit_card: '💳', other: '📋',
};

const TYPE_COLORS = {
  mortgage: '#3b5bff', car_loan: '#f59e0b', personal_loan: '#8b5cf6',
  student_loan: '#06b6d4', credit_card: '#ec4899', other: '#64748b',
};

const TYPE_LABELS = {
  mortgage: 'Mortgage', car_loan: 'Car Loan', personal_loan: 'Personal Loan',
  student_loan: 'Student Loan', credit_card: 'Credit Card', other: 'Other',
};

export const LiabilityCard = ({ liability, onEdit, onDelete }) => {
  const payoffPercent = liability.payoffPercent ?? (
    liability.originalBalance > 0
      ? ((liability.originalBalance - liability.currentBalance) / liability.originalBalance) * 100
      : 0
  );
  const color = TYPE_COLORS[liability.type] || '#64748b';

  return (
    <Card className="p-5 group relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl" style={{ backgroundColor: color }} />

      <div className="flex items-start justify-between mt-1 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{ backgroundColor: `${color}20` }}>
            {TYPE_ICONS[liability.type] || '📋'}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-surface-900 dark:text-surface-50 truncate">{liability.name}</p>
            <p className="text-xs text-surface-400">{TYPE_LABELS[liability.type] || 'Other'}</p>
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

      <div className="mb-4">
        <p className="text-xs text-surface-400 mb-0.5">Balance Remaining</p>
        <p className="text-2xl font-bold tabular-nums text-red-500">{formatCurrency(liability.currentBalance)}</p>
      </div>

      <div className="mb-4">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs text-surface-400">Paid off</span>
          <span className="text-xs font-semibold text-surface-700 dark:text-surface-300">{payoffPercent.toFixed(1)}%</span>
        </div>
        <ProgressBar value={payoffPercent} max={100} size="sm" />
        <p className="text-xs text-surface-400 mt-1">
          {formatCurrency(liability.originalBalance - liability.currentBalance)} of {formatCurrency(liability.originalBalance)}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center border-t border-surface-100 dark:border-surface-700 pt-3">
        <div>
          <p className="text-xs text-surface-400">Interest</p>
          <p className="text-xs font-medium text-surface-700 dark:text-surface-300 mt-0.5">
            {liability.interestRate != null ? `${liability.interestRate}%` : '—'}
          </p>
        </div>
        <div>
          <p className="text-xs text-surface-400">Monthly</p>
          <p className="text-xs font-medium text-surface-700 dark:text-surface-300 mt-0.5">
            {liability.monthlyPayment ? formatCurrency(liability.monthlyPayment) : '—'}
          </p>
        </div>
        <div>
          <p className="text-xs text-surface-400">End Date</p>
          <p className="text-xs font-medium text-surface-700 dark:text-surface-300 mt-0.5">
            {liability.endDate ? formatDate(liability.endDate, 'MMM yyyy') : '—'}
          </p>
        </div>
      </div>
    </Card>
  );
};
