import { useForm } from 'react-hook-form';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';

const PRESET_COLORS = ['#3b5bff', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#64748b'];
const PRESET_ICONS = ['🎯', '🏠', '🚗', '✈️', '💍', '🎓', '💻', '🏖️', '🛡️', '💰'];

export const GoalForm = ({ goal, accounts, onSubmit, onCancel, loading }) => {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      name: goal?.name ?? '',
      targetAmount: goal?.targetAmount ?? '',
      savedAmount: goal?.savedAmount ?? 0,
      targetDate: goal?.targetDate ? new Date(goal.targetDate).toISOString().slice(0, 10) : '',
      account: goal?.account?._id ?? goal?.account ?? '',
      color: goal?.color ?? '#3b5bff',
      icon: goal?.icon ?? '🎯',
    },
  });

  const selectedColor = watch('color');
  const selectedIcon = watch('icon');

  const handleFormSubmit = (data) => {
    const payload = { ...data, targetAmount: Number(data.targetAmount), savedAmount: Number(data.savedAmount) };
    if (!payload.account) delete payload.account;
    if (!payload.targetDate) delete payload.targetDate;
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <Input
        label="Goal Name"
        placeholder="e.g. Emergency Fund, New Car"
        required
        error={errors.name?.message}
        {...register('name', { required: 'Name is required' })}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Target Amount"
          type="number"
          step="0.01"
          min="1"
          prefix="$"
          required
          placeholder="0.00"
          error={errors.targetAmount?.message}
          {...register('targetAmount', { required: 'Required', valueAsNumber: true })}
        />
        <Input
          label="Already Saved"
          type="number"
          step="0.01"
          min="0"
          prefix="$"
          placeholder="0.00"
          {...register('savedAmount', { valueAsNumber: true })}
        />
      </div>

      <Input label="Target Date" type="date" {...register('targetDate')} />

      <Select
        label="Linked Account (optional)"
        placeholder="None"
        options={accounts.map((a) => ({ value: a._id, label: a.name }))}
        {...register('account')}
      />

      {/* Icon picker */}
      <div>
        <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Icon</label>
        <div className="flex flex-wrap gap-2">
          {PRESET_ICONS.map((icon) => (
            <button
              key={icon}
              type="button"
              onClick={() => setValue('icon', icon)}
              className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center transition-all border-2 ${
                selectedIcon === icon ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20' : 'border-transparent hover:bg-surface-100 dark:hover:bg-surface-700'
              }`}
            >
              {icon}
            </button>
          ))}
        </div>
      </div>

      {/* Color picker */}
      <div>
        <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Color</label>
        <div className="flex items-center gap-2 flex-wrap">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setValue('color', c)}
              className="w-7 h-7 rounded-full border-2 transition-all"
              style={{ backgroundColor: c, borderColor: selectedColor === c ? '#1e293b' : 'transparent', transform: selectedColor === c ? 'scale(1.2)' : 'scale(1)' }}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>{goal ? 'Save Changes' : 'Create Goal'}</Button>
      </div>
    </form>
  );
};
