import { cn } from '@/lib/cn';

export const EmptyState = ({ icon: Icon, title, description, action, className }) => (
  <div className={cn('flex flex-col items-center justify-center py-16 text-center', className)}>
    {Icon && (
      <div className="w-14 h-14 rounded-lg bg-surface-100 dark:bg-surface-800 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-surface-400" />
      </div>
    )}
    <h3 className="text-base font-semibold text-surface-900 dark:text-surface-50 mb-1">{title}</h3>
    {description && <p className="text-sm text-surface-500 dark:text-surface-400 max-w-xs">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);
