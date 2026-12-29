import { getISTNow, parseISODate, resolveTaskDeadlineDate } from '../data/dateUtils';
import type { DayEntry, GroupMonthStats, PersonId, Task } from '../data/types';
import { DailyPlanner } from './DailyPlanner';
import { TodayCard } from './TodayCard';

interface HomePageProps {
  todayEntry: DayEntry;
  currentUsername: PersonId;
  stats: GroupMonthStats;
  year: number;
  month: number;
  monthLabel: string;
  days: DayEntry[];
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onDayClick: (day: DayEntry) => void;
  onChange: () => void;
  tasks: Task[] | null;
  onOpenTasks: () => void;
}

function sortKey(task: Task): string {
  if (!task.dueDate) return '9999-99-99T99:99';
  return `${resolveTaskDeadlineDate(task.dueDate, task.dueTime)}T${task.dueTime ?? '23:59'}`;
}

export function HomePage({
  todayEntry,
  currentUsername,
  stats,
  year,
  month,
  monthLabel,
  days,
  onPrevMonth,
  onNextMonth,
  onDayClick,
  onChange,
  tasks,
  onOpenTasks,
}: HomePageProps) {
  const mine = stats.perPerson[currentUsername];
  const ownPending = tasks
    ? tasks.filter((t) => t.member === currentUsername && !t.done).sort((a, b) => sortKey(a).localeCompare(sortKey(b)))
    : [];
  const nearest = ownPending.find((t) => t.dueDate);
  const now = getISTNow();

  return (
    <div className="flex flex-col gap-5">
      <TodayCard
        day={todayEntry}
        currentUsername={currentUsername}
        ownStreak={mine.currentStreak}
        ownHours={mine.hours}
        ownLeave={mine.leave}
        onChange={onChange}
      />

      {ownPending.length > 0 && (
        <button
          onClick={onOpenTasks}
          className="flex items-center gap-2 rounded-2xl border border-white/60 bg-white/60 px-4 py-3 text-left text-sm shadow-[0_8px_30px_rgba(99,70,160,0.12)] backdrop-blur-xl transition hover:bg-white/80"
        >
          <span className="text-lg">✅</span>
          <span className="font-medium text-navy">
            {ownPending.length} task{ownPending.length === 1 ? '' : 's'} pending
          </span>
          {nearest?.dueDate && (
            <span className="text-navy/50">
              · nearest:{' '}
              {(() => {
                const realDate = resolveTaskDeadlineDate(nearest.dueDate, nearest.dueTime);
                return realDate === now.date ? 'today' : parseISODate(realDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
              })()}
            </span>
          )}
          <span className="ml-auto text-navy/30">→</span>
        </button>
      )}

      <DailyPlanner
        year={year}
        month={month}
        monthLabel={monthLabel}
        days={days}
        onPrevMonth={onPrevMonth}
        onNextMonth={onNextMonth}
        onDayClick={onDayClick}
      />
    </div>
  );
}
