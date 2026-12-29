import { useState } from 'react';
import { ApiError } from '../data/apiClient';
import { setMyDayEntry } from '../data/api';
import { PEOPLE } from '../data/people';
import type { DayEntry, DsaMark, LeaveStatus, PersonId } from '../data/types';
import { Avatar } from './ui/Avatar';
import { ChuttiButton } from './ui/ChuttiButton';
import { HourInput } from './ui/HourInput';

interface DayEditModalProps {
  day: DayEntry;
  currentUsername: PersonId;
  ownLeave: LeaveStatus | null;
  onClose: () => void;
  onChange: () => void;
}

type Patch = { dsa?: DsaMark; topics?: string[]; hours?: number | null; leave?: boolean };

/** Which field a patch touches, so an in-flight save only disables the control for that
 * field — e.g. an hours autosave on blur must never disable the 🔥/🤡 buttons, or a tap
 * on them right after typing hours is likely to land on a disabled button and be lost. */
function patchKind(patch: Patch): 'mark' | 'hours' | 'topics' | 'leave' {
  if (patch.dsa !== undefined) return 'mark';
  if (patch.hours !== undefined) return 'hours';
  if (patch.leave !== undefined) return 'leave';
  return 'topics';
}

export function DayEditModal({ day, currentUsername, ownLeave, onClose, onChange }: DayEditModalProps) {
  const myEntry = day.people[currentUsername];
  const isPast = !day.isToday && !day.isFuture;
  const [draft, setDraft] = useState('');
  const [busyKinds, setBusyKinds] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [pendingPatch, setPendingPatch] = useState<Patch | null>(null);
  const saving = busyKinds.size > 0;

  const dateLabel = new Date(`${day.date}T00:00:00`).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  // Pessimistic: the UI only shows a change once the server has confirmed it.
  async function save(patch: Patch): Promise<boolean> {
    const kind = patchKind(patch);
    setBusyKinds((s) => new Set(s).add(kind));
    setError(null);
    setPendingPatch(null);
    try {
      await setMyDayEntry(day.date, patch);
      onChange();
      return true;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.');
      setPendingPatch(patch);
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
    const ok = await save({ topics: [...myEntry.topics, text] });
    if (ok) setDraft('');
  }

  function removeTopic(index: number) {
    save({ topics: myEntry.topics.filter((_, i) => i !== index) });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 flex max-h-[85vh] w-full max-w-lg flex-col overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-lg font-bold text-navy">{dateLabel}</h3>
          <button onClick={onClose} aria-label="Close" className="rounded-full p-1.5 text-navy/50 hover:bg-navy/5">
            ✕
          </button>
        </div>

        {day.isFuture && (
          <p className="mt-2 text-xs text-navy/40">
            This day hasn't happened yet — you can plan topics, but the DSA mark unlocks once it arrives.
          </p>
        )}

        {error && (
          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-priyanka/10 px-3 py-2 text-sm text-priyanka">
            <span>{error}</span>
            {pendingPatch && (
              <button onClick={() => save(pendingPatch)} disabled={saving} className="shrink-0 font-semibold underline disabled:opacity-50">
                Retry
              </button>
            )}
          </div>
        )}

        <div className="mt-5 flex flex-col gap-4">
          {PEOPLE.map((person) => {
            const isMe = person.id === currentUsername;
            const entry = day.people[person.id];
            const marker = entry.leave ? '🏖️' : entry.dsa === 'fire' ? '🔥' : entry.dsa === 'clown' ? '🤡' : null;

            return (
              <div key={person.id} className="rounded-2xl border border-navy/10 p-4">
                <div className="flex items-center gap-2.5">
                  <Avatar person={person} size={30} />
                  <span className="font-semibold text-navy">
                    {person.name}
                    {isMe && <span className="ml-1.5 text-xs font-normal text-navy/40">(you)</span>}
                  </span>

                  {isMe && !day.isFuture && !entry.leave ? (
                    <div className="ml-auto flex gap-1.5">
                      <button
                        onClick={() => save({ dsa: 'fire', leave: false })}
                        disabled={busyKinds.has('mark')}
                        aria-label="Mark DSA goal done"
                        aria-pressed={entry.dsa === 'fire'}
                        className="rounded-full px-2.5 py-1 text-lg transition disabled:opacity-50"
                        style={{
                          backgroundColor: entry.dsa === 'fire' ? `${person.color}22` : 'transparent',
                          opacity: entry.dsa === 'fire' ? 1 : 0.35,
                        }}
                      >
                        🔥
                      </button>
                      <button
                        onClick={() => save({ dsa: 'clown', leave: false })}
                        disabled={busyKinds.has('mark')}
                        aria-label="Mark DSA goal missed"
                        aria-pressed={entry.dsa === 'clown'}
                        className="rounded-full px-2.5 py-1 text-lg transition disabled:opacity-50"
                        style={{
                          backgroundColor: entry.dsa === 'clown' ? `${person.color}22` : 'transparent',
                          opacity: entry.dsa === 'clown' ? 1 : 0.35,
                        }}
                      >
                        🤡
                      </button>
                    </div>
                  ) : (
                    marker && <span className="ml-auto text-lg">{marker}</span>
                  )}
                </div>

                {isMe && !isPast && (
                  <div className="mt-2.5">
                    <ChuttiButton
                      leave={entry.leave}
                      leaveStatus={ownLeave}
                      disabled={busyKinds.has('leave') || busyKinds.has('mark')}
                      dateLabel={day.isToday ? 'today' : dateLabel}
                      onSet={() => save({ leave: true })}
                      onCancel={() => save({ leave: false })}
                    />
                  </div>
                )}

                {entry.topics.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {entry.topics.map((topic, i) => (
                      <span
                        key={`${topic}-${i}`}
                        className="flex items-center gap-1 rounded-full bg-navy/5 px-2.5 py-1 text-xs text-navy/70"
                      >
                        {topic}
                        {isMe && (
                          <button
                            onClick={() => removeTopic(i)}
                            disabled={busyKinds.has('topics')}
                            aria-label={`Remove ${topic}`}
                            className="text-navy/40 hover:text-navy disabled:opacity-50"
                          >
                            ✕
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                )}

                {isMe && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <input
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') addTopic();
                      }}
                      disabled={busyKinds.has('topics')}
                      placeholder="Add a topic (SQL, system design...)"
                      style={{ fontSize: 16 }}
                      className="min-w-0 flex-1 rounded-xl border border-navy/15 bg-white px-3 py-1.5 text-sm text-navy outline-none focus:border-navy/40 disabled:opacity-50"
                    />
                    <button
                      onClick={addTopic}
                      disabled={busyKinds.has('topics')}
                      className="min-h-[36px] shrink-0 rounded-xl bg-navy px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      Add
                    </button>
                    {!day.isFuture && (
                      <HourInput value={entry.hours} disabled={busyKinds.has('hours')} onCommit={(hours) => save({ hours })} />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
