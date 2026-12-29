import { useState } from 'react';
import { ApiError } from '../data/apiClient';
import { setMyDayEntry } from '../data/api';
import { PEOPLE } from '../data/people';
import type { DayEntry, DsaMark, PersonId } from '../data/types';
import { Avatar } from './ui/Avatar';

interface DayEditModalProps {
  day: DayEntry;
  currentUsername: PersonId;
  onClose: () => void;
  onChange: () => void;
}

export function DayEditModal({ day, currentUsername, onClose, onChange }: DayEditModalProps) {
  const myEntry = day.people[currentUsername];
  const [dsa, setDsa] = useState<DsaMark>(myEntry.dsa);
  const [topics, setTopics] = useState<string[]>([...myEntry.topics]);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dateLabel = new Date(`${day.date}T00:00:00`).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  async function save(patch: { dsa?: DsaMark; topics?: string[] }) {
    setSaving(true);
    setError(null);
    try {
      await setMyDayEntry(day.date, patch);
      onChange();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  function setMark(next: DsaMark) {
    const prev = dsa;
    setDsa(next);
    save({ dsa: next }).catch(() => setDsa(prev));
  }

  function addTopic() {
    const text = draft.trim();
    if (!text) return;
    const next = [...topics, text];
    setTopics(next);
    setDraft('');
    save({ topics: next }).catch(() => setTopics(topics));
  }

  function removeTopic(index: number) {
    const next = topics.filter((_, i) => i !== index);
    setTopics(next);
    save({ topics: next }).catch(() => setTopics(topics));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-lg font-bold text-navy">{dateLabel}</h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-navy/50 hover:bg-navy/5"
          >
            ✕
          </button>
        </div>

        {day.isFuture && (
          <p className="mt-2 text-xs text-navy/40">
            This day hasn't happened yet — you can plan topics, but the DSA mark unlocks once it arrives.
          </p>
        )}

        {error && <p className="mt-3 text-sm font-medium text-priyanka">{error}</p>}

        <div className="mt-5 flex flex-col gap-4">
          {PEOPLE.map((person) => {
            const isMe = person.id === currentUsername;
            const entry = isMe ? { dsa, topics } : day.people[person.id];
            const marker = entry.dsa === 'fire' ? '🔥' : entry.dsa === 'clown' ? '🤡' : null;

            return (
              <div key={person.id} className="rounded-2xl border border-navy/10 p-4">
                <div className="flex items-center gap-2.5">
                  <Avatar person={person} size={30} />
                  <span className="font-semibold text-navy">
                    {person.name}
                    {isMe && <span className="ml-1.5 text-xs font-normal text-navy/40">(you)</span>}
                  </span>

                  {isMe && !day.isFuture ? (
                    <div className="ml-auto flex gap-1.5">
                      <button
                        onClick={() => setMark('fire')}
                        disabled={saving}
                        aria-label="Mark DSA goal done"
                        aria-pressed={dsa === 'fire'}
                        className="rounded-full px-2.5 py-1 text-lg transition disabled:opacity-50"
                        style={{
                          backgroundColor: dsa === 'fire' ? `${person.color}22` : 'transparent',
                          opacity: dsa === 'fire' ? 1 : 0.35,
                        }}
                      >
                        🔥
                      </button>
                      <button
                        onClick={() => setMark('clown')}
                        disabled={saving}
                        aria-label="Mark DSA goal missed"
                        aria-pressed={dsa === 'clown'}
                        className="rounded-full px-2.5 py-1 text-lg transition disabled:opacity-50"
                        style={{
                          backgroundColor: dsa === 'clown' ? `${person.color}22` : 'transparent',
                          opacity: dsa === 'clown' ? 1 : 0.35,
                        }}
                      >
                        🤡
                      </button>
                    </div>
                  ) : (
                    marker && <span className="ml-auto text-lg">{marker}</span>
                  )}
                </div>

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
                            disabled={saving}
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
                  <div className="mt-2.5 flex gap-2">
                    <input
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') addTopic();
                      }}
                      disabled={saving}
                      placeholder="Add a topic (SQL, system design...)"
                      className="min-w-0 flex-1 rounded-xl border border-navy/15 bg-white px-3 py-1.5 text-sm text-navy outline-none focus:border-navy/40 disabled:opacity-50"
                    />
                    <button
                      onClick={addTopic}
                      disabled={saving}
                      className="shrink-0 rounded-xl bg-navy px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      Add
                    </button>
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
