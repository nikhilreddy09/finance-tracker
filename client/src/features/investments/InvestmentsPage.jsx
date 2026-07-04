import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { investmentsApi } from '@/api/investments';
import { accountsApi } from '@/api/accounts';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { InvestmentCard } from './components/InvestmentCard';
import { InvestmentForm } from './components/InvestmentForm';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/cn';

const INV_QUERY_KEY = ['investments'];

const TYPE_TABS = [
  { value: '', label: 'All' },
  { value: 'stock', label: 'Stocks' },
  { value: 'etf', label: 'ETFs' },
  { value: 'mutual_fund', label: 'Mutual Funds' },
  { value: 'crypto', label: 'Crypto' },
  { value: 'gold', label: 'Gold' },
  { value: 'bond', label: 'Bonds' },
  { value: 'other', label: 'Other' },
];

const InvestmentsPage = () => {
  const qc = useQueryClient();
  const [activeType, setActiveType] = useState('');
  const [formModal, setFormModal] = useState({ open: false, investment: null });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const { data: investments = [], isLoading } = useQuery({
    queryKey: [...INV_QUERY_KEY, activeType],
    queryFn: () => investmentsApi.list(activeType ? { type: activeType } : {}),
  });
  const { data: accounts = [] } = useQuery({ queryKey: ['accounts'], queryFn: () => accountsApi.list() });

  const totalValue = investments.reduce((s, i) => s + i.currentValue, 0);
  const totalCost = investments.reduce((s, i) => s + (i.totalCost ?? i.purchasePrice * i.quantity), 0);
  const totalGainLoss = totalValue - totalCost;
  const totalGainLossPct = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;

  const invalidate = () => { qc.invalidateQueries({ queryKey: INV_QUERY_KEY }); qc.invalidateQueries({ queryKey: ['dashboard'] }); };

  const createMutation = useMutation({
    mutationFn: investmentsApi.create,
    onSuccess: () => { invalidate(); toast.success('Investment added'); setFormModal({ open: false, investment: null }); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => investmentsApi.update(id, data),
    onSuccess: () => { invalidate(); toast.success('Investment updated'); setFormModal({ open: false, investment: null }); },
  });

  const deleteMutation = useMutation({
    mutationFn: investmentsApi.delete,
    onSuccess: () => { invalidate(); toast.success('Investment deleted'); setDeleteConfirm(null); },
  });

  const handleSubmit = (data) => {
    if (formModal.investment) updateMutation.mutate({ id: formModal.investment._id, data });
    else createMutation.mutate(data);
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Investments</h1>
          {!isLoading && investments.length > 0 && (
            <p className="text-sm text-surface-500 mt-0.5">
              {investments.length} holding{investments.length !== 1 ? 's' : ''} ·{' '}
              <span className="font-medium text-surface-700 dark:text-surface-300">{formatCurrency(totalValue)}</span> total value
            </p>
          )}
        </div>
        <Button onClick={() => setFormModal({ open: true, investment: null })} icon={<Plus className="w-4 h-4" />}>
          Add Investment
        </Button>
      </div>

      {/* Portfolio summary */}
      {!isLoading && investments.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Portfolio Value', value: formatCurrency(totalValue), color: 'text-surface-900 dark:text-surface-50' },
            { label: 'Total Cost', value: formatCurrency(totalCost), color: 'text-surface-900 dark:text-surface-50' },
            {
              label: 'Total Gain / Loss',
              value: `${totalGainLoss >= 0 ? '+' : ''}${formatCurrency(totalGainLoss)} (${totalGainLossPct >= 0 ? '+' : ''}${totalGainLossPct.toFixed(2)}%)`,
              color: totalGainLoss >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-500',
            },
          ].map(({ label, value, color }) => (
            <div key={label} className="card p-4 text-center">
              <p className="text-xs text-surface-400 mb-1">{label}</p>
              <p className={cn('text-lg font-bold tabular-nums', color)}>{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Type filter tabs - scrollable */}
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48" />)}
        </div>
      ) : investments.length === 0 ? (
        <EmptyState
          icon={TrendingUp}
          title="No investments yet"
          description="Track your stocks, ETFs, crypto, and more."
          action={<Button onClick={() => setFormModal({ open: true, investment: null })} icon={<Plus className="w-4 h-4" />}>Add Investment</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {investments.map((inv) => (
            <InvestmentCard
              key={inv._id}
              investment={inv}
              onEdit={() => setFormModal({ open: true, investment: inv })}
              onDelete={() => setDeleteConfirm(inv)}
            />
          ))}
        </div>
      )}

      <Modal open={formModal.open} onClose={() => setFormModal({ open: false, investment: null })} title={formModal.investment ? 'Edit Investment' : 'Add Investment'} size="sm">
        <InvestmentForm
          investment={formModal.investment}
          accounts={accounts}
          onSubmit={handleSubmit}
          onCancel={() => setFormModal({ open: false, investment: null })}
          loading={createMutation.isPending || updateMutation.isPending}
        />
      </Modal>

      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Investment" size="sm">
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

export default InvestmentsPage;
