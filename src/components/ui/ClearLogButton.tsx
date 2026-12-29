import { useState } from 'react';

interface ClearLogButtonProps {
  disabled?: boolean;
  /** Shows the "counts as missed (₹20)" warning — only true for a day that has ended. */
  isPast: boolean;
  onConfirm: () => void;
}

/** Lets the logged-in person clear their own mistaken log entry for today or a past day.
 * Confirms once, inline (no browser dialog), same pattern as ChuttiButton. */
export function ClearLogButton({ disabled, isPast, onConfirm }: ClearLogButtonProps) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="rounded-xl border border-priyanka/20 bg-priyanka/5 p-2.5 text-xs">
        <p className="font-medium text-navy/70">
          {isPast ? "Clear this day's log? It will count as missed (₹20)." : "Clear today's log?"}
        </p>
        <div className="mt-1.5 flex gap-2">
          <button
            onClick={() => {
              setConfirming(false);
              onConfirm();
            }}
            disabled={disabled}
            className="rounded-full bg-priyanka px-3 py-1 text-xs font-semibold text-white disabled:opacity-50"
          >
            Yes, clear it
          </button>
          <button
            onClick={() => setConfirming(false)}
            disabled={disabled}
            className="rounded-full border border-navy/15 px-3 py-1 text-xs font-semibold text-navy/70 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      disabled={disabled}
      className="text-xs font-semibold text-navy/40 hover:text-navy/60 disabled:opacity-50"
    >
      Clear log
    </button>
  );
}
