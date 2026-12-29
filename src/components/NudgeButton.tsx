import { useState } from 'react';
import { ApiError } from '../data/apiClient';
import { nudge } from '../data/api';
import type { Person } from '../data/types';

interface NudgeButtonProps {
  person: Person;
}

export function NudgeButton({ person }: NudgeButtonProps) {
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);

  if (hidden) return null;

  async function handleClick() {
    setSending(true);
    setMessage(null);
    try {
      const res = await nudge(person.id);
      setMessage(res.sent ? `Nudged ${person.name}` : `${person.name} hasn't turned on notifications yet.`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setHidden(true);
        return;
      }
      if (err instanceof ApiError && err.status === 429) {
        setMessage(err.message || `Nudged ${person.name} recently — try again later.`);
      } else if (err instanceof ApiError && err.status === 409) {
        setMessage(err.message || `${person.name} is on a day off.`);
      } else {
        setMessage('Could not send the nudge.');
      }
    } finally {
      setSending(false);
      setTimeout(() => setMessage(null), 3500);
    }
  }

  return (
    <span className="relative inline-flex items-center">
      <button
        onClick={handleClick}
        disabled={sending}
        className="min-h-[32px] shrink-0 rounded-full border border-navy/15 bg-white/70 px-2.5 py-1 text-xs font-semibold text-navy/70 transition hover:bg-white disabled:opacity-50"
      >
        👋 Nudge
      </button>
      {message && (
        <span className="absolute left-1/2 top-full z-20 mt-1 w-max max-w-[160px] -translate-x-1/2 rounded-lg bg-navy px-2 py-1 text-center text-[11px] text-white shadow-lg">
          {message}
        </span>
      )}
    </span>
  );
}
