import { cn } from '@/lib/cn';

export const ProgressBar = ({ value = 0, max = 100, className, color, showLabel, size = 'md' }) => {
  const percent = Math.min(100, Math.max(0, (value / max) * 100));
  const auto = percent >= 100 ? '#ef4444' : percent >= 80 ? '#f59e0b' : '#22c55e';
  const fill = color ?? auto;

  const heights = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-3.5' };

  return (
    <div className="w-full">
      <div className={cn('w-full bg-surface-100 dark:bg-surface-700 rounded-full overflow-hidden', heights[size], className)}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${percent}%`, backgroundColor: fill }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between mt-1">
          <span className="text-xs text-surface-500">{percent.toFixed(0)}%</span>
        </div>
      )}
    </div>
  );
};
