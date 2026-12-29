import { useState } from 'react';
import { ApiError } from '../data/apiClient';
import { setMyDayEntry } from '../data/api';
import { isInLateNightWindow } from '../data/dateUtils';
import { PEOPLE, PEOPLE_BY_ID } from '../data/people';
import type { DayEntry, DsaMark, LeaveStatus, PersonId } from '../data/types';
import { NudgeButton } from './NudgeButton';
import { Avatar } from './ui/Avatar';
import { Card } from './ui/Card';
import { ChuttiButton } from './ui/ChuttiButton';
import { ClearLogButton } from './ui/ClearLogButton';
import { HourInput } from './ui/HourInput';
import { NoteInput } from './ui/NoteInput';

interface TodayCardProps {
  day: DayEntry;
  currentUsername: PersonId;
  ownStreak: number;
  ownHours: number;
  ownLeave: LeaveStatus | null;
  onChange: () => void;
}

type Patch = { dsa?: DsaMark; topics?: string[]; hours?: number | null; note?: string | null; leave?: boolean };
type Kind = 'mark' | 'hours' | 'topics' | 'note' | 'leave' | 'clear';

/** Which field a patch touches, so an in-flight save only disables the control for that
 * field — e.g. an hours autosave on blur must never disable the 🔥/🤡 buttons, or a tap
 * on them right after typing hours is likely to land on a disabled button and be lost.
 * Clear log is the one exception: it touches every field at once, so it's always passed
 * explicitly rather than inferred, and disables every control in the row while it saves. */
function patchKind(patch: Patch): Exclude<Kind, 'clear'> {
  if (patch.dsa !== undefined) return 'mark';
  if (patch.hours !== undefined) return 'hours';
  if (patch.note !== undefined) return 'note';
  if (patch.leave !== undefined) return 'leave';
  return 'topics';
}

