import { forwardRef } from 'react';
import { cn } from '@/lib/cn';

export const Input = forwardRef(({ className, label, error, hint, prefix, suffix, ...props }, ref) => (
  <div className="w-full">
    {label && (
      <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">
        {label}
        {props.required && <span className="text-red-500 ml-1">*</span>}
      </label>
    )}
    <div className="relative flex items-center">
      {prefix && (
        <span className="absolute left-3 text-surface-400 pointer-events-none text-sm">{prefix}</span>
      )}
      <input
        ref={ref}
        className={cn(
          'w-full rounded-md border border-surface-300 dark:border-surface-700',
          'bg-white dark:bg-surface-900 text-surface-900 dark:text-surface-50',
          'placeholder:text-surface-400 dark:placeholder:text-surface-600 text-sm py-2',
          'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent',
          'transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
          prefix ? 'pl-9' : 'px-3',
          suffix ? 'pr-9' : 'pr-3',
          error && 'border-red-500 focus:ring-red-500',
          className,
        )}
        {...props}
      />
      {suffix && (
        <span className="absolute right-3 text-surface-400 pointer-events-none text-sm">{suffix}</span>
      )}
    </div>
    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    {hint && !error && <p className="mt-1 text-xs text-surface-500">{hint}</p>}
  </div>
));

Input.displayName = 'Input';
