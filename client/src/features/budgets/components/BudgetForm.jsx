import { useForm } from 'react-hook-form';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';

const PERIOD_OPTIONS = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'yearly', label: 'Yearly' },
  { value: 'custom', label: 'Custom' },
];

const toDate = (d) => d ? new Date(d).toISOString().slice(0, 10) : '';

export const BudgetForm = ({ budget, categories, onSubmit, onCancel, loading }) => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: {
      name: budget?.name ?? '',
      amount: budget?.amount ?? '',
      period: budget?.period ?? 'monthly',
      category: budget?.category?._id ?? budget?.category ?? '',
      startDate: toDate(budget?.startDate) || new Date().toISOString().slice(0, 10),
      endDate: toDate(budget?.endDate),
      alertThreshold: budget?.alertThreshold ?? 80,
    },
  });

  const period = watch('period');

  const handleFormSubmit = (data) => {
    const payload = { ...data, amount: Number(data.amount), alertThreshold: Number(data.alertThreshold) };
    if (!payload.category) delete payload.category;
    if (!payload.endDate) delete payload.endDate;
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <Input
        label="Budget Name"
        placeholder="e.g. Monthly Groceries"
        required
        error={errors.name?.message}
        {...register('name', { required: 'Name is required' })}
      />

      <Input
        label="Amount"
        type="number"
        step="0.01"
        min="1"
        prefix="$"
        required
        placeholder="0.00"
        error={errors.amount?.message}
        {...register('amount', { required: 'Amount is required', valueAsNumber: true })}
      />

      <Select
        label="Period"
        options={PERIOD_OPTIONS}
        required
        {...register('period')}
      />

      <Select
        label="Category (optional)"
        placeholder="All expense categories"
        options={categories.map((c) => ({ value: c._id, label: c.name }))}
        {...register('category')}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Start Date" type="date" required {...register('startDate', { required: true })} />
        {period === 'custom' && (
          <Input label="End Date" type="date" {...register('endDate')} />
        )}
      </div>

      <Input
        label="Alert Threshold (%)"
        type="number"
        min="1"
        max="100"
        suffix="%"
        hint="Get a warning when spending reaches this % of the budget"
        {...register('alertThreshold', { valueAsNumber: true })}
      />

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>{budget ? 'Save Changes' : 'Add Budget'}</Button>
      </div>
    </form>
  );
};
