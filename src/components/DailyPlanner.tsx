import { PEOPLE } from '../data/people';
import type { DayEntry } from '../data/types';
import { Avatar } from './ui/Avatar';
import { Card } from './ui/Card';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface DailyPlannerProps {
  year: number;
  month: number;
  monthLabel: string;
  days: DayEntry[];
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onDayClick: (day: DayEntry) => void;
}

export function DailyPlanner({ year, month, monthLabel, days, onPrevMonth, onNextMonth, onDayClick }: DailyPlannerProps) {
  const firstWeekday = new Date(year, month, 1).getDay();
  const cells: (DayEntry | null)[] = [...Array(firstWeekday).fill(null), ...days];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <Card className="flex flex-col p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-lg font-bold text-navy">Daily Planner</h2>
        <div className="flex items-center gap-1 rounded-full border border-navy/10 bg-white/70 px-2 py-1">
          <button
            onClick={onPrevMonth}
            aria-label="Previous month"
            className="flex h-8 w-8 items-center justify-center rounded-full text-navy/60 hover:bg-navy/10 sm:h-6 sm:w-6"
          >
            ‹
          </button>
          <span className="min-w-[76px] text-center text-sm font-semibold text-navy sm:min-w-[88px]">{monthLabel}</span>
          <button
            onClick={onNextMonth}
            aria-label="Next month"
            className="flex h-8 w-8 items-center justify-center rounded-full text-navy/60 hover:bg-navy/10 sm:h-6 sm:w-6"
          >
            ›
          </button>
        </div>
      </div>

      {/* Phone: a tappable vertical list, no horizontal scroll needed. */}
      <div className="mt-4 flex flex-col gap-1.5 sm:hidden">
        {days.map((day) => (
          <DayRow key={day.date} day={day} onClick={onDayClick} />
        ))}
      </div>

      {/* Tablet/desktop: the familiar month grid. */}
      <div className="mt-4 hidden overflow-x-auto sm:block">
        <div className="min-w-[560px]">
          <div className="grid grid-cols-7 gap-1.5">
            {WEEKDAYS.map((w) => (
              <div key={w} className="px-1 pb-1 text-center text-xs font-semibold uppercase tracking-wide text-navy/40">
                {w}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {cells.map((day, idx) => (
              <DayCell key={idx} day={day} onClick={onDayClick} />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-5 border-t border-navy/10 pt-4 text-sm text-navy/60">
        <span className="flex items-center gap-1.5">🔥 = Goal Done</span>
        <span className="flex items-center gap-1.5">🤡 = Goal Missed</span>
        <span className="text-navy/40">Tap a day to mark it or plan topics</span>
      </div>
    </Card>
  );
}

function DayRow({ day, onClick }: { day: DayEntry; onClick: (day: DayEntry) => void }) {
  const dateNum = Number(day.date.slice(-2));
  const weekdayLabel = WEEKDAYS[day.weekday];

  return (
    <button
      onClick={() => onClick(day)}
      className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition-colors active:bg-white/80 ${
        day.isToday ? 'border-priyanka/40 bg-priyanka/10 ring-1 ring-priyanka/30' : 'border-navy/5 bg-white/40'
      }`}
    >
      <div className="flex w-11 shrink-0 flex-col items-center">
        <span className={`text-[10px] font-semibold uppercase ${day.isToday ? 'text-priyanka' : 'text-navy/40'}`}>
          {weekdayLabel}
        </span>
        <span className={`text-base font-bold ${day.isToday ? 'text-priyanka' : 'text-navy'}`}>{dateNum}</span>
      </div>
      <div className="flex flex-1 items-center justify-between gap-1">
        {PEOPLE.map((person) => {
          const entry = day.people[person.id];
          const marker = entry.leave
            ? '🏖️'
            : entry.dsa === 'fire'
              ? '🔥'
              : entry.dsa === 'clown'
                ? '🤡'
                : day.isFuture
                  ? null
                  : '⚪';
          return (
            <span key={person.id} className="flex flex-1 flex-col items-center gap-0.5">
              <Avatar person={person} size={16} />
              <span className="text-sm leading-none">{marker ?? '–'}</span>
            </span>
          );
        })}
      </div>
    </button>
  );
}

function DayCell({ day, onClick }: { day: DayEntry | null; onClick: (day: DayEntry) => void }) {
  if (!day) {
    return <div className="min-h-[92px] rounded-xl" />;
  }

  const dateNum = Number(day.date.slice(-2));

  return (
    <div
      onClick={() => onClick(day)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(day);
        }
      }}
      className={`flex min-h-[92px] cursor-pointer flex-col gap-0.5 rounded-xl border p-1.5 transition-colors hover:border-navy/20 hover:bg-white/70 ${
        day.isToday
          ? 'border-priyanka/40 bg-priyanka/10 ring-1 ring-priyanka/30'
          : 'border-navy/5 bg-white/40'
      }`}
    >
      <span className={`text-[11px] font-semibold ${day.isToday ? 'text-priyanka' : 'text-navy/50'}`}>
        {dateNum}
      </span>

      <div className="flex flex-col gap-0.5">
        {PEOPLE.map((person) => {
          const entry = day.people[person.id];
          const topicsText = entry.topics.join(', ');
          const marker = entry.leave
            ? '🏖️'
            : entry.dsa === 'fire'
              ? '🔥'
              : entry.dsa === 'clown'
                ? '🤡'
                : day.isFuture
                  ? null
                  : '⚪';
          return (
            <div key={person.id} className="flex items-center gap-1 overflow-hidden">
              <Avatar person={person} size={12} />
              {marker && <span className="text-[11px] leading-none">{marker}</span>}
              {topicsText && (
                <span className="truncate text-[9px] leading-none text-navy/50" title={topicsText}>
                  {topicsText}
                </span>
              )}
              {!marker && !topicsText && <span className="text-[9px] leading-none text-navy/20">–</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
