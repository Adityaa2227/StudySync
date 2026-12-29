import { PEOPLE } from '../data/people';
import type { GroupMonthStats } from '../data/types';
import { Avatar } from './ui/Avatar';
import { Card } from './ui/Card';

interface YourStreaksProps {
  stats: GroupMonthStats;
}

export function YourStreaks({ stats }: YourStreaksProps) {
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="font-heading text-lg font-bold text-navy">Your Streaks</h2>

      <div className="mt-4 flex flex-col gap-3">
        {PEOPLE.map((person) => {
          const streak = stats.perPerson[person.id].currentStreak;
          return (
            <div key={person.id} className="flex items-center gap-3">
              <Avatar person={person} size={32} />
              <span className="flex-1 text-sm font-semibold text-navy">{person.name}</span>
              <span className="flex items-center gap-1 font-heading text-sm font-bold text-navy">
                {streak > 0 ? `${streak} day${streak === 1 ? '' : 's'}` : 'No streak'}
                {streak > 0 && <span>🔥</span>}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
