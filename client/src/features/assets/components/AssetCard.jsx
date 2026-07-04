import { Pencil, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { cn } from '@/lib/cn';

const TYPE_ICONS = {
  house: '🏠', car: '🚗', property: '🏢', gold: '🥇',
  jewelry: '💎', electronics: '💻', retirement: '🏦', collectible: '🖼️', other: '📦',
};

const TYPE_COLORS = {
  house: '#3b5bff', car: '#f59e0b', property: '#8b5cf6', gold: '#eab308',
  jewelry: '#ec4899', electronics: '#06b6d4', retirement: '#22c55e', other: '#64748b',
};

export const AssetCard = ({ asset, onEdit, onDelete }) => {
  const appreciation = asset.appreciation ?? (asset.currentValue - asset.purchasePrice);
  const appreciationPct = asset.appreciationPercent ?? (asset.purchasePrice > 0 ? (appreciation / asset.purchasePrice) * 100 : 0);
  const isGain = appreciation >= 0;
  const color = TYPE_COLORS[asset.type] || '#64748b';

  return (
    <Card className="p-5 group relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl" style={{ backgroundColor: color }} />

      <div className="flex items-start justify-between mt-1 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{ backgroundColor: `${color}20` }}>
            {TYPE_ICONS[asset.type] || '📦'}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-surface-900 dark:text-surface-50 truncate">{asset.name}</p>
            <p className="text-xs capitalize text-surface-400">{asset.type?.replace('_', ' ')}</p>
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
        <p className="text-xs text-surface-400 mb-0.5">Current Value</p>
        <p className="text-2xl font-bold tabular-nums text-surface-900 dark:text-surface-50">{formatCurrency(asset.currentValue)}</p>
      </div>

      <div className={cn('flex items-center gap-1.5 px-3 py-2 rounded-xl mb-4', isGain ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20')}>
        {isGain ? <TrendingUp className="w-4 h-4 text-green-600" /> : <TrendingDown className="w-4 h-4 text-red-500" />}
        <span className={cn('text-sm font-semibold tabular-nums', isGain ? 'text-green-600 dark:text-green-400' : 'text-red-500')}>
          {isGain ? '+' : ''}{formatCurrency(appreciation)}
        </span>
        <span className={cn('text-xs', isGain ? 'text-green-600 dark:text-green-400' : 'text-red-500')}>
          ({isGain ? '+' : ''}{appreciationPct.toFixed(1)}%)
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-center border-t border-surface-100 dark:border-surface-700 pt-3">
        <div>
          <p className="text-xs text-surface-400">Purchase Price</p>
          <p className="text-xs font-medium text-surface-700 dark:text-surface-300 mt-0.5">{formatCurrency(asset.purchasePrice)}</p>
        </div>
        <div>
          <p className="text-xs text-surface-400">Purchased</p>
          <p className="text-xs font-medium text-surface-700 dark:text-surface-300 mt-0.5">{asset.purchaseDate ? formatDate(asset.purchaseDate, 'MMM yyyy') : '—'}</p>
        </div>
      </div>
    </Card>
  );
};
