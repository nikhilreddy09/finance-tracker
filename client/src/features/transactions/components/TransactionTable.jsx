import { ArrowUpRight, ArrowDownLeft, ArrowLeftRight, ChevronUp, ChevronDown, Pencil, Trash2, ChevronsUpDown } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { cn } from '@/lib/cn';

const TYPE_CONFIG = {
  income: { icon: ArrowDownLeft, textClass: 'income-text', badgeClass: 'income-badge', label: 'Income', prefix: '+' },
  expense: { icon: ArrowUpRight, textClass: 'expense-text', badgeClass: 'expense-badge', label: 'Expense', prefix: '-' },
  transfer: { icon: ArrowLeftRight, textClass: 'transfer-text', badgeClass: 'transfer-badge', label: 'Transfer', prefix: '' },
};

const SortIcon = ({ field, sortBy, sortOrder }) => {
  if (sortBy !== field) return <ChevronsUpDown className="w-3.5 h-3.5 text-surface-400" />;
  return sortOrder === 'asc'
    ? <ChevronUp className="w-3.5 h-3.5 text-brand-500" />
    : <ChevronDown className="w-3.5 h-3.5 text-brand-500" />;
};

const SortableHeader = ({ field, label, sortBy, sortOrder, onSort }) => (
  <th
    onClick={() => onSort(field)}
    className="px-4 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider cursor-pointer hover:text-surface-700 dark:hover:text-surface-300 select-none"
  >
    <span className="flex items-center gap-1">
      {label} <SortIcon field={field} sortBy={sortBy} sortOrder={sortOrder} />
    </span>
  </th>
);

export const TransactionTable = ({
  transactions, loading, pagination, onPageChange,
  selectedIds, onSelectChange, onEdit, onDelete, onSort, sortBy, sortOrder,
}) => {
  const allSelected = transactions.length > 0 && transactions.every((t) => selectedIds.includes(t._id));

  const toggleAll = () => {
    if (allSelected) onSelectChange([]);
    else onSelectChange(transactions.map((t) => t._id));
  };

  const toggleOne = (id) => {
    if (selectedIds.includes(id)) onSelectChange(selectedIds.filter((i) => i !== id));
    else onSelectChange([...selectedIds, id]);
  };

  if (!loading && transactions.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={ArrowUpRight}
          title="No transactions found"
          description="Try adjusting your filters or add a new transaction."
        />
      </Card>
    );
  }

  return (
    <Card>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-surface-100 dark:border-surface-700">
            <tr>
              <th className="px-4 py-3 w-10">
                <input type="checkbox" className="w-4 h-4 rounded accent-brand-600" checked={allSelected} onChange={toggleAll} />
              </th>
              <SortableHeader field="date" label="Date" sortBy={sortBy} sortOrder={sortOrder} onSort={onSort} />
              <th className="px-4 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">Description</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">Category</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">Account</th>
              <SortableHeader field="amount" label="Amount" sortBy={sortBy} sortOrder={sortOrder} onSort={onSort} />
              <th className="px-4 py-3 w-20" />
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-50 dark:divide-surface-700/50">
            {loading
              ? Array.from({ length: 8 }).map((_, i) => (
                <tr key={i}>
                  <td className="px-4 py-3"><Skeleton className="w-4 h-4" /></td>
                  <td className="px-4 py-3"><Skeleton className="h-3.5 w-20" /></td>
                  <td className="px-4 py-3"><Skeleton className="h-3.5 w-40" /></td>
                  <td className="px-4 py-3"><Skeleton className="h-5 w-20 rounded-full" /></td>
                  <td className="px-4 py-3"><Skeleton className="h-3.5 w-24" /></td>
                  <td className="px-4 py-3"><Skeleton className="h-3.5 w-16" /></td>
                  <td className="px-4 py-3" />
                </tr>
              ))
              : transactions.map((tx) => {
                const cfg = TYPE_CONFIG[tx.type] ?? TYPE_CONFIG.expense;
                const Icon = cfg.icon;
                const selected = selectedIds.includes(tx._id);
                return (
                  <tr key={tx._id} className={cn('group hover:bg-surface-50 dark:hover:bg-surface-700/30 transition-colors', selected && 'bg-brand-50 dark:bg-brand-900/10')}>
                    <td className="px-4 py-3">
                      <input type="checkbox" className="w-4 h-4 rounded accent-brand-600" checked={selected} onChange={() => toggleOne(tx._id)} />
                    </td>
                    <td className="px-4 py-3 text-sm text-surface-500 whitespace-nowrap">{formatDate(tx.date, 'MMM d, yyyy')}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-surface-100 dark:bg-surface-700 flex items-center justify-center flex-shrink-0">
                          <Icon className={cn('w-3.5 h-3.5', cfg.textClass)} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-surface-900 dark:text-surface-50 truncate max-w-[200px]">
                            {tx.description || tx.merchant || '—'}
                          </p>
                          {tx.merchant && tx.description && (
                            <p className="text-xs text-surface-400 truncate max-w-[200px]">{tx.merchant}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {tx.category ? (
                        <span className={cn('badge text-xs', tx.type === 'income' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-surface-100 text-surface-600 dark:bg-surface-700 dark:text-surface-300')}>
                          {tx.category.name}
                        </span>
                      ) : (
                        <span className="text-xs text-surface-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-surface-500 whitespace-nowrap">
                      {tx.account?.name ?? '—'}
                      {tx.toAccount && <span className="text-surface-400"> → {tx.toAccount.name}</span>}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold tabular-nums whitespace-nowrap">
                      <span className={cfg.textClass}>
                        {cfg.prefix}{formatCurrency(tx.amount)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => onEdit(tx)} className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400 hover:text-surface-600">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => onDelete(tx)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-surface-400 hover:text-red-500">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            }
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-surface-100 dark:border-surface-700">
          <p className="text-xs text-surface-500">
            Page {pagination.page} of {pagination.pages} · {pagination.total} total
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="btn-ghost text-xs px-2.5 py-1.5 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.pages}
              className="btn-ghost text-xs px-2.5 py-1.5 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </Card>
  );
};
