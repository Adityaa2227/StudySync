import type { DayEntry, GroupMonthStats, PersonId } from '../data/types';
import { DailyPlanner } from './DailyPlanner';
import { StatsRow } from './StatsRow';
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
}: HomePageProps) {
  const mine = stats.perPerson[currentUsername];

  return (
    <div className="flex flex-col gap-5">
      <TodayCard
        day={todayEntry}
        currentUsername={currentUsername}
        ownStreak={mine.currentStreak}
        ownHours={mine.hours}
        onChange={onChange}
      />
      <StatsRow stats={stats} />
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
