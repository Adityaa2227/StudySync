import { PEOPLE } from '../data/people';
import type { PersonId } from '../data/types';
import { Avatar } from './ui/Avatar';
import { Card } from './ui/Card';

interface DailyGoalProgressProps {
  count: number;
  total: number;
  perPerson: Record<PersonId, boolean>;
}

export function DailyGoalProgress({ count, total, perPerson }: DailyGoalProgressProps) {
  return (
    <Card className="flex flex-col p-5 sm:p-6">
      <h2 className="font-heading text-lg font-bold text-navy">Daily Goal Progress</h2>
      <p className="mt-1 text-sm text-navy/60">DSA done today</p>

      <div className="mt-5 flex items-center justify-center gap-4">
        {PEOPLE.map((person) => {
          const done = perPerson[person.id];
          return (
            <div key={person.id} className="flex flex-col items-center gap-1.5">
              <div className={`rounded-full p-0.5 ${done ? 'ring-2 ring-offset-2' : 'opacity-40 grayscale'}`} style={done ? { boxShadow: `0 0 0 2px ${person.color}` } : undefined}>
                <Avatar person={person} size={44} />
              </div>
              <span className="text-xs font-medium text-navy/60">{person.name}</span>
              <span className="text-sm">{done ? '🔥' : '🤡'}</span>
            </div>
          );
        })}
      </div>

      <p className="mt-5 text-center font-heading text-2xl font-bold text-navy">
        {count} / {total} <span className="text-sm font-medium text-navy/50">members</span>
      </p>
    </Card>
  );
}
