import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Card } from './Card';
import { Skeleton } from './Skeleton';

export const StatCard = ({ title, value, subtitle, icon: Icon, trend, trendLabel, color = '#3b5bff', loading, className }) => {
  if (loading) return (
    <Card className={cn('p-6', className)}>
      <Skeleton className="h-4 w-1/2 mb-3" />
      <Skeleton className="h-8 w-2/3 mb-2" />
      <Skeleton className="h-3 w-1/3" />
    </Card>
  );

  const trendPositive = trend > 0;
  const trendNeutral = trend === 0 || trend == null;

  return (
    <Card className={cn('p-6 relative overflow-hidden', className)}>
      <div className="flex items-start justify-between mb-4">
        <p className="text-sm font-medium text-surface-500 dark:text-surface-400">{title}</p>
        {Icon && (
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${color}20` }}>
            <Icon className="w-5 h-5" style={{ color }} />
          </div>
        )}
      </div>
      <p className="text-2xl font-bold text-surface-900 dark:text-surface-50 mb-1">{value}</p>
      {(subtitle || trend != null) && (
        <div className="flex items-center gap-2">
          {trend != null && (
            <span className={cn('inline-flex items-center gap-0.5 text-xs font-medium', trendNeutral ? 'text-surface-400' : trendPositive ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400')}>
              {trendNeutral ? <Minus className="h-3 w-3" /> : trendPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {Math.abs(trend).toFixed(1)}%
            </span>
          )}
          {subtitle && <span className="text-xs text-surface-400">{subtitle}</span>}
          {trendLabel && <span className="text-xs text-surface-400">{trendLabel}</span>}
        </div>
      )}
    </Card>
  );
};
