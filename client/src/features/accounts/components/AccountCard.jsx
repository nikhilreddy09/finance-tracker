import { MoreVertical, Pencil, Trash2, TrendingUp, Building2 } from 'lucide-react';
import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/cn';
import { formatCurrency } from '@/lib/formatters';

const TYPE_LABELS = {
  checking: 'Checking',
  savings: 'Savings',
  credit: 'Credit Card',
  investment: 'Investment',
  cash: 'Cash',
  other: 'Other',
};

const TYPE_COLORS = {
  checking: '#3b5bff',
  savings: '#22c55e',
  credit: '#ef4444',
  investment: '#f59e0b',
  cash: '#64748b',
  other: '#8b5cf6',
};

export const AccountCard = ({ account, onEdit, onDelete }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const color = account.color || TYPE_COLORS[account.type] || '#3b5bff';
  const isNegative = account.balance < 0;

  return (
    <Card className="p-5 relative overflow-hidden group">
      {/* Color accent bar */}
      <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl" style={{ backgroundColor: color }} />

      <div className="flex items-start justify-between mb-4 mt-1">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-base flex-shrink-0" style={{ backgroundColor: color }}>
            {account.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-surface-900 dark:text-surface-50 leading-tight">{account.name}</p>
            <p className="text-xs text-surface-400">{TYPE_LABELS[account.type] ?? account.type}</p>
          </div>
        </div>

        {/* Menu */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors opacity-0 group-hover:opacity-100"
          >
            <MoreVertical className="w-4 h-4 text-surface-400" />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-full mt-1 z-20 bg-white dark:bg-surface-800 rounded-xl shadow-card-hover border border-surface-100 dark:border-surface-700 py-1 min-w-[120px]">
                <button
                  onClick={() => { setMenuOpen(false); onEdit(); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-surface-700 dark:text-surface-200 hover:bg-surface-50 dark:hover:bg-surface-700"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  onClick={() => { setMenuOpen(false); onDelete(); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Balance */}
      <div className="mb-3">
        <p className="text-xs text-surface-400 mb-0.5">Current Balance</p>
        <p className={cn('text-2xl font-bold tabular-nums', isNegative ? 'expense-text' : 'text-surface-900 dark:text-surface-50')}>
          {formatCurrency(account.balance)}
        </p>
      </div>

      {/* Footer info */}
      <div className="flex items-center gap-3 pt-3 border-t border-surface-100 dark:border-surface-700">
        {account.institution && (
          <div className="flex items-center gap-1.5 text-xs text-surface-400 min-w-0">
            <Building2 className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{account.institution}</span>
          </div>
        )}
        {account.includeInNetWorth && (
          <div className="flex items-center gap-1.5 text-xs text-surface-400 ml-auto flex-shrink-0">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>In net worth</span>
          </div>
        )}
      </div>
    </Card>
  );
};
