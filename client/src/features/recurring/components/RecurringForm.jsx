import { useForm } from 'react-hook-form';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

const TYPE_OPTIONS = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
  { value: 'transfer', label: 'Transfer' },
];

const FREQ_OPTIONS = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'biweekly', label: 'Bi-weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'yearly', label: 'Yearly' },
];

export const RecurringForm = ({ rule, accounts, categories, onSubmit, onCancel, loading }) => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: {
      type: rule?.type ?? 'expense',
      description: rule?.description ?? '',
      amount: rule?.amount ?? '',
      frequency: rule?.frequency ?? 'monthly',
      startDate: rule?.startDate ? new Date(rule.startDate).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
      endDate: rule?.endDate ? new Date(rule.endDate).toISOString().slice(0, 10) : '',
      account: rule?.account?._id ?? rule?.account ?? accounts[0]?._id ?? '',
      toAccount: rule?.toAccount?._id ?? rule?.toAccount ?? '',
      category: rule?.category?._id ?? rule?.category ?? '',
      isActive: rule?.isActive ?? true,
    },
  });

  const txType = watch('type');
  const filteredCats = categories.filter((c) => txType === 'transfer' || c.type === txType);

  const handleFormSubmit = (data) => {
    const payload = { ...data, amount: Number(data.amount) };
    if (!payload.category) delete payload.category;
    if (!payload.toAccount) delete payload.toAccount;
    if (!payload.endDate) delete payload.endDate;
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {/* Type toggle */}
      <div>
        <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Type</label>
        <div className="flex rounded-xl border border-surface-300 dark:border-surface-600 overflow-hidden">
          {TYPE_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className={cn(
                'flex-1 text-center py-2.5 text-sm font-medium cursor-pointer transition-colors',
                watch('type') === opt.value
                  ? opt.value === 'income' ? 'bg-green-600 text-white' : opt.value === 'expense' ? 'bg-red-600 text-white' : 'bg-blue-600 text-white'
                  : 'text-surface-600 dark:text-surface-300 hover:bg-surface-50 dark:hover:bg-surface-700',
              )}
            >
              <input type="radio" value={opt.value} className="sr-only" {...register('type')} />
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      <Input
        label="Description"
        placeholder="e.g. Netflix Subscription"
        required
        error={errors.description?.message}
        {...register('description', { required: 'Description is required' })}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Amount"
          type="number"
          step="0.01"
          min="0.01"
          prefix="$"
          required
          placeholder="0.00"
          error={errors.amount?.message}
          {...register('amount', { required: 'Required', valueAsNumber: true })}
        />
        <Select label="Frequency" options={FREQ_OPTIONS} {...register('frequency')} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Start Date" type="date" required {...register('startDate', { required: true })} />
        <Input label="End Date (optional)" type="date" {...register('endDate')} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Account"
          options={accounts.map((a) => ({ value: a._id, label: a.name }))}
          required
          {...register('account', { required: true })}
        />
        {txType === 'transfer' ? (
          <Select
            label="To Account"
            options={accounts.map((a) => ({ value: a._id, label: a.name }))}
            {...register('toAccount')}
          />
        ) : (
          <Select
            label="Category"
            placeholder="Select category"
            options={filteredCats.map((c) => ({ value: c._id, label: c.name }))}
            {...register('category')}
          />
        )}
      </div>

      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" className="w-4 h-4 rounded accent-brand-600" {...register('isActive')} />
        <span className="text-sm text-surface-700 dark:text-surface-300">Active (runs on schedule)</span>
      </label>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>{rule ? 'Save Changes' : 'Create Rule'}</Button>
      </div>
    </form>
  );
};
