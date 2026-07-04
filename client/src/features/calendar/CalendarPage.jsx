import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { calendarApi } from '@/api/calendar';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/cn';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const TYPE_CONFIG = {
  bill:      { label: 'Bill',       bg: 'bg-red-100 dark:bg-red-900/30',    text: 'text-red-600 dark:text-red-400',    dot: 'bg-red-500' },
  recurring: { label: 'Recurring',  bg: 'bg-blue-100 dark:bg-blue-900/30',  text: 'text-blue-600 dark:text-blue-400',  dot: 'bg-blue-500' },
  goal:      { label: 'Goal',       bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-600 dark:text-amber-400', dot: 'bg-amber-500' },
};

const EventPill = ({ event }) => {
  const cfg = TYPE_CONFIG[event.type] ?? TYPE_CONFIG.bill;
  return (
    <div
      className={cn('text-xs px-1.5 py-0.5 rounded truncate font-medium cursor-default', cfg.bg, cfg.text)}
      title={`${event.title} — ${formatCurrency(event.amount)}`}
    >
      {event.title}
    </div>
  );
};

const CalendarPage = () => {
  const [current, setCurrent] = useState(dayjs().startOf('month'));
  const [selected, setSelected] = useState(null);

  const start = current.startOf('month').format('YYYY-MM-DD');
  const end = current.endOf('month').format('YYYY-MM-DD');

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['calendar', start, end],
    queryFn: () => calendarApi.events(start, end),
  });

  // Build grid: 6 weeks × 7 days
  const weeks = useMemo(() => {
    const firstDay = current.startOf('month').day(); // 0=Sun
    const daysInMonth = current.daysInMonth();
    const cells = [];

    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(current.date(d));
    while (cells.length % 7 !== 0) cells.push(null);

    const rows = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
    return rows;
  }, [current]);

  const eventsByDate = useMemo(() => {
    const map = {};
    for (const ev of events) {
      const key = dayjs(ev.date).format('YYYY-MM-DD');
      if (!map[key]) map[key] = [];
      map[key].push(ev);
    }
    return map;
  }, [events]);

  const selectedEvents = selected ? (eventsByDate[selected] ?? []) : [];
  const todayStr = dayjs().format('YYYY-MM-DD');

  const totalBills = events.filter((e) => e.type === 'bill').reduce((s, e) => s + e.amount, 0);
  const totalRecurring = events.filter((e) => e.type === 'recurring').reduce((s, e) => s + e.amount, 0);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Calendar</h1>
          <p className="text-sm text-surface-500 mt-0.5">Bills, recurring transactions, and goal deadlines</p>
        </div>
        {/* Month nav */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => { setCurrent(current.subtract(1, 'month')); setSelected(null); }}
            className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-500"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-base font-semibold text-surface-900 dark:text-surface-50 w-36 text-center">
            {current.format('MMMM YYYY')}
          </span>
          <button
            onClick={() => { setCurrent(current.add(1, 'month')); setSelected(null); }}
            className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-500"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => { setCurrent(dayjs().startOf('month')); setSelected(null); }}
            className="px-3 py-1.5 text-sm font-medium rounded-lg bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 hover:bg-surface-200 dark:hover:bg-surface-700"
          >
            Today
          </button>
        </div>
      </div>

      {/* Summary strip */}
      {!isLoading && events.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Bills Due', value: formatCurrency(totalBills), color: 'text-red-500', count: events.filter((e) => e.type === 'bill').length },
            { label: 'Recurring', value: formatCurrency(totalRecurring), color: 'text-blue-600 dark:text-blue-400', count: events.filter((e) => e.type === 'recurring').length },
            { label: 'Goal Deadlines', value: `${events.filter((e) => e.type === 'goal').length}`, color: 'text-amber-600 dark:text-amber-400', count: null },
          ].map(({ label, value, color, count }) => (
            <div key={label} className="card p-4 text-center">
              <p className="text-xs text-surface-400 mb-1">{label}</p>
              <p className={cn('text-lg font-bold tabular-nums', color)}>{value}</p>
              {count !== null && <p className="text-xs text-surface-400 mt-0.5">{count} event{count !== 1 ? 's' : ''}</p>}
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar grid */}
        <div className="lg:col-span-2 card p-4">
          {/* Day headers */}
          <div className="grid grid-cols-7 mb-2">
            {DAYS.map((d) => (
              <div key={d} className="text-center text-xs font-medium text-surface-400 py-2">{d}</div>
            ))}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: 35 }).map((_, i) => <Skeleton key={i} className="h-20" />)}
            </div>
          ) : (
            <div className="space-y-1">
              {weeks.map((week, wi) => (
                <div key={wi} className="grid grid-cols-7 gap-1">
                  {week.map((day, di) => {
                    if (!day) return <div key={di} className="h-20 rounded-lg" />;
                    const dateStr = day.format('YYYY-MM-DD');
                    const dayEvents = eventsByDate[dateStr] ?? [];
                    const isToday = dateStr === todayStr;
                    const isSelected = dateStr === selected;

                    return (
                      <div
                        key={di}
                        onClick={() => setSelected(isSelected ? null : dateStr)}
                        className={cn(
                          'h-20 p-1.5 rounded-lg cursor-pointer transition-all border',
                          isSelected
                            ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
                            : 'border-transparent hover:border-surface-200 dark:hover:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-800/50',
                        )}
                      >
                        <div className={cn(
                          'text-xs font-medium mb-1 w-6 h-6 flex items-center justify-center rounded-full',
                          isToday ? 'bg-brand-600 text-white' : 'text-surface-600 dark:text-surface-400',
                        )}>
                          {day.date()}
                        </div>
                        <div className="space-y-0.5 overflow-hidden">
                          {dayEvents.slice(0, 2).map((ev, i) => (
                            <EventPill key={i} event={ev} />
                          ))}
                          {dayEvents.length > 2 && (
                            <div className="text-xs text-surface-400 pl-1">+{dayEvents.length - 2} more</div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar: selected day or full month list */}
        <div className="space-y-4">
          {/* Legend */}
          <div className="card p-4">
            <p className="text-xs font-medium text-surface-400 mb-3 uppercase tracking-wide">Legend</p>
            <div className="space-y-2">
              {Object.entries(TYPE_CONFIG).map(([type, cfg]) => (
                <div key={type} className="flex items-center gap-2">
                  <span className={cn('w-2.5 h-2.5 rounded-full flex-shrink-0', cfg.dot)} />
                  <span className="text-sm text-surface-600 dark:text-surface-400">{cfg.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Event detail panel */}
          <div className="card p-4">
            <p className="text-xs font-medium text-surface-400 mb-3 uppercase tracking-wide">
              {selected ? dayjs(selected).format('MMMM D, YYYY') : `All Events — ${current.format('MMMM')}`}
            </p>

            {isLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12" />)}
              </div>
            ) : (selected ? selectedEvents : events).length === 0 ? (
              <p className="text-sm text-surface-400 text-center py-4">
                {selected ? 'No events this day' : 'No events this month'}
              </p>
            ) : (
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {(selected ? selectedEvents : events).map((ev, i) => {
                  const cfg = TYPE_CONFIG[ev.type] ?? TYPE_CONFIG.bill;
                  return (
                    <div key={i} className={cn('flex items-start gap-3 p-3 rounded-xl', cfg.bg)}>
                      <span className={cn('w-2 h-2 rounded-full mt-1.5 flex-shrink-0', cfg.dot)} />
                      <div className="min-w-0 flex-1">
                        <p className={cn('text-sm font-medium truncate', cfg.text)}>{ev.title}</p>
                        <p className="text-xs text-surface-500 mt-0.5">
                          {dayjs(ev.date).format('MMM D')} · {cfg.label}
                          {ev.status && ev.status !== 'pending' && (
                            <span className="ml-1 capitalize">· {ev.status}</span>
                          )}
                        </p>
                      </div>
                      <span className={cn('text-sm font-bold tabular-nums flex-shrink-0', cfg.text)}>
                        {formatCurrency(ev.amount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarPage;
