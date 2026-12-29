import type { GroupMonthStats, LeaderboardRow, PenaltyInfo } from '../data/types';
import { Leaderboard } from './Leaderboard';
import { PenaltyJarCard } from './PenaltyJarCard';
import { MonthSwitcher } from './ui/MonthSwitcher';
import { YourStreaks } from './YourStreaks';

interface LeaderboardPageProps {
  rows: LeaderboardRow[];
  stats: GroupMonthStats;
  penalty: PenaltyInfo | null;
  monthLabel: string;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

export function LeaderboardPage({ rows, stats, penalty, monthLabel, onPrevMonth, onNextMonth }: LeaderboardPageProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-end">
        <MonthSwitcher monthLabel={monthLabel} onPrevMonth={onPrevMonth} onNextMonth={onNextMonth} />
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Leaderboard rows={rows} />
        <YourStreaks stats={stats} />
      </div>
      <PenaltyJarCard penalty={penalty} />
    </div>
  );
}
