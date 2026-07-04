import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Wallet, ArrowLeftRight, Tag, PieChart, Receipt,
  Target, TrendingUp, Building, CreditCard, RefreshCw, Calendar,
  BarChart3, Settings, ChevronLeft, ChevronRight, DollarSign, X,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { useUiStore } from '@/store/uiStore';

const navGroups = [
  {
    label: 'Overview',
    items: [
      { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
    ],
  },
  {
    label: 'Money',
    items: [
      { to: '/accounts', icon: Wallet, label: 'Accounts' },
      { to: '/transactions', icon: ArrowLeftRight, label: 'Transactions' },
      { to: '/categories', icon: Tag, label: 'Categories' },
    ],
  },
  {
    label: 'Planning',
    items: [
      { to: '/budgets', icon: PieChart, label: 'Budgets' },
      { to: '/bills', icon: Receipt, label: 'Bills' },
      { to: '/savings-goals', icon: Target, label: 'Savings Goals' },
      { to: '/recurring', icon: RefreshCw, label: 'Recurring' },
    ],
  },
  {
    label: 'Wealth',
    items: [
      { to: '/investments', icon: TrendingUp, label: 'Investments' },
      { to: '/assets', icon: Building, label: 'Assets' },
      { to: '/liabilities', icon: CreditCard, label: 'Liabilities' },
    ],
  },
  {
    label: 'Insights',
    items: [
      { to: '/analytics', icon: BarChart3, label: 'Analytics' },
      { to: '/reports', icon: DollarSign, label: 'Reports' },
      { to: '/calendar', icon: Calendar, label: 'Calendar' },
    ],
  },
];

const NavItem = ({ to, icon: Icon, label, collapsed, end, onNavigate }) => (
  <NavLink
    to={to}
    end={end}
    onClick={onNavigate}
    className={({ isActive }) =>
      cn(
        'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-100 group',
        'text-surface-500 dark:text-surface-500 hover:text-surface-900 dark:hover:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-800',
        isActive && 'bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 hover:bg-brand-50 dark:hover:bg-brand-950/60',
        collapsed && 'justify-center',
      )
    }
    title={collapsed ? label : undefined}
  >
    {({ isActive }) => (
      <>
        <Icon className={cn('h-[18px] w-[18px] flex-shrink-0 transition-colors', isActive ? 'text-brand-600 dark:text-brand-400' : 'text-surface-400 dark:text-surface-500 group-hover:text-surface-600 dark:group-hover:text-surface-300')} />
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.15 }}
              className="overflow-hidden whitespace-nowrap"
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </>
    )}
  </NavLink>
);

export const Sidebar = () => {
  const { sidebarCollapsed, collapseSidebar, mobileSidebarOpen, closeMobileSidebar } = useUiStore();

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'hidden md:flex h-screen sticky top-0 flex-col bg-white dark:bg-surface-950 border-r border-surface-200 dark:border-surface-800 transition-all duration-300 overflow-hidden flex-shrink-0',
          sidebarCollapsed ? 'w-[68px]' : 'w-[260px]',
        )}
      >
        <SidebarContent collapsed={sidebarCollapsed} onNavigate={undefined} />
        {/* Desktop collapse toggle */}
        <div className="p-3 border-t border-surface-200 dark:border-surface-800 space-y-0.5">
          <NavItem to="/settings" icon={Settings} label="Settings" collapsed={sidebarCollapsed} />
          <button
            onClick={() => collapseSidebar(!sidebarCollapsed)}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
              'text-surface-400 hover:text-surface-600 dark:hover:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800',
              sidebarCollapsed && 'justify-center',
            )}
          >
            {sidebarCollapsed ? <ChevronRight className="h-[18px] w-[18px]" /> : <ChevronLeft className="h-[18px] w-[18px]" />}
            {!sidebarCollapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="fixed inset-y-0 left-0 z-50 flex flex-col w-[280px] bg-white dark:bg-surface-950 border-r border-surface-200 dark:border-surface-800 md:hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-4 h-16 border-b border-surface-200 dark:border-surface-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl gradient-brand flex items-center justify-center flex-shrink-0">
                  <DollarSign className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="font-bold text-surface-900 dark:text-surface-50 text-sm leading-tight">Finance</p>
                  <p className="text-xs text-surface-400 leading-tight">Tracker</p>
                </div>
              </div>
              <button
                onClick={closeMobileSidebar}
                className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <SidebarContent collapsed={false} onNavigate={closeMobileSidebar} />
            <div className="p-3 border-t border-surface-200 dark:border-surface-800">
              <NavItem to="/settings" icon={Settings} label="Settings" collapsed={false} onNavigate={closeMobileSidebar} />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};

const SidebarContent = ({ collapsed, onNavigate }) => {
  const { closeMobileSidebar } = useUiStore();

  return (
    <>
      {/* Desktop logo — only shown in desktop sidebar */}
      <div className={cn('hidden md:flex items-center gap-3 px-4 h-16 border-b border-surface-200 dark:border-surface-800 flex-shrink-0', collapsed && 'justify-center px-0')}>
        <div className="w-8 h-8 rounded-xl gradient-brand flex items-center justify-center flex-shrink-0">
          <DollarSign className="w-4 h-4 text-white" />
        </div>
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <p className="font-bold text-surface-900 dark:text-surface-50 text-sm leading-tight">Finance</p>
              <p className="text-xs text-surface-400 leading-tight">Tracker</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 no-scrollbar">
        {navGroups.map((group) => (
          <div key={group.label} className="mb-4">
            <AnimatePresence mode="wait">
              {!collapsed && (
                <motion.p
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="text-[10px] font-semibold text-surface-400 dark:text-surface-600 uppercase tracking-widest px-3 mb-1.5"
                >
                  {group.label}
                </motion.p>
              )}
            </AnimatePresence>
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavItem key={item.to} {...item} collapsed={collapsed} onNavigate={onNavigate} />
              ))}
            </div>
          </div>
        ))}
      </nav>
    </>
  );
};
