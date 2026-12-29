/**
 * Data layer backed by the real StudySync backend. Components should only
 * ever import from this file, never call `api`/`apiClient` directly — that
 * keeps this the single seam for how data is fetched.
 */
import { api } from './apiClient';
import { PEOPLE } from './people';
import { monthParam, parseISODate, startOfDay, toISODate } from './dateUtils';
import type {
  DayEntry,
  DayPersonEntry,
  DsaMark,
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

// --- Backend response shapes -------------------------------------------------

interface BackendEntry {
  member: PersonId;
  date: string;
  dsa: DsaMark;
  topics: string[];
  hours: number | null;
  updatedAt: string;
}

interface MonthResponse {
  month: string;
  today: string;
  members: { username: PersonId; name: string }[];
  days: { date: string; entries: Record<PersonId, BackendEntry | null> }[];
}

interface SummaryMember {
  username: PersonId;
  name: string;
  currentStreak: number;
  longestStreak: number;
  fireDays: number;
  clownDays: number;
  daysCounted: number;
  consistency: number;
  totalHours: number;
}

interface SummaryResponse {
  month: string;
  today: {
    date: string;
    done: number;
    marked: number;
    total: number;
    members: { username: PersonId; name: string; dsa: DsaMark }[];
  };
  members: SummaryMember[];
  leaderboard: { rank: number; username: PersonId; name: string; fireDays: number; consistency: number; totalHours: number }[];
  hoursTrend: { date: string; aditya: number | null; priyanka: number | null; anushka: number | null }[];
  topics: { topic: string; total: number; byMember: Record<PersonId, number> }[];
}

interface EntriesResponse {
  from: string;
  to: string;
  entries: BackendEntry[];
}

// --- Fetch caching (per displayed month; cleared whenever an entry is saved) -

const monthCache = new Map<string, Promise<MonthResponse>>();
const summaryCache = new Map<string, Promise<SummaryResponse>>();
const listeners = new Set<() => void>();

function invalidateCaches() {
  monthCache.clear();
  summaryCache.clear();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify() {
  listeners.forEach((l) => l());
}

function fetchMonth(year: number, month: number): Promise<MonthResponse> {
  const key = monthParam(year, month);
  let p = monthCache.get(key);
  if (!p) {
    p = api.get<MonthResponse>(`/month?month=${key}`);
    monthCache.set(key, p);
    p.catch(() => monthCache.delete(key));
  }
  return p;
}

function fetchSummary(year: number, month: number): Promise<SummaryResponse> {
  const key = monthParam(year, month);
  let p = summaryCache.get(key);
  if (!p) {
    p = api.get<SummaryResponse>(`/summary?month=${key}`);
    summaryCache.set(key, p);
    p.catch(() => summaryCache.delete(key));
  }
  return p;
}

function toPersonEntry(entry: BackendEntry | null): DayPersonEntry {
  if (!entry) return { dsa: null, topics: [], hours: null };
  return { dsa: entry.dsa, topics: entry.topics, hours: entry.hours };
}

// --- Read API -----------------------------------------------------------------

export async function getMonthCalendar(year: number, month: number): Promise<DayEntry[]> {
  const resp = await fetchMonth(year, month);
  const today = resp.today;

  return resp.days.map((day) => {
    const people = {} as DayEntry['people'];
    for (const p of PEOPLE) {
      people[p.id] = toPersonEntry(day.entries[p.id] ?? null);
    }
    return {
      date: day.date,
      weekday: parseISODate(day.date).getDay(),
      isToday: day.date === today,
      isFuture: day.date > today,
      people,
    };
  });
}

export async function getMonthStats(year: number, month: number): Promise<GroupMonthStats> {
  const [summary, squadStreak] = await Promise.all([fetchSummary(year, month), getSquadStreak()]);

  const perPerson = {} as GroupMonthStats['perPerson'];
  for (const person of PEOPLE) {
    const m = summary.members.find((x) => x.username === person.id);
    const stats: PersonMonthStats = {
      person,
      fireCount: m?.fireDays ?? 0,
      clownCount: m?.clownDays ?? 0,
      markedDays: m?.daysCounted ?? 0,
      consistency: m?.consistency ?? 0,
      hours: m?.totalHours ?? 0,
      currentStreak: m?.currentStreak ?? 0,
      longestStreak: m?.longestStreak ?? 0,
    };
    perPerson[person.id] = stats;
  }

  const groupProgress = Math.round(
    PEOPLE.reduce((sum, p) => sum + perPerson[p.id].consistency, 0) / PEOPLE.length,
  );
  const totalHours = Math.round(PEOPLE.reduce((sum, p) => sum + perPerson[p.id].hours, 0) * 10) / 10;

  return {
    groupProgress,
    squadStreak,
    totalHours,
    dailyGoalCount: summary.today.done,
    perPerson,
  };
}

/** Walks back day by day from today through raw entries to find the squad's shared fire streak (all 3 members). */
async function getSquadStreak(): Promise<number> {
  const to = toISODate(new Date());
  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - 120);
  const from = toISODate(fromDate);

  const resp = await api.get<EntriesResponse>(`/entries?from=${from}&to=${to}`);
  const fireByDate = new Map<string, Set<PersonId>>();
  for (const e of resp.entries) {
    if (e.dsa !== 'fire') continue;
    if (!fireByDate.has(e.date)) fireByDate.set(e.date, new Set());
    fireByDate.get(e.date)!.add(e.member);
  }

  let streak = 0;
  const cursor = startOfDay(new Date());
  while (true) {
    const iso = toISODate(cursor);
    const set = fireByDate.get(iso);
    if (!set || set.size < PEOPLE.length) break;
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export async function getLeaderboard(year: number, month: number): Promise<LeaderboardRow[]> {
  const summary = await fetchSummary(year, month);
  const maxHours = Math.max(...summary.leaderboard.map((r) => r.totalHours), 1);

  return summary.leaderboard.map((row) => ({
    rank: row.rank,
    person: PEOPLE.find((p) => p.id === row.username)!,
    consistency: row.consistency,
    fireDays: row.fireDays,
    totalHours: row.totalHours,
    barPct: Math.round((row.totalHours / maxHours) * 100),
    emoji: row.consistency >= 70 ? '🔥' : '🤡',
  }));
}

export async function getTodayGoalStatus(
  year: number,
  month: number,
): Promise<{ count: number; total: number; perPerson: Record<PersonId, boolean> }> {
  const summary = await fetchSummary(year, month);
  const perPerson = {} as Record<PersonId, boolean>;
  for (const p of PEOPLE) {
    const m = summary.today.members.find((x) => x.username === p.id);
    perPerson[p.id] = m?.dsa === 'fire';
  }
  return { count: summary.today.done, total: summary.today.total, perPerson };
}

export async function getStudyHoursTrend(range: 'week' | 'month' | 'all'): Promise<TrendPoint[]> {
  const today = new Date();

  if (range === 'all') {
    const months: TrendPoint[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const summary = await fetchSummary(d.getFullYear(), d.getMonth());
      months.push({
        label: MONTH_LABELS[d.getMonth()],
        aditya: summary.members.find((m) => m.username === 'aditya')?.totalHours ?? 0,
        priyanka: summary.members.find((m) => m.username === 'priyanka')?.totalHours ?? 0,
        anushka: summary.members.find((m) => m.username === 'anushka')?.totalHours ?? 0,
      });
    }
    return months;
  }

  const current = await fetchSummary(today.getFullYear(), today.getMonth());
  let trend = current.hoursTrend;

  if (range === 'week' && trend.length < 7) {
    const prevDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const prev = await fetchSummary(prevDate.getFullYear(), prevDate.getMonth());
    trend = [...prev.hoursTrend, ...trend];
  }

  if (range === 'week') {
    return trend.slice(-7).map((pt) => ({
      label: WEEKDAY_LABELS[parseISODate(pt.date).getDay()],
      aditya: pt.aditya ?? 0,
      priyanka: pt.priyanka ?? 0,
      anushka: pt.anushka ?? 0,
    }));
  }

  const weeks: TrendPoint[] = [];
  let weekNum = 1;
  let acc = { aditya: 0, priyanka: 0, anushka: 0 };

  trend.forEach((pt, idx) => {
    acc.aditya += pt.aditya ?? 0;
    acc.priyanka += pt.priyanka ?? 0;
    acc.anushka += pt.anushka ?? 0;
    const isLastOfWeek = parseISODate(pt.date).getDay() === 6 || idx === trend.length - 1;
    if (isLastOfWeek) {
      weeks.push({
        label: `Wk ${weekNum}`,
        aditya: Math.round(acc.aditya * 10) / 10,
        priyanka: Math.round(acc.priyanka * 10) / 10,
        anushka: Math.round(acc.anushka * 10) / 10,
      });
      weekNum++;
      acc = { aditya: 0, priyanka: 0, anushka: 0 };
    }
  });

  return weeks;
}

export async function getSubjectProgress(year: number, month: number): Promise<SubjectSlice[]> {
  const summary = await fetchSummary(year, month);
  const dsaTotal = summary.members.reduce((sum, m) => sum + m.daysCounted, 0);

  const entries = [
    { name: 'DSA', value: dsaTotal },
    ...summary.topics.map((t) => ({ name: t.topic, value: t.total })),
  ].sort((a, b) => b.value - a.value);

  const TOP = 3;
  if (entries.length <= TOP + 1) return entries;
  const top = entries.slice(0, TOP);
  const rest = entries.slice(TOP).reduce((sum, e) => sum + e.value, 0);
  return [...top, { name: 'Other', value: rest }];
}

// --- Write API -----------------------------------------------------------------

export async function setMyDayEntry(
  date: string,
  patch: { dsa?: DsaMark; topics?: string[]; hours?: number | null },
): Promise<void> {
  await api.patch(`/entries/${date}`, patch);
  invalidateCaches();
  notify();
}
