import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { lazy, Suspense } from 'react';
import { Skeleton } from '@/components/ui/Skeleton';

const fallback = (
  <div className="flex flex-col gap-4 animate-fade-in">
    <Skeleton className="h-8 w-48" />
    <div className="grid grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
    </div>
    <Skeleton className="h-64" />
  </div>
);

const lazy_ = (fn) => {
  const Comp = lazy(fn);
  return (
    <Suspense fallback={fallback}>
      <Comp />
    </Suspense>
  );
};

export const router = createBrowserRouter([
  {
    path: '/login',
    element: lazy_(() => import('@/features/auth/LoginPage')),
  },
  {
    path: '/register',
    element: lazy_(() => import('@/features/auth/RegisterPage')),
  },
  {
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: lazy_(() => import('@/features/dashboard/DashboardPage')) },
      { path: 'accounts', element: lazy_(() => import('@/features/accounts/AccountsPage')) },
      { path: 'transactions', element: lazy_(() => import('@/features/transactions/TransactionsPage')) },
      { path: 'categories', element: lazy_(() => import('@/features/categories/CategoriesPage')) },
      { path: 'budgets', element: lazy_(() => import('@/features/budgets/BudgetsPage')) },
      { path: 'bills', element: lazy_(() => import('@/features/bills/BillsPage')) },
      { path: 'savings-goals', element: lazy_(() => import('@/features/savings-goals/SavingsGoalsPage')) },
      { path: 'recurring', element: lazy_(() => import('@/features/recurring/RecurringPage')) },
      { path: 'investments', element: lazy_(() => import('@/features/investments/InvestmentsPage')) },
      { path: 'assets', element: lazy_(() => import('@/features/assets/AssetsPage')) },
      { path: 'liabilities', element: lazy_(() => import('@/features/liabilities/LiabilitiesPage')) },
      { path: 'analytics', element: lazy_(() => import('@/features/analytics/AnalyticsPage')) },
      { path: 'reports', element: lazy_(() => import('@/features/reports/ReportsPage')) },
      { path: 'calendar', element: lazy_(() => import('@/features/calendar/CalendarPage')) },
      { path: 'settings', element: lazy_(() => import('@/features/settings/SettingsPage')) },
      { path: 'notifications', element: lazy_(() => import('@/features/notifications/NotificationsPage')) },
      { path: 'search', element: lazy_(() => import('@/features/search/SearchPage')) },
    ],
  },
]);
