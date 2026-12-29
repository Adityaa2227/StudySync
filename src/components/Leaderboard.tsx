import type { LeaderboardRow } from '../data/types';
import { Avatar } from './ui/Avatar';
import { Card } from './ui/Card';

const RANK_MEDAL = ['🥇', '🥈', '🥉'];

interface LeaderboardProps {
  rows: LeaderboardRow[];
}

export function Leaderboard({ rows }: LeaderboardProps) {
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="font-heading text-lg font-bold text-navy">Monthly Leaderboard</h2>

      <div className="mt-4 flex flex-col gap-3">
        {rows.map((row) => (
          <div key={row.person.id} className="flex items-center gap-3">
            <span className="w-5 text-center text-base">{RANK_MEDAL[row.rank - 1] ?? row.rank}</span>
            <Avatar person={row.person} size={32} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-semibold text-navy">{row.person.name}</span>
                <span className="shrink-0 text-xs font-medium text-navy/50">
                  {row.consistency}% · {row.fireDays}🔥 · {row.totalHours}h
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-navy/10">
                <div
                  className="h-1.5 rounded-full transition-all"
                  style={{ width: `${row.barPct}%`, backgroundColor: row.person.color }}
                />
              </div>
            </div>
            <span className="text-base">{row.emoji}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
