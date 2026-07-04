import { useForm } from 'react-hook-form';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/lib/formatters';

export const TransferForm = ({ accounts, onSubmit, onCancel, loading }) => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: {
      fromAccount: accounts[0]?._id ?? '',
      toAccount: accounts[1]?._id ?? '',
      amount: '',
      description: 'Transfer',
      date: new Date().toISOString().slice(0, 10),
    },
  });

  const fromId = watch('fromAccount');
  const fromAccount = accounts.find((a) => a._id === fromId);
  const accountOptions = accounts.map((a) => ({ value: a._id, label: `${a.name} (${formatCurrency(a.balance)})` }));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Select
        label="From Account"
        options={accountOptions}
        required
        error={errors.fromAccount?.message}
        {...register('fromAccount', { required: 'Required' })}
      />

      {fromAccount && (
        <p className="text-xs text-surface-400 -mt-2">
          Available: <span className="font-medium">{formatCurrency(fromAccount.balance)}</span>
        </p>
      )}

      <Select
        label="To Account"
        options={accountOptions}
        required
        error={errors.toAccount?.message}
        {...register('toAccount', { required: 'Required' })}
      />

      <Input
        label="Amount"
        type="number"
        step="0.01"
        min="0.01"
        prefix="$"
        required
        placeholder="0.00"
        error={errors.amount?.message}
        {...register('amount', {
          required: 'Amount is required',
          valueAsNumber: true,
          min: { value: 0.01, message: 'Must be greater than 0' },
          validate: (v) => !fromAccount || v <= fromAccount.balance || 'Insufficient balance',
        })}
      />

      <Input
        label="Description"
        placeholder="Transfer"
        {...register('description')}
      />

      <Input
        label="Date"
        type="date"
        required
        {...register('date', { required: true })}
      />

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>Transfer Funds</Button>
      </div>
    </form>
  );
};