export function TodayCard({ day, currentUsername, ownStreak, ownHours, ownLeave, onChange }: TodayCardProps) {
  const me = day.people[currentUsername];
  const [editing, setEditing] = useState(me.dsa === null);
  const [draft, setDraft] = useState('');
  const [busyKinds, setBusyKinds] = useState<Set<Kind>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [pendingPatch, setPendingPatch] = useState<{ patch: Patch; kind: Kind } | null>(null);
  const [clearSignal, setClearSignal] = useState(0);
  const saving = busyKinds.size > 0;
  const hasLogToday = me.dsa !== null || me.topics.length > 0 || me.hours !== null || me.note !== null;

  const dateLabel = new Date(`${day.date}T00:00:00`).toLocaleDateString(undefined, { month: 'long', day: 'numeric' });
  const lateNight = isInLateNightWindow();

  // Pessimistic by design: the UI only reflects a change once the server confirms it,
  // so a mark is never shown as saved before it really is.
  async function save(patch: Patch, kindOverride?: Kind): Promise<boolean> {
    const kind = kindOverride ?? patchKind(patch);
    setBusyKinds((s) => new Set(s).add(kind));
    setError(null);
    setPendingPatch(null);
    try {
      await setMyDayEntry(day.date, patch);
      onChange();
      if (patch.dsa !== undefined) setEditing(false);
      return true;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.');
      setPendingPatch({ patch, kind });
      return false;
    } finally {
      setBusyKinds((s) => {
        const next = new Set(s);
        next.delete(kind);
        return next;
      });
    }
  }

  async function addTopic() {
    const text = draft.trim();
    if (!text) return;
    const ok = await save({ topics: [...me.topics, text] });
    if (ok) setDraft('');
  }

  function removeTopic(index: number) {
    save({ topics: me.topics.filter((_, i) => i !== index) });
  }

  async function clearLog() {
    // Never send `leave` here — the backend rejects it once the day has ended. `note` is
    // only sent when there's one to clear, so Clear log still works against a backend that
    // doesn't know the note field yet (one can only exist there once that backend does).
    const patch: Patch = { dsa: null, topics: [], hours: null };
    if (me.note !== null) patch.note = null;
    const ok = await save(patch, 'clear');
    if (ok) setClearSignal((n) => n + 1);
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading text-lg font-bold text-navy">Today</h2>
        <div className="flex items-center gap-2 text-sm text-navy/60">
          <span>🔥 {ownStreak}d streak</span>
          <span>·</span>
          <span>{ownHours}h this month</span>
        </div>
      </div>

      {lateNight && <p className="mt-1.5 text-xs text-navy/40">Logging for {dateLabel}. Your day ends at 5 AM.</p>}

      {error && (
        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-priyanka/10 px-3 py-2 text-sm text-priyanka">
          <span>{error}</span>
          {pendingPatch && (
            <button
              onClick={() => save(pendingPatch.patch, pendingPatch.kind)}
              disabled={saving}
              className="shrink-0 font-semibold underline disabled:opacity-50"
            >
              Retry
            </button>
          )}
        </div>
      )}

      <div className="mt-4 rounded-2xl border border-navy/10 p-4">
        <div className="flex items-center gap-2.5">
          <Avatar person={PEOPLE_BY_ID[currentUsername]} size={32} />
          <span className="font-semibold text-navy">You</span>

          {me.leave ? (
            <span className="ml-auto text-xl">🏖️</span>
          ) : !editing && me.dsa !== null ? (
            <>
              <span className="ml-auto text-xl">{me.dsa === 'fire' ? '🔥' : '🤡'}</span>
              <button
                onClick={() => setEditing(true)}
                className="min-h-[36px] rounded-full border border-navy/15 px-3 text-xs font-semibold text-navy/70 hover:bg-navy/5"
              >
                Edit
              </button>
            </>
          ) : (
            <div className="ml-auto flex gap-2">
              <button
                onClick={() => save({ dsa: 'fire' })}
                disabled={busyKinds.has('mark') || busyKinds.has('clear')}
                aria-label="Mark DSA goal done"
                aria-pressed={me.dsa === 'fire'}
                className="flex h-11 w-11 items-center justify-center rounded-full text-2xl transition disabled:opacity-50"
                style={{ backgroundColor: me.dsa === 'fire' ? `${PEOPLE_BY_ID[currentUsername].color}22` : 'rgba(28,26,58,0.05)' }}
              >
                🔥
              </button>
              <button
                onClick={() => save({ dsa: 'clown' })}
                disabled={busyKinds.has('mark') || busyKinds.has('clear')}
                aria-label="Mark DSA goal missed"
                aria-pressed={me.dsa === 'clown'}
                className="flex h-11 w-11 items-center justify-center rounded-full text-2xl transition disabled:opacity-50"
                style={{ backgroundColor: me.dsa === 'clown' ? `${PEOPLE_BY_ID[currentUsername].color}22` : 'rgba(28,26,58,0.05)' }}
              >
                🤡
              </button>
            </div>
          )}
        </div>

        <div className="mt-2.5">
          <ChuttiButton
            leave={me.leave}
            leaveStatus={ownLeave}
            disabled={busyKinds.has('leave') || busyKinds.has('mark') || busyKinds.has('clear')}
            dateLabel="today"
            onSet={() => save({ leave: true })}
            onCancel={() => save({ leave: false })}
          />
        </div>

        {hasLogToday && (
          <div className="mt-2">
            <ClearLogButton disabled={saving} isPast={false} onConfirm={clearLog} />
          </div>
        )}

        {me.topics.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {me.topics.map((topic, i) => (
              <span key={`${topic}-${i}`} className="flex items-center gap-1 rounded-full bg-navy/5 px-2.5 py-1 text-xs text-navy/70">
                {topic}
                <button onClick={() => removeTopic(i)} disabled={busyKinds.has('topics') || busyKinds.has('clear')} className="text-navy/40 hover:text-navy disabled:opacity-50">
                  ✕
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') addTopic();
            }}
            disabled={busyKinds.has('topics') || busyKinds.has('clear')}
            placeholder="Add a topic (SQL, system design...)"
            style={{ fontSize: 16 }}
            className="min-w-0 flex-1 rounded-xl border border-navy/15 bg-white px-3 py-2 text-sm text-navy outline-none focus:border-navy/40 disabled:opacity-50"
          />
          <button
            onClick={addTopic}
            disabled={busyKinds.has('topics') || busyKinds.has('clear')}
            className="min-h-[40px] shrink-0 rounded-xl bg-navy px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            Add
          </button>
          <HourInput value={me.hours} disabled={busyKinds.has('hours') || busyKinds.has('clear')} clearSignal={clearSignal} onCommit={(hours) => save({ hours })} />
        </div>

        <NoteInput
          value={me.note}
          disabled={busyKinds.has('note') || busyKinds.has('clear')}
          clearSignal={clearSignal}
          onCommit={(note) => save({ note })}
        />
      </div>

      <div className="mt-3 flex flex-col gap-2">
        {PEOPLE.filter((p) => p.id !== currentUsername).map((person) => {
          const entry = day.people[person.id];
          const marker = entry.leave ? '🏖️' : entry.dsa === 'fire' ? '🔥' : entry.dsa === 'clown' ? '🤡' : '⚪';
          return (
            <div key={person.id} className="flex items-center gap-2.5 rounded-xl border border-navy/5 bg-white/40 px-3 py-2">
              <Avatar person={person} size={26} />
              <span className="shrink-0 text-sm font-medium text-navy">{person.name}</span>
              <span className="shrink-0 text-lg">{marker}</span>
              {entry.topics.length > 0 && <span className="truncate text-xs text-navy/50">{entry.topics.join(', ')}</span>}
              {!entry.leave && entry.dsa === null && (
                <div className="ml-auto shrink-0">
                  <NudgeButton person={person} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
