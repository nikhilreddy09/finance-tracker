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

const PAYMENT_METHODS = [
  { value: '', label: 'None' },
  { value: 'cash', label: 'Cash' },
  { value: 'debit_card', label: 'Debit Card' },
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'digital_wallet', label: 'Digital Wallet' },
  { value: 'check', label: 'Check' },
  { value: 'other', label: 'Other' },
];

const toDateInput = (date) => {
  if (!date) return new Date().toISOString().slice(0, 10);
  return new Date(date).toISOString().slice(0, 10);
};

export const TransactionForm = ({ tx, accounts, categories, onSubmit, onCancel, loading, defaultType = 'expense' }) => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: {
      type: tx?.type ?? defaultType,
      amount: tx?.amount ?? '',
      date: toDateInput(tx?.date),
      description: tx?.description ?? '',
      merchant: tx?.merchant ?? '',
      notes: tx?.notes ?? '',
      account: tx?.account?._id ?? tx?.account ?? accounts[0]?._id ?? '',
      toAccount: tx?.toAccount?._id ?? tx?.toAccount ?? '',
      category: tx?.category?._id ?? tx?.category ?? '',
      paymentMethod: tx?.paymentMethod ?? '',
      tags: tx?.tags?.join(', ') ?? '',
    },
  });

  const txType = watch('type');
  const filteredCategories = categories.filter((c) => txType === 'transfer' || c.type === txType);

  const handleFormSubmit = (data) => {
    const payload = {
      ...data,
      amount: Number(data.amount),
      tags: data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
    };
    if (!payload.category) delete payload.category;
    if (!payload.toAccount) delete payload.toAccount;
    if (!payload.paymentMethod) delete payload.paymentMethod;
    if (!payload.merchant) delete payload.merchant;
    if (!payload.notes) delete payload.notes;
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {/* Type selector */}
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
          {...register('amount', { required: 'Amount is required', valueAsNumber: true, min: { value: 0.01, message: 'Must be > 0' } })}
        />
        <Input
          label="Date"
          type="date"
          required
          {...register('date', { required: true })}
        />
      </div>

      <Input
        label="Description"
        placeholder="What was this for?"
        {...register('description')}
      />

      {txType !== 'transfer' && (
        <Input
          label="Merchant"
          placeholder="Store or payee name"
          {...register('merchant')}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Account"
          options={accounts.map((a) => ({ value: a._id, label: a.name }))}
          required
          error={errors.account?.message}
          {...register('account', { required: 'Account is required' })}
        />

        {txType === 'transfer' ? (
          <Select
            label="To Account"
            options={accounts.map((a) => ({ value: a._id, label: a.name }))}
            required
            error={errors.toAccount?.message}
            {...register('toAccount', { required: 'Destination required' })}
          />
        ) : (
          <Select
            label="Category"
            placeholder="Select category"
            options={filteredCategories.map((c) => ({ value: c._id, label: c.name }))}
            {...register('category')}
          />
        )}
      </div>

      {txType !== 'transfer' && (
        <Select
          label="Payment Method"
          options={PAYMENT_METHODS}
          {...register('paymentMethod')}
        />
      )}

      <Input
        label="Tags"
        placeholder="food, travel, work (comma separated)"
        {...register('tags')}
      />

      <Input
        label="Notes"
        placeholder="Optional notes"
        {...register('notes')}
      />

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>{tx ? 'Save Changes' : 'Add Transaction'}</Button>
      </div>
    </form>
  );
};
