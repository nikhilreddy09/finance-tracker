import { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

export const Select = forwardRef(({ className, label, error, hint, options = [], placeholder, ...props }, ref) => (
  <div className="w-full">
    {label && (
      <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">
        {label}
        {props.required && <span className="text-red-500 ml-1">*</span>}
      </label>
    )}
    <div className="relative">
      <select
        ref={ref}
        className={cn(
          'w-full rounded-md border border-surface-300 dark:border-surface-700',
          'bg-white dark:bg-surface-900 text-surface-900 dark:text-surface-50',
          'text-sm px-3 py-2 pr-9 appearance-none cursor-pointer',
          'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent',
          'transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
          error && 'border-red-500 focus:ring-red-500',
          className,
        )}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-surface-400 pointer-events-none" />
    </div>
    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    {hint && !error && <p className="mt-1 text-xs text-surface-500">{hint}</p>}
  </div>
));

Select.displayName = 'Select';
