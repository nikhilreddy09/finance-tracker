import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { recurringApi } from '@/api/recurring';
import { accountsApi } from '@/api/accounts';
import { categoriesApi } from '@/api/categories';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { RecurringCard } from './components/RecurringCard';
import { RecurringForm } from './components/RecurringForm';
import { formatCurrency } from '@/lib/formatters';

const REC_QUERY_KEY = ['recurring'];

const RecurringPage = () => {
  const qc = useQueryClient();
  const [activeFilter, setActiveFilter] = useState('all');
  const [formModal, setFormModal] = useState({ open: false, rule: null });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const { data: rules = [], isLoading } = useQuery({ queryKey: REC_QUERY_KEY, queryFn: recurringApi.list });
  const { data: accounts = [] } = useQuery({ queryKey: ['accounts'], queryFn: () => accountsApi.list() });
  const { data: categories = [] } = useQuery({ queryKey: ['categories'], queryFn: () => categoriesApi.list() });

  const filtered = rules.filter((r) => {
    if (activeFilter === 'active') return r.isActive;
    if (activeFilter === 'paused') return !r.isActive;
    return true;
  });

  const monthlyTotal = rules
    .filter((r) => r.isActive)
    .reduce((s, r) => {
      const multipliers = { daily: 30, weekly: 4.33, biweekly: 2.17, monthly: 1, quarterly: 1 / 3, yearly: 1 / 12 };
      return s + r.amount * (multipliers[r.frequency] ?? 1) * (r.type === 'expense' ? -1 : 1);
    }, 0);

  const invalidate = () => qc.invalidateQueries({ queryKey: REC_QUERY_KEY });

  const createMutation = useMutation({
    mutationFn: recurringApi.create,
    onSuccess: () => { invalidate(); toast.success('Recurring rule created'); setFormModal({ open: false, rule: null }); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => recurringApi.update(id, data),
    onSuccess: () => { invalidate(); toast.success('Rule updated'); setFormModal({ open: false, rule: null }); },
  });

  const deleteMutation = useMutation({
    mutationFn: recurringApi.delete,
    onSuccess: () => { invalidate(); toast.success('Rule deleted'); setDeleteConfirm(null); },
  });

  const toggleMutation = useMutation({
    mutationFn: recurringApi.toggle,
    onSuccess: (data) => { invalidate(); toast.success(data.isActive ? 'Rule activated' : 'Rule paused'); },
  });

  const handleSubmit = (data) => {
    if (formModal.rule) updateMutation.mutate({ id: formModal.rule._id, data });
    else createMutation.mutate(data);
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Recurring Transactions</h1>
          {!isLoading && rules.length > 0 && (
            <p className="text-sm text-surface-500 mt-0.5">
              {rules.filter((r) => r.isActive).length} active rules ·{' '}
              <span className={monthlyTotal >= 0 ? 'text-green-600 dark:text-green-400 font-medium' : 'text-red-500 font-medium'}>
                {monthlyTotal >= 0 ? '+' : ''}{formatCurrency(monthlyTotal)}/mo net
              </span>
            </p>
          )}
        </div>
        <Button onClick={() => setFormModal({ open: true, rule: null })} icon={<Plus className="w-4 h-4" />}>
          Add Rule
        </Button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 p-1 bg-surface-100 dark:bg-surface-800 rounded-xl w-fit mb-6">
        {[{ value: 'all', label: 'All' }, { value: 'active', label: 'Active' }, { value: 'paused', label: 'Paused' }].map((t) => (
          <button
            key={t.value}
            onClick={() => setActiveFilter(t.value)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
              activeFilter === t.value
                ? 'bg-white dark:bg-surface-700 text-surface-900 dark:text-surface-50 shadow-card'
                : 'text-surface-500 hover:text-surface-700 dark:hover:text-surface-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-44" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={RefreshCw}
          title="No recurring rules"
          description="Automate repeating income and expenses — they run daily at 6am."
          action={<Button onClick={() => setFormModal({ open: true, rule: null })} icon={<Plus className="w-4 h-4" />}>Add Rule</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((rule) => (
            <RecurringCard
              key={rule._id}
              rule={rule}
              onEdit={() => setFormModal({ open: true, rule })}
              onDelete={() => setDeleteConfirm(rule)}
              onToggle={() => toggleMutation.mutate(rule._id)}
              toggling={toggleMutation.isPending && toggleMutation.variables === rule._id}
            />
          ))}
        </div>
      )}

      <Modal open={formModal.open} onClose={() => setFormModal({ open: false, rule: null })} title={formModal.rule ? 'Edit Rule' : 'New Recurring Rule'} size="md">
        <RecurringForm
          rule={formModal.rule}
          accounts={accounts}
          categories={categories}
          onSubmit={handleSubmit}
          onCancel={() => setFormModal({ open: false, rule: null })}
          loading={createMutation.isPending || updateMutation.isPending}
        />
      </Modal>

      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Rule" size="sm">
        <p className="text-sm text-surface-600 dark:text-surface-400 mb-6">
          Delete <span className="font-medium text-surface-900 dark:text-surface-50">{deleteConfirm?.description}</span>? No future transactions will be created.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
          <Button variant="danger" loading={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteConfirm._id)}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
};

export default RecurringPage;
