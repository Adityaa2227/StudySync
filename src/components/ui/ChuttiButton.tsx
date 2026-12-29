import { useState } from 'react';
import type { LeaveStatus } from '../../data/types';

interface ChuttiButtonProps {
  leave: boolean;
  leaveStatus: LeaveStatus | null;
  disabled?: boolean;
  dateLabel: string;
  onSet: () => void;
  onCancel: () => void;
}

/** Hidden entirely until the backend sends per-member leave info. */
export function ChuttiButton({ leave, leaveStatus, disabled, dateLabel, onSet, onCancel }: ChuttiButtonProps) {
  const [confirming, setConfirming] = useState(false);

  if (!leaveStatus) return null;

  if (leave) {
    return (
      <div className="flex items-center gap-2 text-xs">
        <span className="rounded-full bg-navy/5 px-2.5 py-1 font-semibold text-navy/70">🏖️ Day off</span>
        <button onClick={onCancel} disabled={disabled} className="font-semibold text-priyanka underline disabled:opacity-50">
          Cancel
        </button>
      </div>
    );
  }

  if (confirming) {
    return (
      <div className="flex flex-wrap items-center gap-2 text-xs text-navy/70">
        <span>Use a day off for {dateLabel}?</span>
        <button
          onClick={() => {
            setConfirming(false);
            onSet();
          }}
          disabled={disabled}
          className="font-semibold text-navy underline disabled:opacity-50"
        >
          Yes
        </button>
        <button onClick={() => setConfirming(false)} className="font-semibold text-navy/50 underline">
          No
        </button>
      </div>
    );
  }

  const left = leaveStatus.limit - leaveStatus.used;
  const canUse = left > 0;

  return (
    <button
      onClick={() => setConfirming(true)}
      disabled={disabled || !canUse}
      className="min-h-[32px] shrink-0 rounded-full border border-navy/15 bg-white/70 px-2.5 py-1 text-xs font-semibold text-navy/70 transition hover:bg-white disabled:opacity-50"
    >
      {canUse ? `🏖️ Chutti (${left} of ${leaveStatus.limit} left)` : 'No days off left this month'}
    </button>
  );
}
