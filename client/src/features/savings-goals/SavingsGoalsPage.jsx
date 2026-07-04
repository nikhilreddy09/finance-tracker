import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, PiggyBank } from 'lucide-react';
import toast from 'react-hot-toast';
import { savingsGoalsApi } from '@/api/savingsGoals';
import { accountsApi } from '@/api/accounts';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { GoalCard } from './components/GoalCard';
import { GoalForm } from './components/GoalForm';
import { DepositForm } from './components/DepositForm';
import { formatCurrency } from '@/lib/formatters';

const GOAL_QUERY_KEY = ['savings-goals'];

const SavingsGoalsPage = () => {
  const qc = useQueryClient();
  const [showCompleted, setShowCompleted] = useState(false);
  const [formModal, setFormModal] = useState({ open: false, goal: null });
  const [depositModal, setDepositModal] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const { data: goals = [], isLoading } = useQuery({
    queryKey: GOAL_QUERY_KEY,
    queryFn: savingsGoalsApi.list,
  });
  const { data: accounts = [] } = useQuery({ queryKey: ['accounts'], queryFn: () => accountsApi.list() });

  const active = goals.filter((g) => !g.isCompleted);
  const completed = goals.filter((g) => g.isCompleted);
  const displayed = showCompleted ? completed : active;

  const totalSaved = active.reduce((s, g) => s + g.savedAmount, 0);
  const totalTarget = active.reduce((s, g) => s + g.targetAmount, 0);

  const invalidate = () => { qc.invalidateQueries({ queryKey: GOAL_QUERY_KEY }); qc.invalidateQueries({ queryKey: ['dashboard'] }); };

  const createMutation = useMutation({
    mutationFn: savingsGoalsApi.create,
    onSuccess: () => { invalidate(); toast.success('Goal created'); setFormModal({ open: false, goal: null }); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => savingsGoalsApi.update(id, data),
    onSuccess: () => { invalidate(); toast.success('Goal updated'); setFormModal({ open: false, goal: null }); },
  });

  const deleteMutation = useMutation({
    mutationFn: savingsGoalsApi.delete,
    onSuccess: () => { invalidate(); toast.success('Goal deleted'); setDeleteConfirm(null); },
  });

  const depositMutation = useMutation({
    mutationFn: ({ id, amount }) => savingsGoalsApi.deposit(id, amount),
    onSuccess: (data) => {
      invalidate();
      if (data.isCompleted) toast.success('🎉 Goal completed!');
      else toast.success('Deposit recorded');
      setDepositModal(null);
    },
  });

  const handleSubmit = (data) => {
    if (formModal.goal) updateMutation.mutate({ id: formModal.goal._id, data });
    else createMutation.mutate(data);
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Savings Goals</h1>
          {!isLoading && active.length > 0 && (
            <p className="text-sm text-surface-500 mt-0.5">
              {formatCurrency(totalSaved)} saved of {formatCurrency(totalTarget)} across {active.length} goal{active.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        <Button onClick={() => setFormModal({ open: true, goal: null })} icon={<Plus className="w-4 h-4" />}>
          Add Goal
        </Button>
      </div>

      {/* Active / Completed toggle */}
      <div className="flex gap-1 p-1 bg-surface-100 dark:bg-surface-800 rounded-xl w-fit mb-6">
        {[
          { label: `Active (${active.length})`, value: false },
          { label: `Completed (${completed.length})`, value: true },
        ].map(({ label, value }) => (
          <button
            key={String(value)}
            onClick={() => setShowCompleted(value)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
              showCompleted === value
                ? 'bg-white dark:bg-surface-700 text-surface-900 dark:text-surface-50 shadow-card'
                : 'text-surface-500 hover:text-surface-700 dark:hover:text-surface-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-56" />)}
        </div>
      ) : displayed.length === 0 ? (
        <EmptyState
          icon={PiggyBank}
          title={showCompleted ? 'No completed goals yet' : 'No active goals'}
          description={showCompleted ? 'Complete a goal to see it here.' : 'Set a savings target and track your progress.'}
          action={!showCompleted && <Button onClick={() => setFormModal({ open: true, goal: null })} icon={<Plus className="w-4 h-4" />}>Add Goal</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayed.map((goal) => (
            <GoalCard
              key={goal._id}
              goal={goal}
              onEdit={() => setFormModal({ open: true, goal })}
              onDelete={() => setDeleteConfirm(goal)}
              onDeposit={() => setDepositModal(goal)}
            />
          ))}
        </div>
      )}

      {/* Create / Edit */}
      <Modal open={formModal.open} onClose={() => setFormModal({ open: false, goal: null })} title={formModal.goal ? 'Edit Goal' : 'New Savings Goal'} size="sm">
        <GoalForm
          goal={formModal.goal}
          accounts={accounts}
          onSubmit={handleSubmit}
          onCancel={() => setFormModal({ open: false, goal: null })}
          loading={createMutation.isPending || updateMutation.isPending}
        />
      </Modal>

      {/* Deposit */}
      <Modal open={!!depositModal} onClose={() => setDepositModal(null)} title={`Add to "${depositModal?.name}"`} size="sm">
        <DepositForm
          goal={depositModal}
          onSubmit={({ amount }) => depositMutation.mutate({ id: depositModal._id, amount })}
          onCancel={() => setDepositModal(null)}
          loading={depositMutation.isPending}
        />
      </Modal>

      {/* Delete */}
      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Goal" size="sm">
        <p className="text-sm text-surface-600 dark:text-surface-400 mb-6">
          Delete <span className="font-medium text-surface-900 dark:text-surface-50">{deleteConfirm?.name}</span>? This cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
          <Button variant="danger" loading={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteConfirm._id)}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
};

export default SavingsGoalsPage;
