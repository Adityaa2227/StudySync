export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Parses a "YYYY-MM-DD" string as a local date (avoids the UTC-parse weekday shift of `new Date(iso)`). */
export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function monthParam(year: number, month: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}`;
}

const STUDY_DAY_TZ = 'Asia/Kolkata';
const STUDY_DAY_BOUNDARY_HOUR = 5;

function getKolkataParts(instant: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: STUDY_DAY_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(instant);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get('year'), month: get('month'), day: get('day'), hour: get('hour') };
}

/**
 * The study day's calendar date, always in Asia/Kolkata regardless of the
 * device's own time zone. 12:00am-4:59am Kolkata time still counts as the
 * previous date, since the squad studies past midnight.
 */
export function getEffectiveDate(instant: Date = new Date()): Date {
  const { year, month, day, hour } = getKolkataParts(instant);
  const d = new Date(year, month - 1, day);
  if (hour < STUDY_DAY_BOUNDARY_HOUR) d.setDate(d.getDate() - 1);
  return d;
}

export function getEffectiveISODate(instant: Date = new Date()): string {
  return toISODate(getEffectiveDate(instant));
}

export function getEffectiveYearMonth(instant: Date = new Date()): { year: number; month: number } {
  const d = getEffectiveDate(instant);
  return { year: d.getFullYear(), month: d.getMonth() };
}

/** True during the 12:00am-4:59am Kolkata window, when "today" still means yesterday's date. */
export function isInLateNightWindow(instant: Date = new Date()): boolean {
  return getKolkataParts(instant).hour < STUDY_DAY_BOUNDARY_HOUR;
}

/**
 * The literal current India-time date and "HH:mm", for comparing task deadlines.
 * Unlike getEffectiveDate(), this is NOT shifted by the 5am study-day boundary —
 * a task due at 2am is overdue at 2:01am, not at 5am.
 */
/**
 * The real deadline moment a task's (dueDate, dueTime) resolves to on the backend: a date
 * with no time is due by the end of that study day (5am the next morning); a time before
 * 5am rolls to the morning after, same cutoff as the study-day boundary everywhere else.
 * 2026-03-10 with no time is due 5 AM on the 11th; with "02:00" it's due 2 AM on the 11th.
 */
export function resolveTaskDeadline(dueDate: string, dueTime: string | null): { date: string; time: string } {
  if (!dueTime) {
    const d = parseISODate(dueDate);
    d.setDate(d.getDate() + 1);
    return { date: toISODate(d), time: '05:00' };
  }
  if (dueTime < '05:00') {
    const d = parseISODate(dueDate);
    d.setDate(d.getDate() + 1);
    return { date: toISODate(d), time: dueTime };
  }
  return { date: dueDate, time: dueTime };
}

export function getISTNow(instant: Date = new Date()): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: STUDY_DAY_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(instant);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  return { date: `${get('year')}-${get('month')}-${get('day')}`, time: `${get('hour')}:${get('minute')}` };
}
