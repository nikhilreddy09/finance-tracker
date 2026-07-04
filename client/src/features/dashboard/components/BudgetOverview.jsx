import { useNavigate } from 'react-router-dom';
import { Target } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatCurrency } from '@/lib/formatters';

export const BudgetOverview = ({ data, loading }) => {
  const navigate = useNavigate();
  const budgets = data?.budgets ?? [];

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="section-title">Budget Overview</h2>
        <button onClick={() => navigate('/budgets')} className="btn-ghost text-xs px-2 py-1">View all</button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3.5 w-20" />
              </div>
              <Skeleton className="h-2" />
            </div>
          ))}
        </div>
      ) : budgets.length === 0 ? (
        <div className="text-center py-8">
          <Target className="w-8 h-8 mx-auto mb-2 text-surface-300" />
          <p className="text-sm text-surface-400 mb-3">No active budgets</p>
          <button onClick={() => navigate('/budgets')} className="btn-primary text-xs px-3 py-1.5">Create Budget</button>
        </div>
      ) : (
        <div className="space-y-4">
          {budgets.map((budget) => {
            const spent = budget.spent ?? 0;
            const pct = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
            return (
              <div key={budget._id}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-surface-900 dark:text-surface-50">{budget.name}</span>
                    {budget.category && (
                      <span className="text-xs text-surface-400">· {budget.category.name}</span>
                    )}
                  </div>
                  <span className="text-xs text-surface-500 tabular-nums">
                    {formatCurrency(spent)} / {formatCurrency(budget.amount)}
                  </span>
                </div>
                <ProgressBar value={pct} max={100} size="sm" />
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};
