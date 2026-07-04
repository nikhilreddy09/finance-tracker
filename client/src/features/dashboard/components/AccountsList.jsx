import { useNavigate } from 'react-router-dom';
import { CreditCard, Plus } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/cn';

const TYPE_COLORS = {
  checking: '#3b5bff',
  savings: '#22c55e',
  credit: '#ef4444',
  investment: '#f59e0b',
  cash: '#64748b',
};

export const AccountsList = ({ data, loading }) => {
  const navigate = useNavigate();
  const accounts = data?.accounts ?? [];

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="section-title">Accounts</h2>
        <button onClick={() => navigate('/accounts')} className="btn-ghost text-xs px-2 py-1">View all</button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}
        </div>
      ) : accounts.length === 0 ? (
        <div className="text-center py-8">
          <CreditCard className="w-8 h-8 mx-auto mb-2 text-surface-300" />
          <p className="text-sm text-surface-400 mb-3">No accounts yet</p>
          <button onClick={() => navigate('/accounts')} className="btn-primary text-xs px-3 py-1.5">
            <Plus className="w-3 h-3" /> Add Account
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {accounts.slice(0, 5).map((account) => (
            <div
              key={account._id}
              onClick={() => navigate('/accounts')}
              className="flex items-center justify-between p-3 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-700/50 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                  style={{ backgroundColor: account.color || TYPE_COLORS[account.type] || '#64748b' }}
                >
                  {account.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-surface-900 dark:text-surface-50 leading-tight">{account.name}</p>
                  <p className="text-xs text-surface-400 capitalize">{account.type}</p>
                </div>
              </div>
              <p className={cn('text-sm font-semibold tabular-nums', account.balance < 0 ? 'expense-text' : 'text-surface-900 dark:text-surface-50')}>
                {formatCurrency(account.balance)}
              </p>
            </div>
          ))}
          {accounts.length > 5 && (
            <button onClick={() => navigate('/accounts')} className="w-full text-xs text-brand-500 hover:text-brand-600 py-2 text-center">
              +{accounts.length - 5} more accounts
            </button>
          )}
        </div>
      )}
    </Card>
  );
};
