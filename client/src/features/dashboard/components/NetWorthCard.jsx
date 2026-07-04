import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { StatCard } from '@/components/ui/StatCard';
import { formatCurrency } from '@/lib/formatters';

export const NetWorthCard = ({ data, loading }) => {
  const netWorth = data?.netWorth ?? 0;

  return (
    <StatCard
      title="Net Worth"
      value={formatCurrency(netWorth)}
      icon={Wallet}
      color="#3b5bff"
      loading={loading}
      className="md:col-span-2 lg:col-span-1"
    />
  );
};
