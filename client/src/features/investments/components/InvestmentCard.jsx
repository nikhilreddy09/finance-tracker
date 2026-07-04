import { Pencil, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { cn } from '@/lib/cn';

const TYPE_COLORS = {
  stock: '#3b5bff', etf: '#06b6d4', mutual_fund: '#8b5cf6',
  crypto: '#f59e0b', gold: '#eab308', bond: '#22c55e',
  real_estate: '#64748b', other: '#94a3b8',
};

const TYPE_LABELS = {
  stock: 'Stock', etf: 'ETF', mutual_fund: 'Mutual Fund',
  crypto: 'Crypto', gold: 'Gold', bond: 'Bond',
  real_estate: 'Real Estate', other: 'Other',
};

export const InvestmentCard = ({ investment: inv, onEdit, onDelete }) => {
  const gainLoss = inv.gainLoss ?? (inv.currentValue - inv.purchasePrice * inv.quantity);
  const gainLossPct = inv.gainLossPercent ?? (inv.purchasePrice * inv.quantity > 0 ? (gainLoss / (inv.purchasePrice * inv.quantity)) * 100 : 0);
  const isGain = gainLoss >= 0;
  const color = TYPE_COLORS[inv.type] || '#94a3b8';

  return (
    <Card className="p-5 group relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl" style={{ backgroundColor: color }} />

      <div className="flex items-start justify-between mt-1 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0" style={{ backgroundColor: color }}>
            {inv.symbol?.slice(0, 2) || inv.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-surface-900 dark:text-surface-50 truncate">{inv.name}</p>
            <div className="flex items-center gap-1.5">
              {inv.symbol && <span className="text-xs font-mono text-surface-400">{inv.symbol}</span>}
              <span className="text-xs px-1.5 py-0.5 rounded-md font-medium" style={{ backgroundColor: `${color}20`, color }}>
                {TYPE_LABELS[inv.type] ?? inv.type}
              </span>
            </div>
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

      {/* Current value */}
      <div className="mb-3">
        <p className="text-xs text-surface-400 mb-0.5">Current Value</p>
        <p className="text-2xl font-bold tabular-nums text-surface-900 dark:text-surface-50">{formatCurrency(inv.currentValue)}</p>
      </div>

      {/* Gain / Loss */}
      <div className={cn('flex items-center gap-1.5 px-3 py-2 rounded-xl mb-4', isGain ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20')}>
        {isGain ? <TrendingUp className="w-4 h-4 text-green-600" /> : <TrendingDown className="w-4 h-4 text-red-500" />}
        <span className={cn('text-sm font-semibold tabular-nums', isGain ? 'text-green-600 dark:text-green-400' : 'text-red-500')}>
          {isGain ? '+' : ''}{formatCurrency(gainLoss)}
        </span>
        <span className={cn('text-xs', isGain ? 'text-green-600 dark:text-green-400' : 'text-red-500')}>
          ({isGain ? '+' : ''}{gainLossPct.toFixed(2)}%)
        </span>
      </div>

      {/* Details */}
      <div className="grid grid-cols-3 gap-2 text-center border-t border-surface-100 dark:border-surface-700 pt-3">
        {[
          { label: 'Qty', value: inv.quantity },
          { label: 'Buy Price', value: formatCurrency(inv.purchasePrice) },
          { label: 'Bought', value: formatDate(inv.purchaseDate, 'MMM yyyy') },
        ].map(({ label, value }) => (
          <div key={label}>
            <p className="text-xs text-surface-400">{label}</p>
            <p className="text-xs font-medium text-surface-700 dark:text-surface-300 mt-0.5">{value}</p>
          </div>
        ))}
      </div>
    </Card>
  );
};
