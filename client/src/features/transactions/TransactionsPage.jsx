import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { Plus, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { transactionsApi } from '@/api/transactions';
import { accountsApi } from '@/api/accounts';
import { categoriesApi } from '@/api/categories';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { TransactionFilters } from './components/TransactionFilters';
import { TransactionTable } from './components/TransactionTable';
import { TransactionForm } from './components/TransactionForm';

export const TX_QUERY_KEY = ['transactions'];

const TransactionsPage = () => {
  const qc = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [formModal, setFormModal] = useState({ open: false, tx: null });
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);

  // Build query params from URL search params
  const filters = {
    type: searchParams.get('type') || '',
    account: searchParams.get('account') || '',
    category: searchParams.get('category') || '',
    search: searchParams.get('search') || '',
    startDate: searchParams.get('startDate') || '',
    endDate: searchParams.get('endDate') || '',
    page: Number(searchParams.get('page') || 1),
    limit: 25,
    sortBy: searchParams.get('sortBy') || 'date',
    sortOrder: searchParams.get('sortOrder') || 'desc',
  };

  const setFilter = useCallback((key, value) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value); else next.delete(key);
      if (key !== 'page') next.delete('page');
      return next;
    });
    setSelectedIds([]);
  }, [setSearchParams]);

  const { data, isLoading } = useQuery({
    queryKey: [...TX_QUERY_KEY, filters],
    queryFn: () => transactionsApi.list(Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''))),
    keepPreviousData: true,
  });

  const { data: accounts = [] } = useQuery({ queryKey: ['accounts'], queryFn: () => accountsApi.list() });
  const { data: categories = [] } = useQuery({ queryKey: ['categories'], queryFn: () => categoriesApi.list() });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: TX_QUERY_KEY });
    qc.invalidateQueries({ queryKey: ['dashboard'] });
    qc.invalidateQueries({ queryKey: ['accounts'] });
  };

  const createMutation = useMutation({
    mutationFn: transactionsApi.create,
    onSuccess: () => { invalidate(); toast.success('Transaction added'); setFormModal({ open: false, tx: null }); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => transactionsApi.update(id, data),
    onSuccess: () => { invalidate(); toast.success('Transaction updated'); setFormModal({ open: false, tx: null }); },
  });

  const deleteMutation = useMutation({
    mutationFn: transactionsApi.delete,
    onSuccess: () => { invalidate(); toast.success('Transaction deleted'); setDeleteConfirm(null); setSelectedIds([]); },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: (ids) => transactionsApi.bulk({ action: 'delete', ids }),
    onSuccess: () => { invalidate(); toast.success(`${selectedIds.length} transactions deleted`); setSelectedIds([]); },
  });

  const handleSubmit = (formData) => {
    if (formModal.tx) {
      updateMutation.mutate({ id: formModal.tx._id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const transactions = data?.data ?? [];
  const meta = data?.meta ?? { total: 0, page: 1, totalPages: 1 };
  const pagination = { total: meta.total, page: meta.page, pages: meta.totalPages };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Transactions</h1>
          {!isLoading && (
            <p className="text-sm text-surface-500 mt-0.5">{pagination.total} transaction{pagination.total !== 1 ? 's' : ''}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {selectedIds.length > 0 && (
            <Button
              variant="danger"
              size="sm"
              loading={bulkDeleteMutation.isPending}
              onClick={() => bulkDeleteMutation.mutate(selectedIds)}
            >
              Delete {selectedIds.length} selected
            </Button>
          )}
          <Button onClick={() => setFormModal({ open: true, tx: null })} icon={<Plus className="w-4 h-4" />}>
            Add Transaction
          </Button>
        </div>
      </div>

      <TransactionFilters
        filters={filters}
        onFilterChange={setFilter}
        accounts={accounts}
        categories={categories}
      />

      <TransactionTable
        transactions={transactions}
        loading={isLoading}
        pagination={pagination}
        onPageChange={(p) => setFilter('page', p)}
        selectedIds={selectedIds}
        onSelectChange={setSelectedIds}
        onEdit={(tx) => setFormModal({ open: true, tx })}
        onDelete={setDeleteConfirm}
        onSort={(field) => {
          if (filters.sortBy === field) {
            setFilter('sortOrder', filters.sortOrder === 'desc' ? 'asc' : 'desc');
          } else {
            setFilter('sortBy', field);
            setFilter('sortOrder', 'desc');
          }
        }}
        sortBy={filters.sortBy}
        sortOrder={filters.sortOrder}
      />

      {/* Create / Edit Modal */}
      <Modal
        open={formModal.open}
        onClose={() => setFormModal({ open: false, tx: null })}
        title={formModal.tx ? 'Edit Transaction' : 'Add Transaction'}
        size="md"
      >
        <TransactionForm
          tx={formModal.tx}
          accounts={accounts}
          categories={categories}
          onSubmit={handleSubmit}
          onCancel={() => setFormModal({ open: false, tx: null })}
          loading={createMutation.isPending || updateMutation.isPending}
          defaultType={searchParams.get('type') || 'expense'}
        />
      </Modal>

      {/* Delete Confirm */}
      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Transaction" size="sm">
        <p className="text-sm text-surface-600 dark:text-surface-400 mb-6">
          Are you sure you want to delete this transaction? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
          <Button variant="danger" loading={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteConfirm._id)}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default TransactionsPage;
