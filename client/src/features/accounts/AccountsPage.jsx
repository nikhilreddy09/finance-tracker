import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, ArrowLeftRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { accountsApi } from '@/api/accounts';
import { Button } from '@/components/ui/Button';
import { AccountCard } from './components/AccountCard';
import { AccountForm } from './components/AccountForm';
import { TransferForm } from './components/TransferForm';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';

export const ACCOUNT_QUERY_KEY = ['accounts'];

const AccountsPage = () => {
  const qc = useQueryClient();
  const [formModal, setFormModal] = useState({ open: false, account: null });
  const [transferModal, setTransferModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const { data: accounts = [], isLoading } = useQuery({
    queryKey: ACCOUNT_QUERY_KEY,
    queryFn: () => accountsApi.list(),
  });

  const createMutation = useMutation({
    mutationFn: accountsApi.create,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ACCOUNT_QUERY_KEY }); qc.invalidateQueries({ queryKey: ['dashboard'] }); toast.success('Account created'); setFormModal({ open: false, account: null }); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => accountsApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ACCOUNT_QUERY_KEY }); qc.invalidateQueries({ queryKey: ['dashboard'] }); toast.success('Account updated'); setFormModal({ open: false, account: null }); },
  });

  const deleteMutation = useMutation({
    mutationFn: accountsApi.delete,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ACCOUNT_QUERY_KEY }); qc.invalidateQueries({ queryKey: ['dashboard'] }); toast.success('Account removed'); setDeleteConfirm(null); },
  });

  const transferMutation = useMutation({
    mutationFn: accountsApi.transfer,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ACCOUNT_QUERY_KEY }); qc.invalidateQueries({ queryKey: ['dashboard'] }); toast.success('Transfer completed'); setTransferModal(false); },
  });

  const handleSubmit = (data) => {
    if (formModal.account) {
      updateMutation.mutate({ id: formModal.account._id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0);
  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Accounts</h1>
          {!isLoading && (
            <p className="text-sm text-surface-500 mt-0.5">
              {accounts.length} account{accounts.length !== 1 ? 's' : ''} · Total balance: <span className="font-medium text-surface-700 dark:text-surface-300">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(totalBalance)}</span>
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {accounts.length >= 2 && (
            <Button variant="outline" onClick={() => setTransferModal(true)} icon={<ArrowLeftRight className="w-4 h-4" />}>
              Transfer
            </Button>
          )}
          <Button onClick={() => setFormModal({ open: true, account: null })} icon={<Plus className="w-4 h-4" />}>
            Add Account
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-40" />)}
        </div>
      ) : accounts.length === 0 ? (
        <EmptyState
          icon={Plus}
          title="No accounts yet"
          description="Add your first account to start tracking your finances."
          action={<Button onClick={() => setFormModal({ open: true, account: null })} icon={<Plus className="w-4 h-4" />}>Add Account</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map((account) => (
            <AccountCard
              key={account._id}
              account={account}
              onEdit={() => setFormModal({ open: true, account })}
              onDelete={() => setDeleteConfirm(account)}
            />
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={formModal.open}
        onClose={() => setFormModal({ open: false, account: null })}
        title={formModal.account ? 'Edit Account' : 'Add Account'}
        size="sm"
      >
        <AccountForm
          account={formModal.account}
          onSubmit={handleSubmit}
          onCancel={() => setFormModal({ open: false, account: null })}
          loading={isSaving}
        />
      </Modal>

      {/* Transfer Modal */}
      <Modal
        open={transferModal}
        onClose={() => setTransferModal(false)}
        title="Transfer Funds"
        size="sm"
      >
        <TransferForm
          accounts={accounts}
          onSubmit={(data) => transferMutation.mutate(data)}
          onCancel={() => setTransferModal(false)}
          loading={transferMutation.isPending}
        />
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        open={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Remove Account"
        size="sm"
      >
        <p className="text-sm text-surface-600 dark:text-surface-400 mb-6">
          Are you sure you want to remove <span className="font-medium text-surface-900 dark:text-surface-50">{deleteConfirm?.name}</span>? This will hide the account but preserve its transaction history.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
          <Button variant="danger" loading={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteConfirm._id)}>
            Remove
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default AccountsPage;
