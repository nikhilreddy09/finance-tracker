import { useForm } from 'react-hook-form';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';

const TYPE_OPTIONS = [
  { value: 'stock', label: 'Stock' },
  { value: 'etf', label: 'ETF' },
  { value: 'mutual_fund', label: 'Mutual Fund' },
  { value: 'crypto', label: 'Cryptocurrency' },
  { value: 'gold', label: 'Gold' },
  { value: 'bond', label: 'Bond' },
  { value: 'real_estate', label: 'Real Estate' },
  { value: 'other', label: 'Other' },
];

export const InvestmentForm = ({ investment, accounts, onSubmit, onCancel, loading }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      type: investment?.type ?? 'stock',
      name: investment?.name ?? '',
      symbol: investment?.symbol ?? '',
      quantity: investment?.quantity ?? '',
      purchasePrice: investment?.purchasePrice ?? '',
      currentValue: investment?.currentValue ?? '',
      purchaseDate: investment?.purchaseDate ? new Date(investment.purchaseDate).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
      account: investment?.account?._id ?? investment?.account ?? '',
      notes: investment?.notes ?? '',
    },
  });

  const handleFormSubmit = (data) => {
    const payload = {
      ...data,
      quantity: Number(data.quantity),
      purchasePrice: Number(data.purchasePrice),
      currentValue: Number(data.currentValue),
    };
    if (!payload.account) delete payload.account;
    if (!payload.symbol) delete payload.symbol;
    if (!payload.notes) delete payload.notes;
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <Select
        label="Type"
        options={TYPE_OPTIONS}
        required
        {...register('type')}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Name"
          placeholder="e.g. Apple Inc."
          required
          error={errors.name?.message}
          {...register('name', { required: 'Name is required' })}
        />
        <Input
          label="Symbol (optional)"
          placeholder="e.g. AAPL"
          {...register('symbol')}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Quantity / Units"
          type="number"
          step="any"
          min="0"
          required
          placeholder="0"
          error={errors.quantity?.message}
          {...register('quantity', { required: 'Required', valueAsNumber: true })}
        />
        <Input
          label="Purchase Price (per unit)"
          type="number"
          step="0.01"
          min="0"
          prefix="$"
          required
          placeholder="0.00"
          error={errors.purchasePrice?.message}
          {...register('purchasePrice', { required: 'Required', valueAsNumber: true })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Current Value (total)"
          type="number"
          step="0.01"
          min="0"
          prefix="$"
          required
          placeholder="0.00"
          error={errors.currentValue?.message}
          {...register('currentValue', { required: 'Required', valueAsNumber: true })}
        />
        <Input
          label="Purchase Date"
          type="date"
          required
          {...register('purchaseDate', { required: true })}
        />
      </div>

      <Select
        label="Linked Account (optional)"
        placeholder="None"
        options={accounts.map((a) => ({ value: a._id, label: a.name }))}
        {...register('account')}
      />

      <Input
        label="Notes"
        placeholder="Optional notes"
        {...register('notes')}
      />

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>{investment ? 'Save Changes' : 'Add Investment'}</Button>
      </div>
    </form>
  );
};
