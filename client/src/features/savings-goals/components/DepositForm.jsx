import { useForm } from 'react-hook-form';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/lib/formatters';
import { ProgressBar } from '@/components/ui/ProgressBar';

export const DepositForm = ({ goal, onSubmit, onCancel, loading }) => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: { amount: '' },
  });

  const amount = Number(watch('amount')) || 0;
  const newSaved = Math.min(goal?.targetAmount ?? 0, (goal?.savedAmount ?? 0) + amount);
  const newPct = goal?.targetAmount > 0 ? (newSaved / goal.targetAmount) * 100 : 0;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="p-4 rounded-xl bg-surface-50 dark:bg-surface-700/50 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-surface-500">Current</span>
          <span className="font-medium">{formatCurrency(goal?.savedAmount ?? 0)} / {formatCurrency(goal?.targetAmount ?? 0)}</span>
        </div>
        <ProgressBar value={(goal?.savedAmount ?? 0)} max={goal?.targetAmount ?? 1} />
      </div>

      <Input
        label="Amount to Add"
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
        })}
      />

      {amount > 0 && (
        <div className="p-4 rounded-xl bg-brand-50 dark:bg-brand-900/20 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-surface-500">After deposit</span>
            <span className="font-medium text-brand-600 dark:text-brand-400">{formatCurrency(newSaved)} / {formatCurrency(goal?.targetAmount ?? 0)}</span>
          </div>
          <ProgressBar value={newPct} max={100} color="#3b5bff" />
          {newPct >= 100 && (
            <p className="text-xs text-green-600 dark:text-green-400 font-medium text-center">🎉 This will complete your goal!</p>
          )}
        </div>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>Add Funds</Button>
      </div>
    </form>
  );
};
