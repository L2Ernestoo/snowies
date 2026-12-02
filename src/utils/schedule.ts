import type { ScheduleOptions } from '../types';

interface ParsedDate {
  year: number | null;
  month: number;
  day: number;
}

const DATE_RE = /^(?:(\d{4})-)?(\d{1,2})-(\d{1,2})$/;

function parseDateSpec(spec: string): ParsedDate | null {
  const match = DATE_RE.exec(spec.trim());
  if (!match) return null;

  const year = match[1] ? Number(match[1]) : null;
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function toDayOfYearKey(month: number, day: number): number {
  return month * 100 + day;
}

function toFullDateKey(year: number, month: number, day: number): number {
  return year * 10000 + month * 100 + day;
}

/**
 * Checks whether a reference date falls within a configured schedule window (inclusive).
 * Supports both full dates ('YYYY-MM-DD') and recurring annual dates ('MM-DD'),
 * including windows that wrap across New Year (e.g. from '12-01' to '01-06').
 */
export function isWithinSchedule(schedule: ScheduleOptions | false | undefined): boolean {
  if (!schedule) return true;

  const from = parseDateSpec(schedule.from);
  const to = parseDateSpec(schedule.to);
  if (!from || !to) return true;

  const now = schedule.now ?? new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const currentDay = now.getDate();

  // Exact date range when both specify years
  if (from.year !== null && to.year !== null) {
    const cur = toFullDateKey(currentYear, currentMonth, currentDay);
    const start = toFullDateKey(from.year, from.month, from.day);
    const end = toFullDateKey(to.year, to.month, to.day);
    return cur >= start && cur <= end;
  }

  // Recurring annual range (MM-DD)
  const cur = toDayOfYearKey(currentMonth, currentDay);
  const start = toDayOfYearKey(from.month, from.day);
  const end = toDayOfYearKey(to.month, to.day);

  if (start <= end) {
    return cur >= start && cur <= end;
  }

  // Cross-year wrap (e.g. Dec 1 -> Jan 6)
  return cur >= start || cur <= end;
}
