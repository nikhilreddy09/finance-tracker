import { useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowUpRight, Receipt, Landmark, FileText, TrendingUp, Target, Home, Tag } from 'lucide-react';
import { searchApi } from '@/api/search';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { cn } from '@/lib/cn';

const useDebounce = (value, delay = 350) => {
  const [debounced, setDebounced] = useState(value);
  const timer = useRef(null);
  const update = (v) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDebounced(v), delay);
  };
  return [debounced, update];
};

const SECTION_CONFIG = {
  transactions: { label: 'Transactions', icon: Receipt,    route: '/transactions',  color: 'text-blue-600 dark:text-blue-400',   bg: 'bg-blue-100 dark:bg-blue-900/30' },
  accounts:     { label: 'Accounts',     icon: Landmark,   route: '/accounts',      color: 'text-green-600 dark:text-green-400', bg: 'bg-green-100 dark:bg-green-900/30' },
  bills:        { label: 'Bills',        icon: FileText,   route: '/bills',         color: 'text-red-500',                       bg: 'bg-red-100 dark:bg-red-900/30' },
  investments:  { label: 'Investments',  icon: TrendingUp, route: '/investments',   color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-100 dark:bg-purple-900/30' },
  goals:        { label: 'Savings Goals',icon: Target,     route: '/savings-goals', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-900/30' },
  assets:       { label: 'Assets',       icon: Home,       route: '/assets',        color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-100 dark:bg-orange-900/30' },
  categories:   { label: 'Categories',   icon: Tag,        route: '/categories',    color: 'text-teal-600 dark:text-teal-400',   bg: 'bg-teal-100 dark:bg-teal-900/30' },
};

const getItemMeta = (type, item) => {
  switch (type) {
    case 'transactions':
      return {
        title: item.description || item.merchant || 'Transaction',
        sub: `${item.account?.name ?? ''} · ${formatDate(item.date)}`,
        right: formatCurrency(item.amount),
        rightColor: item.type === 'income' ? 'text-green-600 dark:text-green-400' : item.type === 'expense' ? 'text-red-500' : 'text-surface-600 dark:text-surface-300',
      };
    case 'accounts':
      return { title: item.name, sub: item.type, right: formatCurrency(item.balance) };
    case 'bills':
      return { title: item.name, sub: `Due ${formatDate(item.dueDate)}`, right: formatCurrency(item.amount), rightColor: 'text-red-500' };
    case 'investments':
      return { title: item.name, sub: item.symbol ?? item.type, right: formatCurrency(item.currentValue) };
    case 'goals':
      return { title: item.name, sub: item.targetDate ? `Target ${formatDate(item.targetDate)}` : 'No deadline', right: formatCurrency(item.currentAmount) };
    case 'assets':
      return { title: item.name, sub: item.type, right: formatCurrency(item.currentValue) };
    case 'categories':
      return { title: item.name, sub: item.type, right: null };
    default:
      return { title: item.name ?? 'Item', sub: '', right: null };
  }
};

const ResultSection = ({ type, items, onNavigate }) => {
  if (!items?.length) return null;
  const cfg = SECTION_CONFIG[type];
  const Icon = cfg.icon;

  return (
    <div>
      <div className="flex items-center gap-2 px-1 mb-2">
        <div className={cn('w-5 h-5 rounded-md flex items-center justify-center', cfg.bg)}>
          <Icon className={cn('w-3 h-3', cfg.color)} />
        </div>
        <span className="text-xs font-semibold text-surface-400 uppercase tracking-wide">{cfg.label}</span>
        <span className="text-xs text-surface-300 dark:text-surface-600">({items.length})</span>
      </div>
      <div className="space-y-1">
        {items.map((item) => {
          const { title, sub, right, rightColor } = getItemMeta(type, item);
          return (
            <button
              key={item._id}
              onClick={() => onNavigate(cfg.route)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors text-left group"
            >
              <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', cfg.bg)}>
                <Icon className={cn('w-3.5 h-3.5', cfg.color)} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-surface-900 dark:text-surface-50 truncate">{title}</p>
                {sub && <p className="text-xs text-surface-400 truncate">{sub}</p>}
              </div>
              {right && (
                <span className={cn('text-sm font-semibold tabular-nums flex-shrink-0', rightColor ?? 'text-surface-700 dark:text-surface-300')}>
                  {right}
                </span>
              )}
              <ArrowUpRight className="w-3.5 h-3.5 text-surface-300 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
};

const SearchPage = () => {
  const navigate = useNavigate();
  const [inputVal, setInputVal] = useState('');
  const [debouncedQ, setDebouncedQ] = useDebounce('');
  const inputRef = useRef(null);

  const handleChange = (e) => {
    setInputVal(e.target.value);
    setDebouncedQ(e.target.value);
  };

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['search', debouncedQ],
    queryFn: () => searchApi.global(debouncedQ),
    enabled: debouncedQ.length >= 2,
    staleTime: 10_000,
  });

  const totalResults = data
    ? Object.values(data).reduce((s, arr) => s + (arr?.length ?? 0), 0)
    : 0;

  const hasQuery = inputVal.length >= 2;
  const showResults = hasQuery && data;
  const showEmpty = hasQuery && !isLoading && !isFetching && data && totalResults === 0;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Search</h1>
          <p className="text-sm text-surface-500 mt-0.5">Search across all your financial data</p>
        </div>
      </div>

      {/* Search input */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={inputVal}
          onChange={handleChange}
          placeholder="Search transactions, accounts, bills, goals…"
          autoFocus
          className="w-full pl-12 pr-4 py-3.5 text-base rounded-2xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 text-surface-900 dark:text-surface-50 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent shadow-sm transition-shadow"
        />
        {(isLoading || isFetching) && hasQuery && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        )}
      </div>

      {/* Results */}
      {!hasQuery && (
        <div className="card p-10 text-center">
          <Search className="w-10 h-10 text-surface-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-surface-500">Type at least 2 characters to search</p>
          <p className="text-xs text-surface-400 mt-1">Searches transactions, accounts, bills, investments, goals, assets, and categories</p>
        </div>
      )}

      {showEmpty && (
        <div className="card p-10 text-center">
          <p className="text-sm font-medium text-surface-500">No results for <span className="font-bold text-surface-700 dark:text-surface-300">"{inputVal}"</span></p>
          <p className="text-xs text-surface-400 mt-1">Try a different search term</p>
        </div>
      )}

      {(isLoading || isFetching) && hasQuery && !data && (
        <div className="card p-4 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12" />)}
        </div>
      )}

      {showResults && totalResults > 0 && (
        <div className="card p-4">
          <p className="text-xs text-surface-400 mb-4 px-1">
            {totalResults} result{totalResults !== 1 ? 's' : ''} for <span className="font-semibold text-surface-600 dark:text-surface-300">"{inputVal}"</span>
          </p>
          <div className="space-y-5">
            {Object.entries(SECTION_CONFIG).map(([type]) => (
              <ResultSection
                key={type}
                type={type}
                items={data[type]}
                onNavigate={(route) => navigate(route)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchPage;
