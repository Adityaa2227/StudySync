import { PEOPLE } from '../data/people';
import type { DayEntry } from '../data/types';
import { Avatar } from './ui/Avatar';
import { Card } from './ui/Card';
import { MonthSwitcher } from './ui/MonthSwitcher';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAY_INITIALS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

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
        <MonthSwitcher monthLabel={monthLabel} onPrevMonth={onPrevMonth} onNextMonth={onNextMonth} />
      </div>

      {/* Phone: a compact 7-column month grid — fits 360px with no horizontal scroll. */}
      <div className="mt-4 sm:hidden">
        <div className="grid grid-cols-7 gap-1">
          {WEEKDAY_INITIALS.map((w, i) => (
            <div key={i} className="text-center text-[10px] font-semibold uppercase tracking-wide text-navy/40">
              {w}
            </div>
          ))}
        </div>
        <div className="mt-1 grid grid-cols-7 gap-1">
          {cells.map((day, idx) => (
            <DayGridCell key={idx} day={day} onClick={onDayClick} />
          ))}
        </div>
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

/** Compact phone cell: date + 3 small per-person marks, no topics (those live in the day window). */
function DayGridCell({ day, onClick }: { day: DayEntry | null; onClick: (day: DayEntry) => void }) {
  if (!day) return <div className="aspect-square rounded-lg" />;

  const dateNum = Number(day.date.slice(-2));

  return (
    <button
      onClick={() => onClick(day)}
      className={`flex aspect-square min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg border transition-colors active:bg-white/80 ${
        day.isToday ? 'border-priyanka/40 bg-priyanka/10 ring-1 ring-priyanka/30' : 'border-navy/5 bg-white/40'
      }`}
    >
      <span className={`text-[11px] font-semibold ${day.isToday ? 'text-priyanka' : 'text-navy/60'}`}>{dateNum}</span>
      <span className="flex items-center gap-0.5 leading-none">
        {PEOPLE.map((person) => {
          const entry = day.people[person.id];
          const marker = entry.leave ? '🏖️' : entry.dsa === 'fire' ? '🔥' : entry.dsa === 'clown' ? '🤡' : null;
          return marker ? (
            <span key={person.id} className="text-[9px]">
              {marker}
            </span>
          ) : (
            <span key={person.id} className="h-1 w-1 rounded-full" style={{ backgroundColor: `${person.color}80` }} />
          );
        })}
      </span>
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
