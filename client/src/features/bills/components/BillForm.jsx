import { useForm } from 'react-hook-form';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';

const FREQ_OPTIONS = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'biweekly', label: 'Bi-weekly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'yearly', label: 'Yearly' },
  { value: 'daily', label: 'Daily' },
];

const toDate = (d) => d ? new Date(d).toISOString().slice(0, 10) : '';

export const BillForm = ({ bill, categories, accounts, onSubmit, onCancel, loading }) => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: {
      name: bill?.name ?? '',
      amount: bill?.amount ?? '',
      dueDate: toDate(bill?.dueDate) || new Date().toISOString().slice(0, 10),
      category: bill?.category?._id ?? bill?.category ?? '',
      account: bill?.account?._id ?? bill?.account ?? '',
      isRecurring: bill?.isRecurring ?? false,
      frequency: bill?.frequency ?? 'monthly',
      reminderDays: bill?.reminderDays ?? 3,
      autoPay: bill?.autoPay ?? false,
    },
  });

  const isRecurring = watch('isRecurring');

  const handleFormSubmit = (data) => {
    const payload = { ...data, amount: Number(data.amount), reminderDays: Number(data.reminderDays) };
    if (!payload.category) delete payload.category;
    if (!payload.account) delete payload.account;
    if (!payload.isRecurring) delete payload.frequency;
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <Input
        label="Bill Name"
        placeholder="e.g. Netflix, Electricity"
        required
        error={errors.name?.message}
        {...register('name', { required: 'Name is required' })}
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
        <Input
          label="Due Date"
          type="date"
          required
          {...register('dueDate', { required: true })}
        />
      </div>

      <Select
        label="Category"
        placeholder="Select category"
        options={categories.map((c) => ({ value: c._id, label: c.name }))}
        {...register('category')}
      />

      <Select
        label="Pay from Account"
        placeholder="Select account"
        options={accounts.map((a) => ({ value: a._id, label: a.name }))}
        {...register('account')}
      />

      <Input
        label="Reminder (days before due)"
        type="number"
        min="0"
        max="30"
        {...register('reminderDays', { valueAsNumber: true })}
      />

      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" className="w-4 h-4 rounded accent-brand-600" {...register('isRecurring')} />
        <span className="text-sm text-surface-700 dark:text-surface-300">Recurring bill</span>
      </label>

      {isRecurring && (
        <Select
          label="Frequency"
          options={FREQ_OPTIONS}
          {...register('frequency')}
        />
      )}

      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" className="w-4 h-4 rounded accent-brand-600" {...register('autoPay')} />
        <span className="text-sm text-surface-700 dark:text-surface-300">Auto-pay enabled</span>
      </label>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>{bill ? 'Save Changes' : 'Add Bill'}</Button>
      </div>
    </form>
  );
};
