import { PEOPLE } from './people';
import type { DayEntry, DayPersonEntry, PersonId } from './types';

const TOPIC_POOL = ['SQL', 'System Design', 'AI/ML', 'OS', 'Networking', 'Aptitude', 'Mock Interview', 'Behavioral'];

function hashSeed(str: string): number {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

function seededRandom(seedStr: string): number {
  let a = hashSeed(seedStr);
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function generatePersonEntry(iso: string, personId: PersonId, isFuture: boolean): DayPersonEntry {
  if (isFuture) return { dsa: null, topics: [] };

  const dsaRoll = seededRandom(`${iso}:${personId}:dsa`);
  const dsa: DayPersonEntry['dsa'] = dsaRoll < 0.72 ? 'fire' : 'clown';

  const countRoll = seededRandom(`${iso}:${personId}:topiccount`);
  const topicCount = countRoll < 0.35 ? 0 : countRoll < 0.75 ? 1 : 2;

  const topics: string[] = [];
  for (let i = 0; i < topicCount; i++) {
    const roll = seededRandom(`${iso}:${personId}:topic:${i}`);
    const topic = TOPIC_POOL[Math.floor(roll * TOPIC_POOL.length)];
    if (!topics.includes(topic)) topics.push(topic);
  }

  return { dsa, topics };
}

export function getPersonEntryForDate(date: Date, personId: PersonId): DayPersonEntry {
  const today = startOfDay(new Date());
  const day = startOfDay(date);
  const iso = toISODate(day);
  return generatePersonEntry(iso, personId, day.getTime() > today.getTime());
}

export function generateMonthDays(year: number, month: number): DayEntry[] {
  const today = startOfDay(new Date());
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days: DayEntry[] = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const iso = toISODate(date);
    const isFuture = date.getTime() > today.getTime();
    const isToday = iso === toISODate(today);

    const people = {} as DayEntry['people'];
    for (const p of PEOPLE) {
      people[p.id] = generatePersonEntry(iso, p.id, isFuture);
    }

    days.push({ date: iso, weekday: date.getDay(), isToday, isFuture, people });
  }

  return days;
}
