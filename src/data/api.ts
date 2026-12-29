/**
 * Sample-data "API". Every function here is the seam a real backend will
 * replace later (e.g. swap the body for a fetch call) — components should
 * only ever import from this file, never from generator.ts directly.
 *
 * Until a backend exists, edits made through setDayEntry are kept in the
 * browser (localStorage) layered on top of the generated sample data, using
 * the same shape the backend will eventually store: one entry per member
 * per date, with `dsa` ("fire" | "clown" | null), `topics` (string[]) and
 * an optional derived `hours`.
 */
import { PEOPLE } from './people';
import { getPersonEntryForDate, startOfDay, toISODate } from './generator';
import type {
  DayEntry,
  DayPersonEntry,
  GroupMonthStats,
  LeaderboardRow,
  PersonId,
  PersonMonthStats,
  SubjectSlice,
  TrendPoint,
} from './types';

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function getMonthLabel(year: number, month: number): string {
  return `${MONTH_LABELS[month]} ${year}`;
}

function hoursForEntry(entry: DayPersonEntry): number {
  if (entry.dsa === null) return 0;
  const base = entry.dsa === 'fire' ? 1.5 : 0.5;
  return base + entry.topics.length * 0.5;
}

function pointsForEntry(entry: DayPersonEntry): number {
  if (entry.dsa === null) return 0;
  const base = entry.dsa === 'fire' ? 10 : 3;
  return base + entry.topics.length * 2;
}

// --- Local overrides (stand-in for a backend) -----------------------------

interface StoredEntry {
  dsa: DayPersonEntry['dsa'];
  topics: string[];
  hours: number;
}

const OVERRIDES_KEY = 'studysync:overrides:v1';
const listeners = new Set<() => void>();

function loadOverrides(): Record<string, StoredEntry> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(OVERRIDES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, StoredEntry>) : {};
  } catch {
    return {};
  }
}

function persistOverrides() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(OVERRIDES_KEY, JSON.stringify(overrides));
  } catch {
    // ignore storage failures (private mode, quota, ...)
  }
}

const overrides: Record<string, StoredEntry> = loadOverrides();

function overrideKey(iso: string, personId: PersonId): string {
  return `${iso}:${personId}`;
}

/** Subscribe to local data changes made through setDayEntry. Returns an unsubscribe fn. */
export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Record a member's mark and/or topics for one date. Patch fields are merged onto the existing entry. */
export function setDayEntry(date: string, personId: PersonId, patch: { dsa?: DayPersonEntry['dsa']; topics?: string[] }): void {
  const key = overrideKey(date, personId);
  const [y, m, d] = date.split('-').map(Number);
  const current = getEntry(new Date(y, (m ?? 1) - 1, d ?? 1), personId);

  const next: DayPersonEntry = {
    dsa: patch.dsa !== undefined ? patch.dsa : current.dsa,
    topics: patch.topics !== undefined ? patch.topics : current.topics,
  };

  overrides[key] = { dsa: next.dsa, topics: next.topics, hours: hoursForEntry(next) };
  persistOverrides();
  listeners.forEach((l) => l());
}

function getEntry(date: Date, personId: PersonId): DayPersonEntry {
  const iso = toISODate(startOfDay(date));
  const stored = overrides[overrideKey(iso, personId)];
  if (stored) return { dsa: stored.dsa, topics: stored.topics };
  return getPersonEntryForDate(date, personId);
}

// --- Read API ---------------------------------------------------------------

export function getMonthCalendar(year: number, month: number): DayEntry[] {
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
      people[p.id] = isFuture ? { dsa: null, topics: [] } : getEntry(date, p.id);
    }

    days.push({ date: iso, weekday: date.getDay(), isToday, isFuture, people });
  }

  return days;
}

export function getMonthStats(year: number, month: number): GroupMonthStats {
  const days = getMonthCalendar(year, month);
  const markedDays = days.filter((d) => !d.isFuture);

  const perPerson = {} as GroupMonthStats['perPerson'];
  for (const person of PEOPLE) {
    let fireCount = 0;
    let clownCount = 0;
    let points = 0;
    let hours = 0;

    for (const day of markedDays) {
      const entry = day.people[person.id];
      if (entry.dsa === 'fire') fireCount++;
      if (entry.dsa === 'clown') clownCount++;
      points += pointsForEntry(entry);
      hours += hoursForEntry(entry);
    }

    const stats: PersonMonthStats = {
      person,
      fireCount,
      clownCount,
      markedDays: markedDays.length,
      consistency: markedDays.length ? Math.round((fireCount / markedDays.length) * 100) : 0,
      points,
      hours: Math.round(hours * 10) / 10,
      currentStreak: computeCurrentStreak(person.id),
    };
    perPerson[person.id] = stats;
  }

  const groupProgress = Math.round(
    PEOPLE.reduce((sum, p) => sum + perPerson[p.id].consistency, 0) / PEOPLE.length,
  );
  const totalHours = Math.round(PEOPLE.reduce((sum, p) => sum + perPerson[p.id].hours, 0) * 10) / 10;

  const today = startOfDay(new Date());
  const todayDay = markedDays.find((d) => d.date === toISODate(today));
  const dailyGoalCount = todayDay
    ? PEOPLE.filter((p) => todayDay.people[p.id].dsa === 'fire').length
    : 0;

  return {
    groupProgress,
    squadStreak: computeSquadStreak(),
    totalHours,
    dailyGoalCount,
    perPerson,
  };
}

