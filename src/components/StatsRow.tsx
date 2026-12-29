import { Card } from './ui/Card';
import type { GroupMonthStats } from '../data/types';

interface StatsRowProps {
  stats: GroupMonthStats;
  todayGoal: { count: number; total: number };
}

function ProgressRing({ pct }: { pct: number }) {
  const size = 72;
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="rgba(28,26,58,0.1)"
        strokeWidth={stroke}
        fill="none"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="url(#ring-gradient)"
        strokeWidth={stroke}
        strokeLinecap="round"
        fill="none"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
      />
      <defs>
        <linearGradient id="ring-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function StatsRow({ stats, todayGoal }: StatsRowProps) {
  const goalPct = Math.round((todayGoal.count / todayGoal.total) * 100);

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <Card className="flex items-center gap-4 p-5">
        <div className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center">
          <ProgressRing pct={stats.groupProgress} />
          <span className="absolute font-heading text-base font-bold text-navy">
            {stats.groupProgress}%
          </span>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-navy/50">
            Group Progress
          </p>
          <p className="mt-1 text-sm text-navy/60">Avg. consistency</p>
        </div>
      </Card>

      <Card className="flex flex-col justify-center gap-1.5 p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-navy/50">
          Current Streak
        </p>
        <p className="font-heading text-3xl font-bold text-navy">
          {stats.squadStreak} <span className="text-xl">🔥</span>
        </p>
        <p className="text-sm text-navy/60">days all together</p>
      </Card>

      <Card className="flex flex-col justify-center gap-1.5 p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-navy/50">
          Total Study Hours
        </p>
        <p className="font-heading text-3xl font-bold text-navy">
          {stats.totalHours}
          <span className="ml-1 text-base font-semibold text-navy/50">hrs</span>
        </p>
        <p className="text-sm text-navy/60">this month, squad total</p>
      </Card>

      <Card className="flex flex-col justify-center gap-2 p-5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wide text-navy/50">
            Daily Goal
          </p>
          <span className="font-heading text-sm font-bold text-navy">
            {todayGoal.count}/{todayGoal.total}
          </span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-navy/10">
          <div
            className="h-2.5 rounded-full bg-gradient-to-r from-aditya via-anushka to-priyanka transition-all"
            style={{ width: `${goalPct}%` }}
          />
        </div>
        <p className="text-sm text-navy/60">members on track today</p>
      </Card>
    </div>
  );
}
