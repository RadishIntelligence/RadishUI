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

export function pad2(num: number): string {
  return String(num).padStart(2, '0');
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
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
  if (month < 1 || month > 12) return null;
  const maxDay = daysInMonth(year, month);
  if (day < 1 || day > maxDay) return null;
  return { year, month, day };
}

export function todayIsoDate(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function addDays(iso: string, delta: number): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) return todayIsoDate();
  const date = new Date(parsed.year, parsed.month - 1, parsed.day + delta);
  return toIsoDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

export function addMonths(year: number, month: number, delta: number): { year: number; month: number } {
  const total = year * 12 + (month - 1) + delta;
  const nextYear = Math.floor(total / 12);
  const nextMonth = ((total % 12) + 12) % 12 + 1;
  return { year: nextYear, month: nextMonth };
}

export function buildMonthGrid(year: number, month: number, weekStartsOn: 0 | 1): CalendarCell[] {
  const firstDow = new Date(year, month - 1, 1).getDay();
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
    labels.push(formatter.format(new Date(2024, 0, 7 + dayOffset)));
  }
  return labels;
}

export function getMonthLabels(localeCode: string): string[] {
  const formatter = new Intl.DateTimeFormat(localeCode, { month: 'short' });
  return Array.from({ length: 12 }, (_, idx) => formatter.format(new Date(2024, idx, 1)));
}

export function formatMonthYearHeader(year: number, month: number, localeCode: string): string {
  const formatter = new Intl.DateTimeFormat(localeCode, { year: 'numeric', month: 'long' });
  return formatter.format(new Date(year, month - 1, 1));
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
