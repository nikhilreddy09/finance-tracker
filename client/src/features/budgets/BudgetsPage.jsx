import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import { budgetsApi } from '@/api/budgets';
import { categoriesApi } from '@/api/categories';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { BudgetCard } from './components/BudgetCard';
import { BudgetForm } from './components/BudgetForm';

const BUDGET_QUERY_KEY = ['budgets'];

const BudgetsPage = () => {
  const qc = useQueryClient();
  const [formModal, setFormModal] = useState({ open: false, budget: null });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const { data: budgets = [], isLoading } = useQuery({
    queryKey: BUDGET_QUERY_KEY,
    queryFn: budgetsApi.list,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.list({ type: 'expense' }),
  });

  const createMutation = useMutation({
    mutationFn: budgetsApi.create,
    onSuccess: () => { qc.invalidateQueries({ queryKey: BUDGET_QUERY_KEY }); toast.success('Budget created'); setFormModal({ open: false, budget: null }); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => budgetsApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: BUDGET_QUERY_KEY }); toast.success('Budget updated'); setFormModal({ open: false, budget: null }); },
  });

  const deleteMutation = useMutation({
    mutationFn: budgetsApi.delete,
    onSuccess: () => { qc.invalidateQueries({ queryKey: BUDGET_QUERY_KEY }); qc.invalidateQueries({ queryKey: ['dashboard'] }); toast.success('Budget deleted'); setDeleteConfirm(null); },
  });

  const handleSubmit = (data) => {
    if (formModal.budget) {
      updateMutation.mutate({ id: formModal.budget._id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const totalBudgeted = budgets.reduce((s, b) => s + b.amount, 0);
  const totalSpent = budgets.reduce((s, b) => s + (b.spent ?? 0), 0);
  const overBudget = budgets.filter((b) => (b.spent ?? 0) > b.amount).length;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Budgets</h1>
          {!isLoading && budgets.length > 0 && (
            <p className="text-sm text-surface-500 mt-0.5">
              {budgets.length} active · {overBudget > 0 && <span className="text-red-500 font-medium">{overBudget} over budget</span>}
            </p>
          )}
        </div>
        <Button onClick={() => setFormModal({ open: true, budget: null })} icon={<Plus className="w-4 h-4" />}>
          Add Budget
        </Button>
      </div>

      {/* Summary bar */}
      {!isLoading && budgets.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Total Budgeted', value: totalBudgeted, color: 'text-brand-600 dark:text-brand-400' },
            { label: 'Total Spent', value: totalSpent, color: totalSpent > totalBudgeted ? 'text-red-500' : 'text-surface-900 dark:text-surface-50' },
            { label: 'Remaining', value: Math.max(0, totalBudgeted - totalSpent), color: 'text-green-600 dark:text-green-400' },
          ].map(({ label, value, color }) => (
            <div key={label} className="card p-4 text-center">
              <p className="text-xs text-surface-400 mb-1">{label}</p>
              <p className={`text-xl font-bold tabular-nums ${color}`}>
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)}
              </p>
            </div>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-40" />)}
        </div>
      ) : budgets.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No budgets yet"
          description="Set spending limits per category to stay on track."
          action={<Button onClick={() => setFormModal({ open: true, budget: null })} icon={<Plus className="w-4 h-4" />}>Add Budget</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((budget) => (
            <BudgetCard
              key={budget._id}
              budget={budget}
              onEdit={() => setFormModal({ open: true, budget })}
              onDelete={() => setDeleteConfirm(budget)}
            />
          ))}
        </div>
      )}

      <Modal
        open={formModal.open}
        onClose={() => setFormModal({ open: false, budget: null })}
        title={formModal.budget ? 'Edit Budget' : 'Add Budget'}
        size="sm"
      >
        <BudgetForm
          budget={formModal.budget}
          categories={categories}
          onSubmit={handleSubmit}
          onCancel={() => setFormModal({ open: false, budget: null })}
          loading={createMutation.isPending || updateMutation.isPending}
        />
      </Modal>

      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Budget" size="sm">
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

export default BudgetsPage;
