export type PersonId = 'aditya' | 'priyanka' | 'anushka';

export interface Person {
  id: PersonId;
  name: string;
  initial: string;
  color: string;
  soft: string;
}

export type DsaMark = 'fire' | 'clown' | null;

export interface DayPersonEntry {
  dsa: DsaMark;
  topics: string[];
  hours: number | null;
  note: string | null;
  leave: boolean;
}

export interface LeaveStatus {
  used: number;
  limit: number;
}

export interface DayEntry {
  date: string;
  weekday: number;
  isToday: boolean;
  isFuture: boolean;
  people: Record<PersonId, DayPersonEntry>;
}

export interface PersonMonthStats {
  person: Person;
  fireCount: number;
  clownCount: number;
  markedDays: number;
  consistency: number;
  hours: number;
  currentStreak: number;
  longestStreak: number;
  /** null until the backend sends per-member leave info — the Chutti control stays hidden until then. */
  leave: LeaveStatus | null;
}

export interface GroupMonthStats {
  groupProgress: number;
  squadStreak: number;
  totalHours: number;
  perPerson: Record<PersonId, PersonMonthStats>;
}

export interface LeaderboardRow {
  rank: number;
  person: Person;
  consistency: number;
  fireDays: number;
  totalHours: number;
  barPct: number;
  emoji: string;
}

export interface TrendPoint {
  label: string;
  aditya: number;
  priyanka: number;
  anushka: number;
}

export interface SubjectSlice {
  name: string;
  value: number;
}

export interface AuthUser {
  username: PersonId;
  name: string;
}

export interface PenaltyMemberRow {
  person: Person;
  clowns: number;
  missed: number;
  amount: number;
}

export interface PenaltyInfo {
  perClown: number;
  perMissed: number;
  members: PenaltyMemberRow[];
  owesMost: PersonId[];
}

export interface Task {
  id: string;
  member: PersonId;
  title: string;
  dueDate: string | null;
  dueTime: string | null;
  done: boolean;
  doneAt: string | null;
  createdAt: string;
}
