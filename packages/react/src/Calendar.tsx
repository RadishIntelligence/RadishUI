import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useRadishConfig } from './ConfigProvider';
import {
  addDays,
  addMonths,
  buildMonthGrid,
  formatMonthYearHeader,
  getMonthLabels,
  getWeekdayLabels,
  isDateDisabled,
  parseIsoDate,
  todayIsoDate,
  type CalendarCell,
} from './dateUtils';
import { ChevronLeftIcon, ChevronRightIcon, ChevronsLeftIcon, ChevronsRightIcon } from './Icons';

export type CalendarView = 'day' | 'month' | 'year';

export interface CalendarProps {
  /** 受控选中日期（ISO 格式 YYYY-MM-DD）；null 表示未选。 */
  value?: string | null;
  /** 非受控初始选中日期（YYYY-MM-DD）。 */
  defaultValue?: string | null;
  /** 选中日期变化回调。 */
  onValueChange?: (value: string) => void;
  /** 可选最小允许日期（YYYY-MM-DD，含当天）。 */
  minDate?: string;
  /** 可选最大允许日期（YYYY-MM-DD，含当天）。 */
  maxDate?: string;
  /** 自定义日期禁用判断函数。 */
  disabledDate?: (date: string) => boolean;
  /** 每周起始日：0 为周日，1 为周一。 */
  weekStartsOn?: 0 | 1;
  /** 是否显示底部「今天」快捷按钮。 */
  showToday?: boolean;
  /** 独立使用时的可访问名称。 */
  label?: string;
  /** 附加类名。 */
  className?: string;
}

export interface CalendarMonthGridProps {
  year: number;
  month: number;
  weekStartsOn: 0 | 1;
  localeCode: string;
  selectedDate?: string | null;
  rangeStart?: string | null;
  rangeEnd?: string | null;
  focusedDate?: string;
  minDate?: string;
  maxDate?: string;
  disabledDate?: (date: string) => boolean;
  onSelectDate: (iso: string) => void;
  onHoverDate?: (iso: string | null) => void;
  onFocusDate?: (iso: string) => void;
  onGridKeyDown?: (event: KeyboardEvent<HTMLButtonElement>, cell: CalendarCell) => void;
}

export function CalendarMonthGrid({
  year,
  month,
  weekStartsOn,
  localeCode,
  selectedDate,
  rangeStart,
  rangeEnd,
  focusedDate,
  minDate,
  maxDate,
  disabledDate,
  onSelectDate,
  onHoverDate,
  onFocusDate,
  onGridKeyDown,
}: CalendarMonthGridProps) {
  const today = useMemo(() => todayIsoDate(), []);
  const weekdays = useMemo(() => getWeekdayLabels(localeCode, weekStartsOn), [localeCode, weekStartsOn]);
  const cells = useMemo(() => buildMonthGrid(year, month, weekStartsOn), [year, month, weekStartsOn]);

  const orderedStart = rangeStart && rangeEnd && rangeStart > rangeEnd ? rangeEnd : rangeStart;
  const orderedEnd = rangeStart && rangeEnd && rangeStart > rangeEnd ? rangeStart : rangeEnd;

  return <div className="rd-calendar__grid" role="grid" onMouseLeave={() => onHoverDate?.(null)}>
    <div className="rd-calendar__weekdays" role="row">
      {weekdays.map((dayLabel, idx) => (
        <span key={idx} className="rd-calendar__weekday" role="columnheader">{dayLabel}</span>
      ))}
    </div>
    <div className="rd-calendar__days" role="rowgroup">
      {cells.map(cell => {
        const disabled = isDateDisabled(cell.iso, minDate, maxDate, disabledDate);
        const isToday = cell.iso === today;
        const isSelected = Boolean(selectedDate && cell.iso === selectedDate);
        const isRangeStart = Boolean(orderedStart && cell.iso === orderedStart);
        const isRangeEnd = Boolean(orderedEnd && cell.iso === orderedEnd);
        const isInRange = Boolean(
          orderedStart && orderedEnd && cell.iso > orderedStart && cell.iso < orderedEnd && !cell.outside,
        );
        const isFocusable = focusedDate ? cell.iso === focusedDate : (!cell.outside && cell.day === 1);
        return <button
          key={cell.iso}
          type="button"
          role="gridcell"
          tabIndex={isFocusable ? 0 : -1}
          disabled={disabled}
          data-date={cell.iso}
          data-outside={cell.outside ? '' : undefined}
          data-today={isToday ? '' : undefined}
          data-selected={isSelected || isRangeStart || isRangeEnd ? '' : undefined}
          data-range-start={isRangeStart ? '' : undefined}
          data-range-end={isRangeEnd ? '' : undefined}
          data-in-range={isInRange ? '' : undefined}
          aria-selected={isSelected || isRangeStart || isRangeEnd}
          aria-current={isToday ? 'date' : undefined}
          aria-disabled={disabled || undefined}
          className="rd-calendar__cell"
          onFocus={() => onFocusDate?.(cell.iso)}
          onMouseEnter={() => { if (!disabled) onHoverDate?.(cell.iso); }}
          onClick={() => { if (!disabled) onSelectDate(cell.iso); }}
          onKeyDown={event => onGridKeyDown?.(event, cell)}>
          <span>{cell.day}</span>
        </button>;
      })}
    </div>
  </div>;
}

