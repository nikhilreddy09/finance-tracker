import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';
import { liabilitiesApi } from '@/api/liabilities';
import { accountsApi } from '@/api/accounts';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { LiabilityCard } from './components/LiabilityCard';
import { LiabilityForm } from './components/LiabilityForm';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/cn';

const LIA_QUERY_KEY = ['liabilities'];

const TYPE_TABS = [
  { value: '', label: 'All' },
  { value: 'mortgage', label: 'Mortgage' },
  { value: 'car_loan', label: 'Car Loan' },
  { value: 'personal_loan', label: 'Personal' },
  { value: 'student_loan', label: 'Student' },
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'other', label: 'Other' },
];

const LiabilitiesPage = () => {
  const qc = useQueryClient();
  const [activeType, setActiveType] = useState('');
  const [formModal, setFormModal] = useState({ open: false, liability: null });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const { data: liabilities = [], isLoading } = useQuery({
    queryKey: [...LIA_QUERY_KEY, activeType],
    queryFn: () => liabilitiesApi.list(activeType ? { type: activeType } : {}),
  });
  const { data: accounts = [] } = useQuery({ queryKey: ['accounts'], queryFn: () => accountsApi.list() });

  const totalOwed = liabilities.reduce((s, l) => s + l.currentBalance, 0);
  const totalOriginal = liabilities.reduce((s, l) => s + l.originalBalance, 0);
  const totalPaidOff = totalOriginal - totalOwed;
  const totalMonthly = liabilities.reduce((s, l) => s + (l.monthlyPayment || 0), 0);

  const invalidate = () => { qc.invalidateQueries({ queryKey: LIA_QUERY_KEY }); qc.invalidateQueries({ queryKey: ['dashboard'] }); };

  const createMutation = useMutation({
    mutationFn: liabilitiesApi.create,
    onSuccess: () => { invalidate(); toast.success('Liability added'); setFormModal({ open: false, liability: null }); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => liabilitiesApi.update(id, data),
    onSuccess: () => { invalidate(); toast.success('Liability updated'); setFormModal({ open: false, liability: null }); },
  });

  const deleteMutation = useMutation({
    mutationFn: liabilitiesApi.delete,
    onSuccess: () => { invalidate(); toast.success('Liability deleted'); setDeleteConfirm(null); },
  });

  const handleSubmit = (data) => {
    if (formModal.liability) updateMutation.mutate({ id: formModal.liability._id, data });
    else createMutation.mutate(data);
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Liabilities</h1>
          {!isLoading && liabilities.length > 0 && (
            <p className="text-sm text-surface-500 mt-0.5">
              {liabilities.length} debt{liabilities.length !== 1 ? 's' : ''} ·{' '}
              <span className="font-medium text-red-500">{formatCurrency(totalOwed)}</span> total owed
            </p>
          )}
        </div>
        <Button onClick={() => setFormModal({ open: true, liability: null })} icon={<Plus className="w-4 h-4" />}>
          Add Liability
        </Button>
      </div>

      {/* Summary */}
      {!isLoading && liabilities.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Total Owed', value: formatCurrency(totalOwed), color: 'text-red-500' },
            { label: 'Total Paid Off', value: formatCurrency(totalPaidOff), color: 'text-green-600 dark:text-green-400' },
            { label: 'Monthly Payments', value: formatCurrency(totalMonthly), color: 'text-surface-900 dark:text-surface-50' },
          ].map(({ label, value, color }) => (
            <div key={label} className="card p-4 text-center">
              <p className="text-xs text-surface-400 mb-1">{label}</p>
              <p className={cn('text-lg font-bold tabular-nums', color)}>{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Type tabs */}
      <div className="flex gap-1 p-1 bg-surface-100 dark:bg-surface-800 rounded-xl w-fit mb-6 overflow-x-auto no-scrollbar">
        {TYPE_TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setActiveType(t.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
              activeType === t.value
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
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-52" />)}
        </div>
      ) : liabilities.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No liabilities yet"
          description="Track mortgages, loans, and other debts."
          action={<Button onClick={() => setFormModal({ open: true, liability: null })} icon={<Plus className="w-4 h-4" />}>Add Liability</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {liabilities.map((liability) => (
            <LiabilityCard
              key={liability._id}
              liability={liability}
              onEdit={() => setFormModal({ open: true, liability })}
              onDelete={() => setDeleteConfirm(liability)}
            />
          ))}
        </div>
      )}

      <Modal open={formModal.open} onClose={() => setFormModal({ open: false, liability: null })} title={formModal.liability ? 'Edit Liability' : 'Add Liability'} size="sm">
        <LiabilityForm
          liability={formModal.liability}
          accounts={accounts}
          onSubmit={handleSubmit}
          onCancel={() => setFormModal({ open: false, liability: null })}
          loading={createMutation.isPending || updateMutation.isPending}
        />
      </Modal>

      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Liability" size="sm">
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

export default LiabilitiesPage;
