import type { GroupMonthStats, PersonId, SubjectSlice } from '../data/types';
import { Card } from './ui/Card';
import { MonthSwitcher } from './ui/MonthSwitcher';
import { StudyHoursTrend } from './StudyHoursTrend';
import { SubjectProgress } from './SubjectProgress';

interface AnalyticsPageProps {
  version: number;
  stats: GroupMonthStats;
  currentUsername: PersonId;
  subjectSlices: SubjectSlice[];
  monthLabel: string;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

export function AnalyticsPage({ version, stats, currentUsername, subjectSlices, monthLabel, onPrevMonth, onNextMonth }: AnalyticsPageProps) {
  const mine = stats.perPerson[currentUsername];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-end">
        <MonthSwitcher monthLabel={monthLabel} onPrevMonth={onPrevMonth} onNextMonth={onNextMonth} />
      </div>
      <Card className="p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-navy/50">Your Hours</p>
        <p className="mt-1 font-heading text-3xl font-bold text-navy">
          {mine.hours}
          <span className="ml-1 text-base font-semibold text-navy/50">hrs this month</span>
        </p>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <StudyHoursTrend version={version} />
        </div>
        <div className="lg:col-span-5">
          <SubjectProgress slices={subjectSlices} />
        </div>
      </div>

      <Card className="p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-navy/50">Squad Total Hours</p>
        <p className="mt-1 font-heading text-2xl font-bold text-navy">
          {stats.totalHours}
          <span className="ml-1 text-sm font-semibold text-navy/50">hrs, this month</span>
        </p>
      </Card>
    </div>
  );
}
