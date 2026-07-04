import { useForm } from 'react-hook-form';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';

const TYPE_OPTIONS = [
  { value: 'house', label: 'House' },
  { value: 'car', label: 'Car' },
  { value: 'property', label: 'Property' },
  { value: 'gold', label: 'Gold' },
  { value: 'jewelry', label: 'Jewelry' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'retirement', label: 'Retirement Account' },
  { value: 'collectible', label: 'Collectible' },
  { value: 'other', label: 'Other' },
];

export const AssetForm = ({ asset, onSubmit, onCancel, loading }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      name: asset?.name ?? '',
      type: asset?.type ?? 'house',
      purchasePrice: asset?.purchasePrice ?? '',
      currentValue: asset?.currentValue ?? '',
      purchaseDate: asset?.purchaseDate ? new Date(asset.purchaseDate).toISOString().slice(0, 10) : '',
      depreciationRate: asset?.depreciationRate ?? 0,
      notes: asset?.notes ?? '',
    },
  });

  const handleFormSubmit = (data) => {
    const payload = {
      ...data,
      purchasePrice: Number(data.purchasePrice),
      currentValue: Number(data.currentValue),
      depreciationRate: Number(data.depreciationRate),
    };
    if (!payload.purchaseDate) delete payload.purchaseDate;
    if (!payload.notes) delete payload.notes;
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <Input
        label="Asset Name"
        placeholder="e.g. Home, Tesla Model 3"
        required
        error={errors.name?.message}
        {...register('name', { required: 'Name is required' })}
      />

      <Select label="Type" options={TYPE_OPTIONS} required {...register('type')} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Purchase Price"
          type="number"
          step="0.01"
          min="0"
          prefix="$"
          required
          placeholder="0.00"
          error={errors.purchasePrice?.message}
          {...register('purchasePrice', { required: 'Required', valueAsNumber: true })}
        />
        <Input
          label="Current Value"
          type="number"
          step="0.01"
          min="0"
          prefix="$"
          required
          placeholder="0.00"
          error={errors.currentValue?.message}
          {...register('currentValue', { required: 'Required', valueAsNumber: true })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Purchase Date" type="date" {...register('purchaseDate')} />
        <Input
          label="Depreciation Rate (%/yr)"
          type="number"
          step="0.1"
          min="0"
          max="100"
          suffix="%"
          {...register('depreciationRate', { valueAsNumber: true })}
        />
      </div>

      <Input label="Notes" placeholder="Optional notes" {...register('notes')} />

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>{asset ? 'Save Changes' : 'Add Asset'}</Button>
      </div>
    </form>
  );
};
