import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Home } from 'lucide-react';
import toast from 'react-hot-toast';
import { assetsApi } from '@/api/assets';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { AssetCard } from './components/AssetCard';
import { AssetForm } from './components/AssetForm';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/cn';

const ASSET_QUERY_KEY = ['assets'];

const TYPE_TABS = [
  { value: '', label: 'All' },
  { value: 'house', label: 'House' },
  { value: 'car', label: 'Car' },
  { value: 'property', label: 'Property' },
  { value: 'gold', label: 'Gold' },
  { value: 'jewelry', label: 'Jewelry' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'retirement', label: 'Retirement' },
  { value: 'other', label: 'Other' },
];

const AssetsPage = () => {
  const qc = useQueryClient();
  const [activeType, setActiveType] = useState('');
  const [formModal, setFormModal] = useState({ open: false, asset: null });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const { data: assets = [], isLoading } = useQuery({
    queryKey: [...ASSET_QUERY_KEY, activeType],
    queryFn: () => assetsApi.list(activeType ? { type: activeType } : {}),
  });

  const totalValue = assets.reduce((s, a) => s + a.currentValue, 0);
  const totalCost = assets.reduce((s, a) => s + a.purchasePrice, 0);
  const totalAppreciation = totalValue - totalCost;

  const invalidate = () => { qc.invalidateQueries({ queryKey: ASSET_QUERY_KEY }); qc.invalidateQueries({ queryKey: ['dashboard'] }); };

  const createMutation = useMutation({
    mutationFn: assetsApi.create,
    onSuccess: () => { invalidate(); toast.success('Asset added'); setFormModal({ open: false, asset: null }); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => assetsApi.update(id, data),
    onSuccess: () => { invalidate(); toast.success('Asset updated'); setFormModal({ open: false, asset: null }); },
  });

  const deleteMutation = useMutation({
    mutationFn: assetsApi.delete,
    onSuccess: () => { invalidate(); toast.success('Asset deleted'); setDeleteConfirm(null); },
  });

  const handleSubmit = (data) => {
    if (formModal.asset) updateMutation.mutate({ id: formModal.asset._id, data });
    else createMutation.mutate(data);
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Assets</h1>
          {!isLoading && assets.length > 0 && (
            <p className="text-sm text-surface-500 mt-0.5">
              {assets.length} asset{assets.length !== 1 ? 's' : ''} ·{' '}
              <span className="font-medium text-surface-700 dark:text-surface-300">{formatCurrency(totalValue)}</span> total value
            </p>
          )}
        </div>
        <Button onClick={() => setFormModal({ open: true, asset: null })} icon={<Plus className="w-4 h-4" />}>
          Add Asset
        </Button>
      </div>

      {/* Summary */}
      {!isLoading && assets.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Total Value', value: formatCurrency(totalValue), color: 'text-surface-900 dark:text-surface-50' },
            { label: 'Total Cost', value: formatCurrency(totalCost), color: 'text-surface-900 dark:text-surface-50' },
            {
              label: 'Appreciation',
              value: `${totalAppreciation >= 0 ? '+' : ''}${formatCurrency(totalAppreciation)}`,
              color: totalAppreciation >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-500',
            },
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-44" />)}
        </div>
      ) : assets.length === 0 ? (
        <EmptyState
          icon={Home}
          title="No assets yet"
          description="Track real estate, vehicles, gold, and other physical assets."
          action={<Button onClick={() => setFormModal({ open: true, asset: null })} icon={<Plus className="w-4 h-4" />}>Add Asset</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {assets.map((asset) => (
            <AssetCard
              key={asset._id}
              asset={asset}
              onEdit={() => setFormModal({ open: true, asset })}
              onDelete={() => setDeleteConfirm(asset)}
            />
          ))}
        </div>
      )}

      <Modal open={formModal.open} onClose={() => setFormModal({ open: false, asset: null })} title={formModal.asset ? 'Edit Asset' : 'Add Asset'} size="sm">
        <AssetForm
          asset={formModal.asset}
          onSubmit={handleSubmit}
          onCancel={() => setFormModal({ open: false, asset: null })}
          loading={createMutation.isPending || updateMutation.isPending}
        />
      </Modal>

      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Asset" size="sm">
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

export default AssetsPage;