function computeCurrentStreak(personId: PersonId): number {
  let streak = 0;
  const cursor = startOfDay(new Date());
  while (true) {
    const entry = getEntry(cursor, personId);
    if (entry.dsa !== 'fire') break;
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function computeSquadStreak(): number {
  let streak = 0;
  const cursor = startOfDay(new Date());
  while (true) {
    const allFire = PEOPLE.every((p) => getEntry(cursor, p.id).dsa === 'fire');
    if (!allFire) break;
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function getLeaderboard(year: number, month: number): LeaderboardRow[] {
  const stats = getMonthStats(year, month);
  const rows = PEOPLE.map((p) => stats.perPerson[p.id]);
  rows.sort((a, b) => b.points - a.points);
  const maxPoints = Math.max(...rows.map((r) => r.points), 1);

  return rows.map((r, i) => ({
    rank: i + 1,
    person: r.person,
    consistency: r.consistency,
    points: r.points,
    barPct: Math.round((r.points / maxPoints) * 100),
    emoji: r.consistency >= 70 ? '🔥' : '🤡',
  }));
}

export function getTodayGoalStatus(): { count: number; total: number; perPerson: Record<PersonId, boolean> } {
  const today = startOfDay(new Date());
  const perPerson = {} as Record<PersonId, boolean>;
  let count = 0;
  for (const p of PEOPLE) {
    const fire = getEntry(today, p.id).dsa === 'fire';
    perPerson[p.id] = fire;
    if (fire) count++;
  }
  return { count, total: PEOPLE.length, perPerson };
}

function weekBounds(date: Date): { start: Date; end: Date } {
  const start = startOfDay(date);
  start.setDate(start.getDate() - start.getDay());
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  return { start, end };
}

export function getStudyHoursTrend(range: 'week' | 'month' | 'all'): TrendPoint[] {
  const today = startOfDay(new Date());

  if (range === 'week') {
    const { start } = weekBounds(today);
    const points: TrendPoint[] = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(start);
      date.setDate(date.getDate() + i);
      points.push({
        label: WEEKDAY_LABELS[date.getDay()],
        aditya: hoursForEntry(getEntry(date, 'aditya')),
        priyanka: hoursForEntry(getEntry(date, 'priyanka')),
        anushka: hoursForEntry(getEntry(date, 'anushka')),
      });
    }
    return points;
  }

  if (range === 'month') {
    const year = today.getFullYear();
    const month = today.getMonth();
    const days = getMonthCalendar(year, month);
    const weeks: TrendPoint[] = [];
    let current: TrendPoint = { label: 'Wk 1', aditya: 0, priyanka: 0, anushka: 0 };
    let weekNum = 1;

    days.forEach((day, idx) => {
      if (!day.isFuture) {
        current.aditya += hoursForEntry(day.people.aditya);
        current.priyanka += hoursForEntry(day.people.priyanka);
        current.anushka += hoursForEntry(day.people.anushka);
      }
      const isLastOfWeek = day.weekday === 6 || idx === days.length - 1;
      if (isLastOfWeek) {
        current.aditya = Math.round(current.aditya * 10) / 10;
        current.priyanka = Math.round(current.priyanka * 10) / 10;
        current.anushka = Math.round(current.anushka * 10) / 10;
        weeks.push(current);
        weekNum++;
        current = { label: `Wk ${weekNum}`, aditya: 0, priyanka: 0, anushka: 0 };
      }
    });

    return weeks;
  }

  const months: TrendPoint[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const stats = getMonthStats(d.getFullYear(), d.getMonth());
    months.push({
      label: MONTH_LABELS[d.getMonth()],
      aditya: stats.perPerson.aditya.hours,
      priyanka: stats.perPerson.priyanka.hours,
      anushka: stats.perPerson.anushka.hours,
    });
  }
  return months;
}

export function getSubjectProgress(year: number, month: number): SubjectSlice[] {
  const days = getMonthCalendar(year, month).filter((d) => !d.isFuture);
  const counts: Record<string, number> = { DSA: 0 };

  for (const day of days) {
    for (const p of PEOPLE) {
      const entry = day.people[p.id];
      if (entry.dsa !== null) counts.DSA++;
      for (const topic of entry.topics) {
        counts[topic] = (counts[topic] ?? 0) + 1;
      }
    }
  }

  const entries = Object.entries(counts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const TOP = 3;
  if (entries.length <= TOP + 1) return entries;
  const top = entries.slice(0, TOP);
  const rest = entries.slice(TOP).reduce((sum, e) => sum + e.value, 0);
  return [...top, { name: 'Other', value: rest }];
}
