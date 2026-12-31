export interface ParsedDate {
  year: number;
  month: number; // 1-12
  day: number;   // 1-31
}

export interface CalendarCell {
  iso: string;
  year: number;
  month: number;
  day: number;
  outside: boolean;
}

export interface RangeCellState {
  isRangeStart: boolean;
  isRangeEnd: boolean;
  isInRange: boolean;
}

function createLocalDate(year: number, monthIndex: number, day: number): Date {
  const date = new Date(0);
  date.setFullYear(year, monthIndex, day);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function pad2(num: number): string {
  return String(num).padStart(2, '0');
}

export function daysInMonth(year: number, month: number): number {
  return createLocalDate(year, month, 0).getDate();
}

export function toIsoDate(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${pad2(month)}-${pad2(day)}`;
}

export function parseIsoDate(value: string | null | undefined): ParsedDate | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1 || month < 1 || month > 12) return null;
  const maxDay = daysInMonth(year, month);
  if (day < 1 || day > maxDay) return null;
  return { year, month, day };
}

/**
 * Parse manual keyboard date input into strict ISO YYYY-MM-DD.
 * Accepts YYYY-MM-DD, YYYY/M/D, YYYY.M.D, and compact YYYYMMDD.
 */
export function parseManualDateInput(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const separated = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(trimmed);
  const compact = !separated ? /^(\d{4})(\d{2})(\d{2})$/.exec(trimmed) : null;
  const match = separated ?? compact;
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1 || month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;
  return toIsoDate(year, month, day);
}

export function todayIsoDate(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function addDays(iso: string, delta: number): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) return todayIsoDate();
  const date = createLocalDate(parsed.year, parsed.month - 1, parsed.day + delta);
  return toIsoDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

export function addMonths(year: number, month: number, delta: number): { year: number; month: number } {
  const total = year * 12 + (month - 1) + delta;
  const nextYear = Math.floor(total / 12);
  const nextMonth = ((total % 12) + 12) % 12 + 1;
  return { year: nextYear, month: nextMonth };
}

export function stepCalendarGridDate(
  iso: string,
  key: string,
  shiftKey: boolean,
  weekStartsOn: 0 | 1,
): string | null {
  const parsed = parseIsoDate(iso);
  if (!parsed) return null;
  if (key === 'ArrowLeft') return addDays(iso, -1);
  if (key === 'ArrowRight') return addDays(iso, 1);
  if (key === 'ArrowUp') return addDays(iso, -7);
  if (key === 'ArrowDown') return addDays(iso, 7);
  if (key === 'PageUp' || key === 'PageDown') {
    const delta = (key === 'PageUp' ? -1 : 1) * (shiftKey ? 12 : 1);
    const target = addMonths(parsed.year, parsed.month, delta);
    const maxDay = daysInMonth(target.year, target.month);
    return toIsoDate(target.year, target.month, Math.min(parsed.day, maxDay));
  }
  if (key === 'Home') {
    const dow = createLocalDate(parsed.year, parsed.month - 1, parsed.day).getDay();
    const offset = (dow - weekStartsOn + 7) % 7;
    return addDays(iso, -offset);
  }
  if (key === 'End') {
    const dow = createLocalDate(parsed.year, parsed.month - 1, parsed.day).getDay();
    const offset = 6 - ((dow - weekStartsOn + 7) % 7);
    return addDays(iso, offset);
  }
  return null;
}

export function buildMonthGrid(year: number, month: number, weekStartsOn: 0 | 1): CalendarCell[] {
  const firstDow = createLocalDate(year, month - 1, 1).getDay();
  const leadDays = (firstDow - weekStartsOn + 7) % 7;
  const currentTotal = daysInMonth(year, month);
  const prev = addMonths(year, month, -1);
  const prevTotal = daysInMonth(prev.year, prev.month);
  const next = addMonths(year, month, 1);

  const cells: CalendarCell[] = [];
  for (let i = leadDays - 1; i >= 0; i -= 1) {
    const day = prevTotal - i;
    cells.push({ iso: toIsoDate(prev.year, prev.month, day), year: prev.year, month: prev.month, day, outside: true });
  }
  for (let day = 1; day <= currentTotal; day += 1) {
    cells.push({ iso: toIsoDate(year, month, day), year, month, day, outside: false });
  }
  let nextDay = 1;
  while (cells.length < 42) {
    cells.push({ iso: toIsoDate(next.year, next.month, nextDay), year: next.year, month: next.month, day: nextDay, outside: true });
    nextDay += 1;
  }
  return cells;
}

export function getWeekdayLabels(localeCode: string, weekStartsOn: 0 | 1): string[] {
  const formatter = new Intl.DateTimeFormat(localeCode, { weekday: localeCode.startsWith('zh') ? 'narrow' : 'short' });
  // 2024-01-07 is a Sunday
  const labels: string[] = [];
  for (let i = 0; i < 7; i += 1) {
    const dayOffset = (weekStartsOn + i) % 7;
    labels.push(formatter.format(createLocalDate(2024, 0, 7 + dayOffset)));
  }
  return labels;
}

export function getMonthLabels(localeCode: string): string[] {
  const formatter = new Intl.DateTimeFormat(localeCode, { month: 'short' });
  return Array.from({ length: 12 }, (_, idx) => formatter.format(createLocalDate(2024, idx, 1)));
}

export function formatMonthYearHeader(year: number, month: number, localeCode: string): string {
  const formatter = new Intl.DateTimeFormat(localeCode, { year: 'numeric', month: 'long' });
  return formatter.format(createLocalDate(year, month - 1, 1));
}

export function isDateDisabled(
  iso: string,
  minDate?: string,
  maxDate?: string,
  disabledDate?: (date: string) => boolean,
): boolean {
  if (minDate && iso < minDate) return true;
  if (maxDate && iso > maxDate) return true;
  if (disabledDate?.(iso)) return true;
  return false;
}

export function orderDateRange(first: string, second: string): readonly [string, string] {
  return second < first ? [second, first] : [first, second];
}

export function resolveRangeBounds(
  rangeStart?: string | null,
  rangeEnd?: string | null,
): { start: string | null; end: string | null } {
  const start = rangeStart ?? null;
  const end = rangeEnd ?? null;
  if (start && end && start > end) return { start: end, end: start };
  return { start, end };
}

export function getRangeCellState(
  iso: string,
  outside: boolean,
  rangeStart?: string | null,
  rangeEnd?: string | null,
): RangeCellState {
  if (outside) return { isRangeStart: false, isRangeEnd: false, isInRange: false };
  const { start, end } = resolveRangeBounds(rangeStart, rangeEnd);
  return {
    isRangeStart: Boolean(start && iso === start),
    isRangeEnd: Boolean(end && iso === end),
    isInRange: Boolean(start && end && iso > start && iso < end),
  };
}

export interface ParsedTime {
  hour: number;
  minute: number;
  second: number;
}

export function parseTimeString(value: string | null | undefined): ParsedTime | null {
  if (!value) return null;
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = match[3] ? Number(match[3]) : 0;
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59 || second < 0 || second > 59) return null;
  return { hour, minute, second };
}

export function formatTimeString(hour: number, minute: number, second: number, showSeconds: boolean): string {
  return showSeconds ? `${pad2(hour)}:${pad2(minute)}:${pad2(second)}` : `${pad2(hour)}:${pad2(minute)}`;
}

export function buildTimeStepList(max: number, step: number): number[] {
  if (!Number.isFinite(max) || max <= 0) return [];
  const safeStep = Number.isFinite(step) ? Math.max(1, Math.floor(step)) : 1;
  const result: number[] = [];
  for (let i = 0; i < max; i += safeStep) result.push(i);
  return result;
}

export function nearestStepValue(list: readonly number[], target: number): number {
  if (list.length === 0) return 0;
  return list.reduce(
    (best, cur) => (Math.abs(cur - target) < Math.abs(best - target) ? cur : best),
    list[0],
  );
}
