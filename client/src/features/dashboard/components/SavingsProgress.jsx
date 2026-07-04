import { useNavigate } from 'react-router-dom';
import { PiggyBank } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatCurrency } from '@/lib/formatters';

export const SavingsProgress = ({ data, loading }) => {
  const navigate = useNavigate();
  const goals = (data?.savingsGoals ?? []).filter((g) => !g.isCompleted);

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="section-title">Savings Goals</h2>
        <button onClick={() => navigate('/savings-goals')} className="btn-ghost text-xs px-2 py-1">View all</button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3.5 w-16" />
              </div>
              <Skeleton className="h-2" />
            </div>
          ))}
        </div>
      ) : goals.length === 0 ? (
        <div className="text-center py-6">
          <PiggyBank className="w-8 h-8 mx-auto mb-2 text-surface-300" />
          <p className="text-sm text-surface-400 mb-3">No active savings goals</p>
          <button onClick={() => navigate('/savings-goals')} className="btn-primary text-xs px-3 py-1.5">Add Goal</button>
        </div>
      ) : (
        <div className="space-y-4">
          {goals.slice(0, 3).map((goal) => {
            const pct = goal.targetAmount > 0 ? (goal.savedAmount / goal.targetAmount) * 100 : 0;
            return (
              <div key={goal._id}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-surface-900 dark:text-surface-50 truncate max-w-[140px]">{goal.name}</span>
                  <span className="text-xs text-surface-500 tabular-nums flex-shrink-0">
                    {pct.toFixed(0)}%
                  </span>
                </div>
                <ProgressBar value={pct} max={100} size="sm" />
                <div className="flex justify-between mt-1">
                  <span className="text-xs text-surface-400">{formatCurrency(goal.savedAmount)} saved</span>
                  <span className="text-xs text-surface-400">{formatCurrency(goal.targetAmount)} goal</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};