export function Calendar({
  value,
  defaultValue = null,
  onValueChange,
  minDate,
  maxDate,
  disabledDate,
  weekStartsOn = 1,
  showToday = true,
  label,
  className = '',
}: CalendarProps) {
  const { locale } = useRadishConfig();
  const rootRef = useRef<HTMLDivElement>(null);
  const today = useMemo(() => todayIsoDate(), []);
  const [uncontrolled, setUncontrolled] = useState<string | null>(defaultValue);
  const selected = value !== undefined ? value : uncontrolled;
  const initialDate = parseIsoDate(selected) ?? parseIsoDate(today)!;

  const [view, setView] = useState<CalendarView>('day');
  const [viewYear, setViewYear] = useState(initialDate.year);
  const [viewMonth, setViewMonth] = useState(initialDate.month);
  const [focusedDate, setFocusedDate] = useState<string>(selected ?? today);
  const pendingFocusRef = useRef<string | null>(null);

  useEffect(() => {
    const parsed = parseIsoDate(selected);
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
      setFocusedDate(selected!);
    }
  }, [selected]);

  useEffect(() => {
    if (!pendingFocusRef.current || view !== 'day') return;
    const target = pendingFocusRef.current;
    pendingFocusRef.current = null;
    rootRef.current?.querySelector<HTMLButtonElement>(`[data-date="${target}"]`)?.focus();
  }, [viewYear, viewMonth, view, focusedDate]);

  const monthLabels = useMemo(() => getMonthLabels(locale.code), [locale.code]);
  const decadeStart = Math.floor(viewYear / 10) * 10;

  function selectDate(iso: string) {
    if (isDateDisabled(iso, minDate, maxDate, disabledDate)) return;
    if (value === undefined) setUncontrolled(iso);
    const parsed = parseIsoDate(iso);
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
    }
    setFocusedDate(iso);
    onValueChange?.(iso);
  }

  function moveFocusTo(iso: string) {
    const parsed = parseIsoDate(iso);
    if (!parsed) return;
    setViewYear(parsed.year);
    setViewMonth(parsed.month);
    setFocusedDate(iso);
    pendingFocusRef.current = iso;
  }

  function handleGridKeyDown(event: KeyboardEvent<HTMLButtonElement>, cell: CalendarCell) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      moveFocusTo(addDays(cell.iso, -1));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      moveFocusTo(addDays(cell.iso, 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveFocusTo(addDays(cell.iso, -7));
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveFocusTo(addDays(cell.iso, 7));
    } else if (event.key === 'PageUp') {
      event.preventDefault();
      const target = addMonths(cell.year, cell.month, event.shiftKey ? -12 : -1);
      const maxDay = new Date(target.year, target.month, 0).getDate();
      moveFocusTo(`${String(target.year).padStart(4, '0')}-${String(target.month).padStart(2, '0')}-${String(Math.min(cell.day, maxDay)).padStart(2, '0')}`);
    } else if (event.key === 'PageDown') {
      event.preventDefault();
      const target = addMonths(cell.year, cell.month, event.shiftKey ? 12 : 1);
      const maxDay = new Date(target.year, target.month, 0).getDate();
      moveFocusTo(`${String(target.year).padStart(4, '0')}-${String(target.month).padStart(2, '0')}-${String(Math.min(cell.day, maxDay)).padStart(2, '0')}`);
    } else if (event.key === 'Home') {
      event.preventDefault();
      const dow = new Date(cell.year, cell.month - 1, cell.day).getDay();
      const offset = (dow - weekStartsOn + 7) % 7;
      moveFocusTo(addDays(cell.iso, -offset));
    } else if (event.key === 'End') {
      event.preventDefault();
      const dow = new Date(cell.year, cell.month - 1, cell.day).getDay();
      const offset = 6 - ((dow - weekStartsOn + 7) % 7);
      moveFocusTo(addDays(cell.iso, offset));
    }
  }

  function stepMonth(delta: number) {
    const next = addMonths(viewYear, viewMonth, delta);
    setViewYear(next.year);
    setViewMonth(next.month);
  }

  return <div ref={rootRef} className={`rd-calendar ${className}`.trim()} role="application" aria-label={label ?? locale.datePicker.placeholder}>
    <div className="rd-calendar__header">
      <div className="rd-calendar__nav">
        <button
          type="button"
          className="rd-calendar__nav-btn"
          aria-label={view === 'year' ? locale.datePicker.prevDecade : locale.datePicker.prevYear}
          onClick={() => setViewYear(y => y - (view === 'year' ? 10 : 1))}>
          <ChevronsLeftIcon size={15} />
        </button>
        {view === 'day' && (
          <button type="button" className="rd-calendar__nav-btn" aria-label={locale.datePicker.prevMonth} onClick={() => stepMonth(-1)}>
            <ChevronLeftIcon size={15} />
          </button>
        )}
      </div>

      <div className="rd-calendar__title">
        {view === 'day' && (
          <button
            type="button"
            className="rd-calendar__title-btn"
            aria-label={locale.datePicker.selectMonth}
            onClick={() => setView('month')}>
            {formatMonthYearHeader(viewYear, viewMonth, locale.code)}
          </button>
        )}
        {view === 'month' && (
          <button
            type="button"
            className="rd-calendar__title-btn"
            aria-label={locale.datePicker.selectYear}
            onClick={() => setView('year')}>
            {viewYear}
          </button>
        )}
        {view === 'year' && (
          <span className="rd-calendar__title-static">{decadeStart} – {decadeStart + 9}</span>
        )}
      </div>

      <div className="rd-calendar__nav">
        {view === 'day' && (
          <button type="button" className="rd-calendar__nav-btn" aria-label={locale.datePicker.nextMonth} onClick={() => stepMonth(1)}>
            <ChevronRightIcon size={15} />
          </button>
        )}
        <button
          type="button"
          className="rd-calendar__nav-btn"
          aria-label={view === 'year' ? locale.datePicker.nextDecade : locale.datePicker.nextYear}
          onClick={() => setViewYear(y => y + (view === 'year' ? 10 : 1))}>
          <ChevronsRightIcon size={15} />
        </button>
      </div>
    </div>

    {view === 'day' && (
      <CalendarMonthGrid
        year={viewYear}
        month={viewMonth}
        weekStartsOn={weekStartsOn}
        localeCode={locale.code}
        selectedDate={selected}
        focusedDate={focusedDate}
        minDate={minDate}
        maxDate={maxDate}
        disabledDate={disabledDate}
        onSelectDate={selectDate}
        onFocusDate={setFocusedDate}
        onGridKeyDown={handleGridKeyDown}
      />
    )}

    {view === 'month' && (
      <div className="rd-calendar__panel-grid" role="grid">
        {monthLabels.map((monthText, index) => {
          const m = index + 1;
          const isCurrent = m === viewMonth;
          return <button
            key={m}
            type="button"
            data-selected={isCurrent ? '' : undefined}
            className="rd-calendar__panel-cell"
            onClick={() => {
              setViewMonth(m);
              setView('day');
            }}>
            {monthText}
          </button>;
        })}
      </div>
    )}

    {view === 'year' && (
      <div className="rd-calendar__panel-grid" role="grid">
        {Array.from({ length: 12 }, (_, index) => {
          const y = decadeStart - 1 + index;
          const outside = index === 0 || index === 11;
          const isCurrent = y === viewYear;
          return <button
            key={y}
            type="button"
            data-outside={outside ? '' : undefined}
            data-selected={isCurrent ? '' : undefined}
            className="rd-calendar__panel-cell"
            onClick={() => {
              setViewYear(y);
              setView('month');
            }}>
            {y}
          </button>;
        })}
      </div>
    )}

    {showToday && view === 'day' && (
      <div className="rd-calendar__footer">
        <button
          type="button"
          className="rd-calendar__today-btn"
          onClick={() => {
            const parsedToday = parseIsoDate(today)!;
            setViewYear(parsedToday.year);
            setViewMonth(parsedToday.month);
            setFocusedDate(today);
            if (!isDateDisabled(today, minDate, maxDate, disabledDate)) {
              selectDate(today);
            }
          }}>
          {locale.datePicker.today}
        </button>
      </div>
    )}
  </div>;
}
