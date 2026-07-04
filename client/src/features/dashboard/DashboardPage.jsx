import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/api/dashboard';
import { NetWorthCard } from './components/NetWorthCard';
import { CashFlowCards } from './components/CashFlowCards';
import { AccountsList } from './components/AccountsList';
import { RecentTransactions } from './components/RecentTransactions';
import { UpcomingBills } from './components/UpcomingBills';
import { BudgetOverview } from './components/BudgetOverview';
import { SavingsProgress } from './components/SavingsProgress';
import { QuickActions } from './components/QuickActions';

const DashboardPage = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardApi.get,
  });

  return (
    <div className="animate-fade-in space-y-6">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <QuickActions />
      </div>

      {/* Top stats row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <NetWorthCard data={data} loading={isLoading} />
        <CashFlowCards data={data} loading={isLoading} />
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <RecentTransactions data={data} loading={isLoading} />
          <BudgetOverview data={data} loading={isLoading} />
        </div>
        <div className="space-y-6">
          <AccountsList data={data} loading={isLoading} />
          <UpcomingBills data={data} loading={isLoading} />
          <SavingsProgress data={data} loading={isLoading} />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
