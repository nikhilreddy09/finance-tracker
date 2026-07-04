import { useForm } from 'react-hook-form';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';

const TYPE_OPTIONS = [
  { value: 'mortgage', label: 'Mortgage' },
  { value: 'car_loan', label: 'Car Loan' },
  { value: 'personal_loan', label: 'Personal Loan' },
  { value: 'student_loan', label: 'Student Loan' },
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'other', label: 'Other' },
];

export const LiabilityForm = ({ liability, accounts, onSubmit, onCancel, loading }) => {
  const accountOptions = accounts.map((a) => ({ value: a._id, label: a.name }));

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      name: liability?.name ?? '',
      type: liability?.type ?? 'mortgage',
      originalBalance: liability?.originalBalance ?? '',
      currentBalance: liability?.currentBalance ?? '',
      interestRate: liability?.interestRate ?? '',
      monthlyPayment: liability?.monthlyPayment ?? '',
      startDate: liability?.startDate ? new Date(liability.startDate).toISOString().slice(0, 10) : '',
      endDate: liability?.endDate ? new Date(liability.endDate).toISOString().slice(0, 10) : '',
      account: liability?.account?._id ?? liability?.account ?? '',
      notes: liability?.notes ?? '',
    },
  });

  const handleFormSubmit = (data) => {
    const payload = {
      ...data,
      originalBalance: Number(data.originalBalance),
      currentBalance: Number(data.currentBalance),
      interestRate: data.interestRate !== '' ? Number(data.interestRate) : undefined,
      monthlyPayment: data.monthlyPayment !== '' ? Number(data.monthlyPayment) : undefined,
    };
    if (!payload.startDate) delete payload.startDate;
    if (!payload.endDate) delete payload.endDate;
    if (!payload.account) delete payload.account;
    if (!payload.notes) delete payload.notes;
    if (payload.interestRate === undefined) delete payload.interestRate;
    if (payload.monthlyPayment === undefined) delete payload.monthlyPayment;
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <Input
        label="Liability Name"
        placeholder="e.g. Home Mortgage, Car Loan"
        required
        error={errors.name?.message}
        {...register('name', { required: 'Name is required' })}
      />

      <Select label="Type" options={TYPE_OPTIONS} required {...register('type')} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Original Balance"
          type="number"
          step="0.01"
          min="0"
          prefix="$"
          required
          placeholder="0.00"
          error={errors.originalBalance?.message}
          {...register('originalBalance', { required: 'Required', valueAsNumber: true })}
        />
        <Input
          label="Current Balance"
          type="number"
          step="0.01"
          min="0"
          prefix="$"
          required
          placeholder="0.00"
          error={errors.currentBalance?.message}
          {...register('currentBalance', { required: 'Required', valueAsNumber: true })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Interest Rate"
          type="number"
          step="0.01"
          min="0"
          max="100"
          suffix="%"
          placeholder="0.00"
          {...register('interestRate')}
        />
        <Input
          label="Monthly Payment"
          type="number"
          step="0.01"
          min="0"
          prefix="$"
          placeholder="0.00"
          {...register('monthlyPayment')}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Start Date" type="date" {...register('startDate')} />
        <Input label="End / Payoff Date" type="date" {...register('endDate')} />
      </div>

      {accountOptions.length > 0 && (
        <Select
          label="Linked Account"
          options={accountOptions}
          placeholder="None"
          {...register('account')}
        />
      )}

      <Input label="Notes" placeholder="Optional notes" {...register('notes')} />

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>{liability ? 'Save Changes' : 'Add Liability'}</Button>
      </div>
    </form>
  );
};
