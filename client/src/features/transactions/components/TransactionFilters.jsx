import { Search, X } from 'lucide-react';
import { Card } from '@/components/ui/Card';

const TYPE_OPTIONS = [
  { value: '', label: 'All Types' },
  { value: 'income', label: 'Income' },
  { value: 'expense', label: 'Expense' },
  { value: 'transfer', label: 'Transfer' },
];

export const TransactionFilters = ({ filters, onFilterChange, accounts, categories }) => {
  const hasActive = filters.type || filters.account || filters.category || filters.search || filters.startDate || filters.endDate;

  const clearAll = () => {
    ['type', 'account', 'category', 'search', 'startDate', 'endDate'].forEach((k) => onFilterChange(k, ''));
  };

  return (
    <Card className="p-4 mb-4">
      <div className="flex flex-wrap gap-3 items-end">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
            className="input pl-9 py-2"
          />
        </div>

        {/* Type */}
        <select
          value={filters.type}
          onChange={(e) => onFilterChange('type', e.target.value)}
          className="select w-auto min-w-[130px] py-2"
        >
          {TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>

        {/* Account */}
        <select
          value={filters.account}
          onChange={(e) => onFilterChange('account', e.target.value)}
          className="select w-auto min-w-[140px] py-2"
        >
          <option value="">All Accounts</option>
          {accounts.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
        </select>

        {/* Category */}
        <select
          value={filters.category}
          onChange={(e) => onFilterChange('category', e.target.value)}
          className="select w-auto min-w-[150px] py-2"
        >
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>

        {/* Date range */}
        <input
          type="date"
          value={filters.startDate}
          onChange={(e) => onFilterChange('startDate', e.target.value)}
          className="input w-auto py-2"
          title="From date"
        />
        <input
          type="date"
          value={filters.endDate}
          onChange={(e) => onFilterChange('endDate', e.target.value)}
          className="input w-auto py-2"
          title="To date"
        />

        {/* Clear */}
        {hasActive && (
          <button onClick={clearAll} className="btn-ghost flex items-center gap-1.5 text-sm py-2 px-3 text-surface-500">
            <X className="w-3.5 h-3.5" /> Clear
          </button>
        )}
      </div>
    </Card>
  );
};
