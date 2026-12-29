import { useState } from 'react';
import { setDayEntry } from '../data/api';
import { PEOPLE } from '../data/people';
import type { DayEntry, DayPersonEntry, DsaMark, PersonId } from '../data/types';
import { Avatar } from './ui/Avatar';

interface DayEditModalProps {
  day: DayEntry;
  onClose: () => void;
  onChange: () => void;
}

export function DayEditModal({ day, onClose, onChange }: DayEditModalProps) {
  const [entries, setEntries] = useState<Record<PersonId, DayPersonEntry>>(() => ({
    aditya: { ...day.people.aditya, topics: [...day.people.aditya.topics] },
    priyanka: { ...day.people.priyanka, topics: [...day.people.priyanka.topics] },
    anushka: { ...day.people.anushka, topics: [...day.people.anushka.topics] },
  }));
  const [drafts, setDrafts] = useState<Record<PersonId, string>>({ aditya: '', priyanka: '', anushka: '' });

  const dateLabel = new Date(`${day.date}T00:00:00`).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  function setMark(personId: PersonId, dsa: DsaMark) {
    setDayEntry(day.date, personId, { dsa });
    setEntries((prev) => ({ ...prev, [personId]: { ...prev[personId], dsa } }));
    onChange();
  }

  function addTopic(personId: PersonId) {
    const text = drafts[personId].trim();
    if (!text) return;
    const topics = [...entries[personId].topics, text];
    setDayEntry(day.date, personId, { topics });
    setEntries((prev) => ({ ...prev, [personId]: { ...prev[personId], topics } }));
    setDrafts((prev) => ({ ...prev, [personId]: '' }));
    onChange();
  }

  function removeTopic(personId: PersonId, index: number) {
    const topics = entries[personId].topics.filter((_, i) => i !== index);
    setDayEntry(day.date, personId, { topics });
    setEntries((prev) => ({ ...prev, [personId]: { ...prev[personId], topics } }));
    onChange();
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

        <div className="mt-5 flex flex-col gap-4">
          {PEOPLE.map((person) => {
            const entry = entries[person.id];
            return (
              <div key={person.id} className="rounded-2xl border border-navy/10 p-4">
                <div className="flex items-center gap-2.5">
                  <Avatar person={person} size={30} />
                  <span className="font-semibold text-navy">{person.name}</span>
                  <div className="ml-auto flex gap-1.5">
                    <button
                      onClick={() => setMark(person.id, 'fire')}
                      aria-label={`${person.name}: mark DSA goal done`}
                      aria-pressed={entry.dsa === 'fire'}
                      className="rounded-full px-2.5 py-1 text-lg transition"
                      style={{
                        backgroundColor: entry.dsa === 'fire' ? `${person.color}22` : 'transparent',
                        opacity: entry.dsa === 'fire' ? 1 : 0.35,
                      }}
                    >
                      🔥
                    </button>
                    <button
                      onClick={() => setMark(person.id, 'clown')}
                      aria-label={`${person.name}: mark DSA goal missed`}
                      aria-pressed={entry.dsa === 'clown'}
                      className="rounded-full px-2.5 py-1 text-lg transition"
                      style={{
                        backgroundColor: entry.dsa === 'clown' ? `${person.color}22` : 'transparent',
                        opacity: entry.dsa === 'clown' ? 1 : 0.35,
                      }}
                    >
                      🤡
                    </button>
                  </div>
                </div>

                {entry.topics.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {entry.topics.map((topic, i) => (
                      <span
                        key={`${topic}-${i}`}
                        className="flex items-center gap-1 rounded-full bg-navy/5 px-2.5 py-1 text-xs text-navy/70"
                      >
                        {topic}
                        <button
                          onClick={() => removeTopic(person.id, i)}
                          aria-label={`Remove ${topic}`}
                          className="text-navy/40 hover:text-navy"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-2.5 flex gap-2">
                  <input
                    value={drafts[person.id]}
                    onChange={(e) => setDrafts((prev) => ({ ...prev, [person.id]: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') addTopic(person.id);
                    }}
                    placeholder="Add a topic (SQL, system design...)"
                    className="min-w-0 flex-1 rounded-xl border border-navy/15 bg-white px-3 py-1.5 text-sm text-navy outline-none focus:border-navy/40"
                  />
                  <button
                    onClick={() => addTopic(person.id)}
                    className="shrink-0 rounded-xl bg-navy px-3 py-1.5 text-sm font-semibold text-white"
                  >
                    Add
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
