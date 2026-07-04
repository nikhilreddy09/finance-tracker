import { useForm } from 'react-hook-form';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';

const ACCOUNT_TYPES = [
  { value: 'checking', label: 'Checking' },
  { value: 'savings', label: 'Savings' },
  { value: 'credit', label: 'Credit Card' },
  { value: 'investment', label: 'Investment' },
  { value: 'cash', label: 'Cash' },
  { value: 'other', label: 'Other' },
];

const PRESET_COLORS = ['#3b5bff', '#22c55e', '#ef4444', '#f59e0b', '#8b5cf6', '#06b6d4', '#ec4899', '#64748b'];

export const AccountForm = ({ account, onSubmit, onCancel, loading }) => {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      name: account?.name ?? '',
      institution: account?.institution ?? '',
      type: account?.type ?? 'checking',
      balance: account?.balance ?? 0,
      currency: account?.currency ?? 'USD',
      color: account?.color ?? '#3b5bff',
      notes: account?.notes ?? '',
      includeInNetWorth: account?.includeInNetWorth ?? true,
    },
  });

  const selectedColor = watch('color');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Account Name"
        placeholder="e.g. Chase Checking"
        required
        error={errors.name?.message}
        {...register('name', { required: 'Name is required' })}
      />

      <Select
        label="Account Type"
        options={ACCOUNT_TYPES}
        required
        {...register('type', { required: true })}
      />

      <Input
        label="Institution"
        placeholder="e.g. Chase Bank"
        {...register('institution')}
      />

      <Input
        label="Current Balance"
        type="number"
        step="0.01"
        prefix="$"
        required
        error={errors.balance?.message}
        {...register('balance', { required: 'Balance is required', valueAsNumber: true })}
      />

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
          <input
            type="color"
            value={selectedColor}
            onChange={(e) => setValue('color', e.target.value)}
            className="w-7 h-7 rounded-full cursor-pointer border border-surface-300 overflow-hidden"
            title="Custom color"
          />
        </div>
      </div>

      <Input
        label="Notes"
        placeholder="Optional notes"
        {...register('notes')}
      />

      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" className="w-4 h-4 rounded accent-brand-600" {...register('includeInNetWorth')} />
        <span className="text-sm text-surface-700 dark:text-surface-300">Include in net worth</span>
      </label>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>{account ? 'Save Changes' : 'Add Account'}</Button>
      </div>
    </form>
  );
};
