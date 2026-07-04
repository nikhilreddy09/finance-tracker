import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { Bell, CheckCheck, Trash2, AlertTriangle, TrendingDown, Target, RefreshCw, DollarSign, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import { notificationsApi } from '@/api/notifications';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn } from '@/lib/cn';

dayjs.extend(relativeTime);

const NOTIF_KEY = ['notifications'];

const TYPE_CONFIG = {
  bill_due:            { icon: AlertTriangle, color: 'text-red-500',    bg: 'bg-red-100 dark:bg-red-900/30' },
  budget_alert:        { icon: TrendingDown,  color: 'text-amber-500',  bg: 'bg-amber-100 dark:bg-amber-900/30' },
  goal_milestone:      { icon: Target,        color: 'text-green-600',  bg: 'bg-green-100 dark:bg-green-900/30' },
  recurring_processed: { icon: RefreshCw,     color: 'text-blue-600',   bg: 'bg-blue-100 dark:bg-blue-900/30' },
  large_transaction:   { icon: DollarSign,    color: 'text-purple-600', bg: 'bg-purple-100 dark:bg-purple-900/30' },
  low_balance:         { icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-100 dark:bg-orange-900/30' },
  general:             { icon: Info,          color: 'text-surface-500', bg: 'bg-surface-100 dark:bg-surface-700' },
};

const PRIORITY_DOT = {
  high:   'bg-red-500',
  medium: 'bg-amber-400',
  low:    'bg-surface-300',
};

const FILTER_TABS = [
  { value: '', label: 'All' },
  { value: 'true', label: 'Unread' },
];

const NotificationRow = ({ notification, onMarkRead, onDelete, markReadLoading, deleteLoading }) => {
  const cfg = TYPE_CONFIG[notification.type] ?? TYPE_CONFIG.general;
  const Icon = cfg.icon;

  return (
    <div className={cn(
      'flex items-start gap-4 p-4 rounded-xl border transition-all',
      notification.isRead
        ? 'border-surface-100 dark:border-surface-800 bg-white dark:bg-surface-900'
        : 'border-brand-200 dark:border-brand-800 bg-brand-50/40 dark:bg-brand-900/10',
    )}>
      {/* Icon */}
      <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5', cfg.bg)}>
        <Icon className={cn('w-4 h-4', cfg.color)} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <p className={cn('text-sm font-semibold', notification.isRead ? 'text-surface-700 dark:text-surface-300' : 'text-surface-900 dark:text-surface-50')}>
              {notification.title}
            </p>
            <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', PRIORITY_DOT[notification.priority] ?? 'bg-surface-300')} />
          </div>
          <span className="text-xs text-surface-400 flex-shrink-0 mt-0.5">
            {dayjs(notification.createdAt).fromNow()}
          </span>
        </div>
        <p className="text-sm text-surface-500 dark:text-surface-400 mt-1 leading-relaxed">{notification.message}</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 flex-shrink-0">
        {!notification.isRead && (
          <button
            onClick={() => onMarkRead(notification._id)}
            disabled={markReadLoading}
            className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400 hover:text-brand-600 transition-colors"
            title="Mark as read"
          >
            <CheckCheck className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          onClick={() => onDelete(notification._id)}
          disabled={deleteLoading}
          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-surface-400 hover:text-red-500 transition-colors"
          title="Delete"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

const NotificationsPage = () => {
  const qc = useQueryClient();
  const [unreadOnly, setUnreadOnly] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: [...NOTIF_KEY, unreadOnly],
    queryFn: () => notificationsApi.list({ unread: unreadOnly || undefined, limit: 50 }),
  });

  const notifications = data?.data ?? [];
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const invalidate = () => qc.invalidateQueries({ queryKey: NOTIF_KEY });

  const markReadMutation = useMutation({
    mutationFn: notificationsApi.markRead,
    onSuccess: () => { invalidate(); qc.invalidateQueries({ queryKey: ['dashboard'] }); },
  });

  const markAllMutation = useMutation({
    mutationFn: notificationsApi.markAllRead,
    onSuccess: () => { invalidate(); qc.invalidateQueries({ queryKey: ['dashboard'] }); toast.success('All notifications marked as read'); },
  });

  const deleteMutation = useMutation({
    mutationFn: notificationsApi.delete,
    onSuccess: () => invalidate(),
  });

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Notifications</h1>
          {!isLoading && notifications.length > 0 && (
            <p className="text-sm text-surface-500 mt-0.5">
              {unreadCount > 0
                ? <><span className="font-medium text-brand-600">{unreadCount} unread</span> · {notifications.length} total</>
                : `${notifications.length} notification${notifications.length !== 1 ? 's' : ''}`}
            </p>
          )}
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            icon={<CheckCheck className="w-4 h-4" />}
            loading={markAllMutation.isPending}
            onClick={() => markAllMutation.mutate()}
          >
            Mark All Read
          </Button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 p-1 bg-surface-100 dark:bg-surface-800 rounded-xl w-fit mb-6">
        {FILTER_TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setUnreadOnly(t.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              unreadOnly === t.value
                ? 'bg-white dark:bg-surface-700 text-surface-900 dark:text-surface-50 shadow-card'
                : 'text-surface-500 hover:text-surface-700 dark:hover:text-surface-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20" />)}
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={unreadOnly ? 'No unread notifications' : 'No notifications yet'}
          description={unreadOnly ? 'You\'re all caught up!' : 'Alerts for bills, budgets, goals, and more will appear here.'}
        />
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <NotificationRow
              key={n._id}
              notification={n}
              onMarkRead={(id) => markReadMutation.mutate(id)}
              onDelete={(id) => deleteMutation.mutate(id)}
              markReadLoading={markReadMutation.isPending}
              deleteLoading={deleteMutation.isPending}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
