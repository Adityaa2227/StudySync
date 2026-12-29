import { useState } from 'react';
import { ApiError } from '../data/apiClient';
import { sendNotify, type NotifyResult } from '../data/api';
import { PEOPLE, PEOPLE_BY_ID } from '../data/people';
import type { PersonId } from '../data/types';

const MAX_CONTEXT = 200;
const RECIPIENTS = PEOPLE.filter((p) => p.id !== 'aditya');

/** Shown on Home only when aditya is logged in. Hides itself for good once the backend
 * confirms (via a 404) that /notify isn't live yet — same pattern as NudgeButton. */
export function SendNotifyCard() {
  const [selected, setSelected] = useState<Set<PersonId>>(new Set(RECIPIENTS.map((p) => p.id)));
  const [context, setContext] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<NotifyResult | null>(null);
  const [hidden, setHidden] = useState(false);

  if (hidden) return null;

  function toggle(id: PersonId) {
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleSend() {
    if (!selected.size || sending) return;
    setSending(true);
    setError(null);
    setResult(null);
    try {
      const res = await sendNotify([...selected], context.trim() || null);
      setResult(res);
      setContext('');
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setHidden(true);
        return;
      }
      setError(err instanceof ApiError ? err.message : 'Could not send it. Try again.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="rounded-2xl border border-white/60 bg-white/60 p-4 shadow-[0_8px_30px_rgba(99,70,160,0.12)] backdrop-blur-xl">
      <h3 className="font-heading text-sm font-bold text-navy">📣 Send notification</h3>

      <div className="mt-2.5 flex gap-2">
        {RECIPIENTS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => toggle(p.id)}
            aria-pressed={selected.has(p.id)}
            className="rounded-full border px-3 py-1.5 text-sm font-semibold transition"
            style={{
              borderColor: selected.has(p.id) ? p.color : 'rgba(28,26,58,0.15)',
              backgroundColor: selected.has(p.id) ? `${p.color}1a` : 'transparent',
              color: selected.has(p.id) ? p.color : 'rgba(28,26,58,0.5)',
            }}
          >
            {p.name}
          </button>
        ))}
      </div>

      <label className="mt-3 block text-xs font-medium text-navy/50" htmlFor="notify-context">
        Context for the AI (optional)
      </label>
      <textarea
        id="notify-context"
        value={context}
        onChange={(e) => setContext(e.target.value.slice(0, MAX_CONTEXT))}
        placeholder="e.g. padhle bsdk ke dsa"
        rows={2}
        disabled={sending}
        style={{ fontSize: 16 }}
        className="mt-1 w-full resize-none rounded-xl border border-navy/15 bg-white px-3 py-2 text-sm text-navy outline-none focus:border-navy/40 disabled:opacity-50"
      />
      <div className="mt-1 flex items-center justify-between text-xs text-navy/40">
        <span>Leave empty for a random one.</span>
        <span>
          {context.length}/{MAX_CONTEXT}
        </span>
      </div>

      {error && <p className="mt-2 text-xs text-priyanka">{error}</p>}

      {result && (
        <div className="mt-2.5 flex flex-col gap-1.5">
          {Object.entries(result).map(([id, r]) => {
            if (!r) return null;
            const person = PEOPLE_BY_ID[id as PersonId];
            return (
              <div key={id} className="rounded-xl bg-navy/5 px-2.5 py-1.5 text-xs">
                <span className="font-semibold text-navy">{person.name}</span>{' '}
                <span className="text-navy/60">{r.sent ? '✅ sent' : "⚠️ hasn't turned on notifications"}</span>
                <div className="mt-0.5 text-navy/50">
                  “{r.title}” — {r.body}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={handleSend}
        disabled={sending || !selected.size}
        className="mt-3 min-h-[40px] w-full rounded-xl bg-navy px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        {sending ? 'Sending…' : 'Send notification'}
      </button>
    </div>
  );
}
