import { cn } from '@/lib/cn';

export const Card = ({ className, children, hover, ...props }) => (
  <div
    className={cn(
      'bg-white dark:bg-surface-900 rounded-lg border border-surface-200 dark:border-surface-800',
      hover && 'transition-colors duration-150 hover:border-surface-300 dark:hover:border-surface-700 cursor-pointer',
      className,
    )}
    {...props}
  >
    {children}
  </div>
);

export const CardHeader = ({ className, children, ...props }) => (
  <div className={cn('p-6 pb-0', className)} {...props}>
    {children}
  </div>
);

export const CardContent = ({ className, children, ...props }) => (
  <div className={cn('p-6', className)} {...props}>
    {children}
  </div>
);

export const CardFooter = ({ className, children, ...props }) => (
  <div className={cn('px-6 pb-6 pt-0', className)} {...props}>
    {children}
  </div>
);
