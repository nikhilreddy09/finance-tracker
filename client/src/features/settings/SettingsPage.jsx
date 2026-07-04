import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { User, Sliders, Bell, Sun, Moon, Monitor } from 'lucide-react';
import { profileApi } from '@/api/profile';
import { useThemeStore } from '@/store/themeStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/cn';

const CURRENCY_OPTIONS = [
  { value: 'USD', label: 'USD — US Dollar' },
  { value: 'EUR', label: 'EUR — Euro' },
  { value: 'GBP', label: 'GBP — British Pound' },
  { value: 'CAD', label: 'CAD — Canadian Dollar' },
  { value: 'AUD', label: 'AUD — Australian Dollar' },
  { value: 'INR', label: 'INR — Indian Rupee' },
  { value: 'JPY', label: 'JPY — Japanese Yen' },
];

const LOCALE_OPTIONS = [
  { value: 'en-US', label: 'English (US)' },
  { value: 'en-GB', label: 'English (UK)' },
  { value: 'en-IN', label: 'English (India)' },
  { value: 'fr-FR', label: 'French' },
  { value: 'de-DE', label: 'German' },
  { value: 'ja-JP', label: 'Japanese' },
];

const DATE_FORMAT_OPTIONS = [
  { value: 'MM/dd/yyyy', label: 'MM/DD/YYYY' },
  { value: 'dd/MM/yyyy', label: 'DD/MM/YYYY' },
  { value: 'yyyy-MM-dd', label: 'YYYY-MM-DD' },
  { value: 'MMM d, yyyy', label: 'Jan 1, 2025' },
];

const THEME_OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

const NOTIFICATION_TOGGLES = [
  { key: 'billsDue', label: 'Bills Due', desc: 'Reminders when bills are approaching their due date' },
  { key: 'budgetAlerts', label: 'Budget Alerts', desc: 'Alerts when spending approaches or exceeds budget limits' },
  { key: 'largeTransactions', label: 'Large Transactions', desc: 'Alert for transactions above threshold' },
  { key: 'lowBalance', label: 'Low Balance', desc: 'Alert when account balance drops below threshold' },
  { key: 'goalMilestones', label: 'Goal Milestones', desc: 'Celebrate savings goal progress milestones' },
  { key: 'recurringTransactions', label: 'Recurring Transactions', desc: 'Notify when recurring transactions are processed' },
];

const SectionCard = ({ icon: Icon, title, children }) => (
  <div className="card p-6">
    <div className="flex items-center gap-3 mb-5 pb-4 border-b border-surface-200 dark:border-surface-800">
      <div className="w-8 h-8 rounded-md bg-surface-100 dark:bg-surface-800 flex items-center justify-center">
        <Icon className="w-4 h-4 text-surface-500 dark:text-surface-400" />
      </div>
      <h2 className="font-semibold tracking-tight text-surface-900 dark:text-surface-50">{title}</h2>
    </div>
    {children}
  </div>
);

const Toggle = ({ checked, onChange }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className={cn(
      'relative w-11 h-6 rounded-full transition-colors flex-shrink-0',
      checked ? 'bg-brand-600' : 'bg-surface-300 dark:bg-surface-600',
    )}
  >
    <span className={cn(
      'absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform',
      checked ? 'translate-x-5' : 'translate-x-0',
    )} />
  </button>
);

const SettingsPage = () => {
  const qc = useQueryClient();
  const { theme: localTheme, setTheme } = useThemeStore();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: profileApi.get,
  });

  const { register, handleSubmit, reset, watch, setValue } = useForm({
    defaultValues: {
      householdName: '',
      currency: 'USD',
      locale: 'en-US',
      dateFormat: 'MM/dd/yyyy',
      notificationPreferences: {
        billsDue: true, budgetAlerts: true, largeTransactions: true,
        lowBalance: true, goalMilestones: true, recurringTransactions: false,
        largeTransactionThreshold: 500, lowBalanceThreshold: 100,
      },
    },
  });

  useEffect(() => {
    if (profile) {
      reset({
        householdName: profile.householdName,
        currency: profile.currency,
        locale: profile.locale,
        dateFormat: profile.dateFormat,
        notificationPreferences: profile.notificationPreferences,
      });
    }
  }, [profile, reset]);

  const mutation = useMutation({
    mutationFn: profileApi.update,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Settings saved');
    },
  });

  const notifPrefs = watch('notificationPreferences');
  const onSubmit = (data) => mutation.mutate(data);

  if (isLoading) {
    return (
      <div className="animate-fade-in space-y-6">
        <div className="page-header"><h1 className="page-title">Settings</h1></div>
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-48" />)}
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <Button loading={mutation.isPending} onClick={handleSubmit(onSubmit)}>Save Changes</Button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Profile */}
        <SectionCard icon={User} title="Household Profile">
          <Input
            label="Household Name"
            placeholder="My Household"
            {...register('householdName')}
          />
        </SectionCard>

        {/* Preferences */}
        <SectionCard icon={Sliders} title="Preferences">
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Theme</label>
              <div className="grid grid-cols-3 gap-3">
                {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setTheme(value)}
                    className={cn(
                      'flex flex-col items-center gap-2 p-3 rounded-md border transition-colors',
                      localTheme === value
                        ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/40'
                        : 'border-surface-200 dark:border-surface-800 hover:border-surface-300 dark:hover:border-surface-700',
                    )}
                  >
                    <Icon className={cn('w-5 h-5', localTheme === value ? 'text-brand-600 dark:text-brand-400' : 'text-surface-400')} />
                    <span className={cn('text-sm font-medium', localTheme === value ? 'text-brand-700 dark:text-brand-300' : 'text-surface-600 dark:text-surface-400')}>
                      {label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select label="Currency" options={CURRENCY_OPTIONS} {...register('currency')} />
              <Select label="Locale" options={LOCALE_OPTIONS} {...register('locale')} />
            </div>

            <Select label="Date Format" options={DATE_FORMAT_OPTIONS} {...register('dateFormat')} />
          </div>
        </SectionCard>

        {/* Notifications */}
        <SectionCard icon={Bell} title="Notification Preferences">
          <div className="space-y-4">
            {NOTIFICATION_TOGGLES.map(({ key, label, desc }) => (
              <div key={key} className="flex items-center justify-between gap-4 py-1">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-surface-800 dark:text-surface-200">{label}</p>
                  <p className="text-xs text-surface-400 mt-0.5">{desc}</p>
                </div>
                <Toggle
                  checked={!!notifPrefs?.[key]}
                  onChange={(val) => setValue(`notificationPreferences.${key}`, val)}
                />
              </div>
            ))}

            <div className="border-t border-surface-100 dark:border-surface-700 pt-4 mt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Large Transaction Threshold"
                type="number"
                min="0"
                step="1"
                prefix="$"
                {...register('notificationPreferences.largeTransactionThreshold', { valueAsNumber: true })}
              />
              <Input
                label="Low Balance Threshold"
                type="number"
                min="0"
                step="1"
                prefix="$"
                {...register('notificationPreferences.lowBalanceThreshold', { valueAsNumber: true })}
              />
            </div>
          </div>
        </SectionCard>

        <div className="flex justify-end pb-6">
          <Button type="submit" loading={mutation.isPending}>Save Changes</Button>
        </div>
      </form>
    </div>
  );
};

export default SettingsPage;
