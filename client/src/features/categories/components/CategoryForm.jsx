import { useForm } from 'react-hook-form';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const PRESET_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#22c55e', '#14b8a6',
  '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899', '#64748b',
];

export const CategoryForm = ({ category, defaultType, onSubmit, onCancel, loading }) => {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      name: category?.name ?? '',
      color: category?.color ?? '#6366f1',
      type: category?.type ?? defaultType ?? 'expense',
    },
  });

  const selectedColor = watch('color');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Name"
        placeholder="e.g. Groceries"
        required
        error={errors.name?.message}
        {...register('name', { required: 'Name is required' })}
      />

      {/* Color */}
      <div>
        <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Color</label>
        <div className="flex items-center gap-2 flex-wrap">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setValue('color', c)}
              className="w-7 h-7 rounded-full border-2 transition-all"
              style={{
                backgroundColor: c,
                borderColor: selectedColor === c ? '#1e293b' : 'transparent',
                transform: selectedColor === c ? 'scale(1.2)' : 'scale(1)',
              }}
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

      {/* Preview */}
      <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-50 dark:bg-surface-700/50">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-sm"
          style={{ backgroundColor: selectedColor }}
        >
          {watch('name')?.charAt(0)?.toUpperCase() || '?'}
        </div>
        <span className="text-sm font-medium text-surface-700 dark:text-surface-200">
          {watch('name') || 'Category name'}
        </span>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>{category ? 'Save Changes' : 'Add Category'}</Button>
      </div>
    </form>
  );
};
