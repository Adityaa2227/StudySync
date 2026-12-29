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
    <Card className="flex flex-col p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-lg font-bold text-navy">Daily Planner</h2>
        <div className="flex items-center gap-1 rounded-full border border-navy/10 bg-white/70 px-2 py-1">
          <button
            onClick={onPrevMonth}
            aria-label="Previous month"
            className="flex h-6 w-6 items-center justify-center rounded-full text-navy/60 hover:bg-navy/10"
          >
            ‹
          </button>
          <span className="min-w-[88px] text-center text-sm font-semibold text-navy">{monthLabel}</span>
          <button
            onClick={onNextMonth}
            aria-label="Next month"
            className="flex h-6 w-6 items-center justify-center rounded-full text-navy/60 hover:bg-navy/10"
          >
            ›
          </button>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <div className="min-w-[620px]">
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
        <span className="text-navy/40">Tap a day to mark it</span>
      </div>
    </Card>
  );
}

function DayCell({ day, onClick }: { day: DayEntry | null; onClick: (day: DayEntry) => void }) {
  if (!day) {
    return <div className="min-h-[92px] rounded-xl" />;
  }

  const dateNum = Number(day.date.slice(-2));
  const clickable = !day.isFuture;

  return (
    <div
      onClick={clickable ? () => onClick(day) : undefined}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      onKeyDown={
        clickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick(day);
              }
            }
          : undefined
      }
      className={`flex min-h-[92px] flex-col gap-0.5 rounded-xl border p-1.5 ${
        day.isToday
          ? 'border-priyanka/40 bg-priyanka/10 ring-1 ring-priyanka/30'
          : 'border-navy/5 bg-white/40'
      } ${clickable ? 'cursor-pointer transition-colors hover:border-navy/20 hover:bg-white/70' : ''}`}
    >
      <span className={`text-[11px] font-semibold ${day.isToday ? 'text-priyanka' : 'text-navy/50'}`}>
        {dateNum}
      </span>

      {day.isFuture ? (
        <span className="mt-1 text-[11px] text-navy/30">—</span>
      ) : (
        <div className="flex flex-col gap-0.5">
          {PEOPLE.map((person) => {
            const entry = day.people[person.id];
            const topicsText = entry.topics.join(', ');
            return (
              <div key={person.id} className="flex items-center gap-1 overflow-hidden">
                <Avatar person={person} size={12} />
                <span className="text-[11px] leading-none">
                  {entry.dsa === 'fire' ? '🔥' : '🤡'}
                </span>
                {topicsText && (
                  <span
                    className="truncate text-[9px] leading-none text-navy/50"
                    title={topicsText}
                  >
                    {topicsText}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
