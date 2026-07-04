import { useState } from 'react';
import { Plus, X, ArrowUpCircle, ArrowDownCircle, ArrowLeftRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/cn';

export const QuickActions = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const actions = [
    { label: 'Add Income', icon: ArrowDownCircle, color: 'text-green-500', href: '/transactions?type=income' },
    { label: 'Add Expense', icon: ArrowUpCircle, color: 'text-red-500', href: '/transactions?type=expense' },
    { label: 'Transfer', icon: ArrowLeftRight, color: 'text-blue-500', href: '/transactions?type=transfer' },
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="btn-primary"
        aria-label="Quick actions"
      >
        {open ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        <span className="hidden sm:inline">Add Transaction</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 z-20 bg-white dark:bg-surface-800 rounded-2xl shadow-card-hover border border-surface-100 dark:border-surface-700 p-2 min-w-[180px] animate-scale-in">
            {actions.map(({ label, icon: Icon, color, href }) => (
              <button
                key={label}
                onClick={() => { setOpen(false); navigate(href); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-700 transition-colors text-left"
              >
                <Icon className={cn('w-4 h-4', color)} />
                <span className="text-sm font-medium text-surface-700 dark:text-surface-200">{label}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
