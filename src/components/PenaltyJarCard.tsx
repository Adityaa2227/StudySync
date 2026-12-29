import type { PenaltyInfo } from '../data/types';
import { Avatar } from './ui/Avatar';
import { Card } from './ui/Card';

interface PenaltyJarCardProps {
  penalty: PenaltyInfo | null;
}

export function PenaltyJarCard({ penalty }: PenaltyJarCardProps) {
  if (!penalty) return null;

  const allZero = penalty.members.every((m) => m.amount === 0);

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="font-heading text-lg font-bold text-navy">Penalty Jar</h2>

      {allZero ? (
        <p className="mt-3 text-sm text-navy/60">Nobody owes anything this month — keep it that way! 🎉</p>
      ) : (
        <div className="mt-3 flex flex-col gap-2.5">
          {penalty.members.map((m) => {
            const owesMost = penalty.owesMost.includes(m.person.id);
            return (
              <div
                key={m.person.id}
                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 ${
                  owesMost ? 'border-priyanka/30 bg-priyanka/5' : 'border-navy/5 bg-white/40'
                }`}
              >
                <Avatar person={m.person} size={30} />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-navy">{m.person.name}</p>
                  <p className="text-xs text-navy/50">
                    {m.clowns} 🤡 · {m.missed} missed
                  </p>
                </div>
                <p className="font-heading text-lg font-bold text-navy">₹{m.amount}</p>
              </div>
            );
          })}
        </div>
      )}

      <p className="mt-3 text-xs text-navy/40">
        ₹{penalty.perClown} per 🤡 · ₹{penalty.perMissed} per missed day
        {!allZero && penalty.owesMost.length > 0 && (
          <> — {penalty.owesMost.map((id) => penalty.members.find((m) => m.person.id === id)?.person.name).join(' & ')} buys the treat</>
        )}
      </p>
    </Card>
  );
}
