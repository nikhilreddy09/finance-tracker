import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Receipt } from 'lucide-react';
import toast from 'react-hot-toast';
import { billsApi } from '@/api/bills';
import { categoriesApi } from '@/api/categories';
import { accountsApi } from '@/api/accounts';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { BillCard } from './components/BillCard';
import { BillForm } from './components/BillForm';
import { formatCurrency } from '@/lib/formatters';

const BILL_QUERY_KEY = ['bills'];

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'paid', label: 'Paid' },
];

const BillsPage = () => {
  const qc = useQueryClient();
  const [activeStatus, setActiveStatus] = useState('');
  const [formModal, setFormModal] = useState({ open: false, bill: null });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const { data: bills = [], isLoading } = useQuery({
    queryKey: [...BILL_QUERY_KEY, activeStatus],
    queryFn: () => billsApi.list(activeStatus ? { status: activeStatus } : {}),
  });

  const { data: categories = [] } = useQuery({ queryKey: ['categories'], queryFn: () => categoriesApi.list() });
  const { data: accounts = [] } = useQuery({ queryKey: ['accounts'], queryFn: () => accountsApi.list() });

  const createMutation = useMutation({
    mutationFn: billsApi.create,
    onSuccess: () => { qc.invalidateQueries({ queryKey: BILL_QUERY_KEY }); toast.success('Bill added'); setFormModal({ open: false, bill: null }); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => billsApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: BILL_QUERY_KEY }); toast.success('Bill updated'); setFormModal({ open: false, bill: null }); },
  });

  const deleteMutation = useMutation({
    mutationFn: billsApi.delete,
    onSuccess: () => { qc.invalidateQueries({ queryKey: BILL_QUERY_KEY }); qc.invalidateQueries({ queryKey: ['dashboard'] }); toast.success('Bill deleted'); setDeleteConfirm(null); },
  });

  const markPaidMutation = useMutation({
    mutationFn: billsApi.markPaid,
    onSuccess: () => { qc.invalidateQueries({ queryKey: BILL_QUERY_KEY }); qc.invalidateQueries({ queryKey: ['dashboard'] }); toast.success('Bill marked as paid'); },
  });

  const handleSubmit = (data) => {
    if (formModal.bill) updateMutation.mutate({ id: formModal.bill._id, data });
    else createMutation.mutate(data);
  };

  const pending = bills.filter((b) => b.status === 'pending' || b.status === 'overdue');
  const totalDue = pending.reduce((s, b) => s + b.amount, 0);
  const overdue = bills.filter((b) => b.status === 'overdue').length;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Bills</h1>
          {!isLoading && bills.length > 0 && (
            <p className="text-sm text-surface-500 mt-0.5">
              {pending.length} pending · <span className="font-medium">{formatCurrency(totalDue)}</span> due
              {overdue > 0 && <span className="text-red-500 font-medium"> · {overdue} overdue</span>}
            </p>
          )}
        </div>
        <Button onClick={() => setFormModal({ open: true, bill: null })} icon={<Plus className="w-4 h-4" />}>
          Add Bill
        </Button>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 p-1 bg-surface-100 dark:bg-surface-800 rounded-xl w-fit mb-6">
        {STATUS_TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setActiveStatus(t.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeStatus === t.value
                ? 'bg-white dark:bg-surface-700 text-surface-900 dark:text-surface-50 shadow-card'
                : 'text-surface-500 hover:text-surface-700 dark:hover:text-surface-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-44" />)}
        </div>
      ) : bills.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No bills found"
          description="Track your recurring bills and never miss a payment."
          action={<Button onClick={() => setFormModal({ open: true, bill: null })} icon={<Plus className="w-4 h-4" />}>Add Bill</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {bills.map((bill) => (
            <BillCard
              key={bill._id}
              bill={bill}
              onEdit={() => setFormModal({ open: true, bill })}
              onDelete={() => setDeleteConfirm(bill)}
              onMarkPaid={() => markPaidMutation.mutate(bill._id)}
              markingPaid={markPaidMutation.isPending && markPaidMutation.variables === bill._id}
            />
          ))}
        </div>
      )}

      <Modal open={formModal.open} onClose={() => setFormModal({ open: false, bill: null })} title={formModal.bill ? 'Edit Bill' : 'Add Bill'} size="sm">
        <BillForm
          bill={formModal.bill}
          categories={categories}
          accounts={accounts}
          onSubmit={handleSubmit}
          onCancel={() => setFormModal({ open: false, bill: null })}
          loading={createMutation.isPending || updateMutation.isPending}
        />
      </Modal>

      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Bill" size="sm">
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

export default BillsPage;
