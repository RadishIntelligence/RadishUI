import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import { CalendarMonthGrid } from './Calendar';
import { useRadishConfig } from './ConfigProvider';
import { addMonths, formatMonthYearHeader, orderDateRange, parseIsoDate, stepCalendarGridDate, todayIsoDate, type CalendarCell } from './dateUtils';
import { useFieldContext, useFormContext, type FieldSurface } from './Fields';
import { resolveSelectionDisabled } from './formControlLogic';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, ChevronsLeftIcon, ChevronsRightIcon, XIcon } from './Icons';

export type DateRange = readonly [string, string];

export interface DateRangePreset {
  /** 快捷预设展示文案（如「近 7 天」）。 */
  label: string;
  /** 对应日期区间 [开始日期, 结束日期]。 */
  value: DateRange;
}

export interface DateRangePickerProps {
  /** 受控已选日期区间 [YYYY-MM-DD, YYYY-MM-DD]；null 表示未选。 */
  value?: DateRange | null;
  /** 非受控初始日期区间。 */
  defaultValue?: DateRange | null;
  /** 选完区间或清空后回调。 */
  onValueChange?: (value: DateRange | null) => void;
  /** 可选快捷区间预设列表。 */
  presets?: readonly DateRangePreset[];
  /** 可选最小允许日期（YYYY-MM-DD，含当天）。 */
  minDate?: string;
  /** 可选最大允许日期（YYYY-MM-DD，含当天）。 */
  maxDate?: string;
  /** 自定义禁用日期判断函数。 */
  disabledDate?: (date: string) => boolean;
  /** 每周起始日：0 为周日，1 为周一。 */
  weekStartsOn?: 0 | 1;
  /** 开始日期占位文案；未传时读取 ConfigProvider 语言包。 */
  startPlaceholder?: string;
  /** 结束日期占位文案；未传时读取 ConfigProvider 语言包。 */
  endPlaceholder?: string;
  /** 启用一键清空按钮。 */
  clearable?: boolean;
  /** 独立使用时的可访问名称；FormField 内自动关联。 */
  label?: string;
  /** 禁用区间选择器。 */
  disabled?: boolean;
  /** 触发器表面样式。 */
  surface?: FieldSurface;
  /** 触发器自定义 id；FormField 内自动继承。 */
  id?: string;
  /** 附加类名。 */
  className?: string;
}

export function DateRangePicker({
  value,
  defaultValue = null,
  onValueChange,
  presets,
  minDate,
  maxDate,
  disabledDate,
  weekStartsOn = 1,
  startPlaceholder,
  endPlaceholder,
  clearable = true,
  label,
  disabled: disabledProp,
  surface = 'outline',
  id,
  className = '',
}: DateRangePickerProps) {
  const field = useFieldContext();
  const disabled = resolveSelectionDisabled(disabledProp, useFormContext());
  const { locale } = useRadishConfig();
  const [open, setOpen] = useState(false);
  const [uncontrolled, setUncontrolled] = useState<DateRange | null>(defaultValue);
  const [draftStart, setDraftStart] = useState<string | null>(null);
  const [hoverDate, setHoverDate] = useState<string | null>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const panelsRef = useRef<HTMLDivElement>(null);
  const pendingFocusRef = useRef<string | null>(null);

  const isControlled = value !== undefined;
  const currentRange = isControlled ? value : uncontrolled;
  const today = useMemo(() => todayIsoDate(), []);
  const anchor = parseIsoDate(currentRange?.[0]) ?? parseIsoDate(today)!;
  const [leftYear, setLeftYear] = useState(anchor.year);
  const [leftMonth, setLeftMonth] = useState(anchor.month);
  const [focusedDate, setFocusedDate] = useState<string>(currentRange?.[0] ?? today);
  const right = useMemo(() => addMonths(leftYear, leftMonth, 1), [leftYear, leftMonth]);

  useEffect(() => {
    if (!open) {
      setDraftStart(null);
      setHoverDate(null);
      return;
    }
    const parsed = parseIsoDate(currentRange?.[0]);
    if (parsed) {
      setLeftYear(parsed.year);
      setLeftMonth(parsed.month);
      setFocusedDate(currentRange![0]);
    } else {
      setFocusedDate(today);
    }
  }, [open, currentRange, today]);

  useEffect(() => {
    if (!open || !pendingFocusRef.current) return;
    const target = pendingFocusRef.current;
    pendingFocusRef.current = null;
    const cell = panelsRef.current?.querySelector<HTMLButtonElement>(`[data-date="${target}"]:not([data-outside])`)
      ?? panelsRef.current?.querySelector<HTMLButtonElement>(`[data-date="${target}"]`);
    cell?.focus();
  }, [open, leftYear, leftMonth, focusedDate]);

  function commitRange(next: DateRange | null) {
    if (!isControlled) setUncontrolled(next);
    onValueChange?.(next);
  }

  function handleSelectDate(iso: string) {
    if (!draftStart) {
      setDraftStart(iso);
      setHoverDate(iso);
      return;
    }
    const ordered: DateRange = orderDateRange(draftStart, iso);
    commitRange(ordered);
    setDraftStart(null);
    setHoverDate(null);
    setOpen(false);
  }

  function stepMonths(delta: number) {
    const next = addMonths(leftYear, leftMonth, delta);
    setLeftYear(next.year);
    setLeftMonth(next.month);
  }

  function handleGridKeyDown(event: KeyboardEvent<HTMLButtonElement>, cell: CalendarCell) {
    const nextIso = stepCalendarGridDate(cell.iso, event.key, event.shiftKey, weekStartsOn);
    if (!nextIso) return;
    const parsed = parseIsoDate(nextIso);
    if (!parsed) return;
    event.preventDefault();
    const targetYm = parsed.year * 12 + parsed.month;
    const leftYm = leftYear * 12 + leftMonth;
    const rightYm = right.year * 12 + right.month;
    if (targetYm < leftYm) {
      setLeftYear(parsed.year);
      setLeftMonth(parsed.month);
    } else if (targetYm > rightYm) {
      const shifted = addMonths(parsed.year, parsed.month, -1);
      setLeftYear(shifted.year);
      setLeftMonth(shifted.month);
    }
    setFocusedDate(nextIso);
    if (draftStart) setHoverDate(nextIso);
    pendingFocusRef.current = nextIso;
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled || event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
    }
  }

  const activeStart = draftStart ?? currentRange?.[0] ?? null;
  const activeEnd = draftStart ? (hoverDate ?? draftStart) : (currentRange?.[1] ?? null);
  const resolvedStartPlaceholder = startPlaceholder ?? locale.datePicker.startPlaceholder;
  const resolvedEndPlaceholder = endPlaceholder ?? locale.datePicker.endPlaceholder;

  return <PopoverPrimitive.Root open={disabled ? false : open} onOpenChange={next => { if (!disabled) setOpen(next); }}>
    <PopoverPrimitive.Trigger asChild>
      <div
        ref={triggerRef}
        id={id ?? field?.id}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-disabled={disabled || undefined}
        aria-label={label}
        aria-labelledby={!label ? field?.labelId : undefined}
        aria-describedby={field?.describedBy}
        aria-invalid={field?.invalid || undefined}
        data-surface={surface}
        data-disabled={disabled || undefined}
        data-state={open ? 'open' : 'closed'}
        className={`rd-picker__trigger rd-range-picker__trigger ${className}`.trim()}
        onKeyDown={handleTriggerKeyDown}>
        <span className="rd-picker__icon" aria-hidden="true"><CalendarIcon size={15} /></span>
        <span className="rd-range-picker__segments">
          <span className={currentRange ? 'rd-picker__value' : 'rd-combobox__placeholder'}>
            {currentRange ? currentRange[0] : resolvedStartPlaceholder}
          </span>
          <span className="rd-range-picker__sep" aria-hidden="true">→</span>
          <span className={currentRange ? 'rd-picker__value' : 'rd-combobox__placeholder'}>
            {currentRange ? currentRange[1] : resolvedEndPlaceholder}
          </span>
        </span>
        {clearable && currentRange && !disabled && (
          <button
            type="button"
            className="rd-input-group__clear"
            aria-label={locale.common.clear}
            onPointerDown={event => event.stopPropagation()}
            onClick={event => {
              event.stopPropagation();
              commitRange(null);
              triggerRef.current?.focus();
            }}>
            <XIcon size={14} />
          </button>
        )}
      </div>
    </PopoverPrimitive.Trigger>
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        className="rd-popover rd-range-picker__popover"
        align="start"
        sideOffset={6}
        collisionPadding={12}
        onCloseAutoFocus={event => {
          const active = document.activeElement;
          const content = event.currentTarget instanceof Node ? event.currentTarget : null;
          if (active && active !== document.body && active !== triggerRef.current && (!content || !content.contains(active))) {
            event.preventDefault();
            return;
          }
          if (triggerRef.current?.isConnected) {
            event.preventDefault();
            triggerRef.current.focus({ preventScroll: true });
          }
        }}>
        <div className="rd-range-picker__body">
          {presets && presets.length > 0 && (
            <div className="rd-range-picker__presets" role="group" aria-label={label ?? locale.datePicker.placeholder}>
              {presets.map(preset => {
                const isActive = Boolean(currentRange && currentRange[0] === preset.value[0] && currentRange[1] === preset.value[1]);
                return <button
                  key={preset.label}
                  type="button"
                  data-selected={isActive ? '' : undefined}
                  className="rd-range-picker__preset"
                  onClick={() => {
                    commitRange(orderDateRange(preset.value[0], preset.value[1]));
                    setOpen(false);
                  }}>
                  {preset.label}
                </button>;
              })}
            </div>
          )}
          <div ref={panelsRef} className="rd-range-picker__panels">
            <div className="rd-range-picker__pane">
              <div className="rd-calendar__header">
                <div className="rd-calendar__nav">
                  <button type="button" className="rd-calendar__nav-btn" aria-label={locale.datePicker.prevYear} onClick={() => setLeftYear(y => y - 1)}>
                    <ChevronsLeftIcon size={15} />
                  </button>
                  <button type="button" className="rd-calendar__nav-btn" aria-label={locale.datePicker.prevMonth} onClick={() => stepMonths(-1)}>
                    <ChevronLeftIcon size={15} />
                  </button>
                </div>
                <span className="rd-calendar__title-static">{formatMonthYearHeader(leftYear, leftMonth, locale.code)}</span>
                <div className="rd-calendar__nav rd-range-picker__mobile-next">
                  <button type="button" className="rd-calendar__nav-btn" aria-label={locale.datePicker.nextMonth} onClick={() => stepMonths(1)}>
                    <ChevronRightIcon size={15} />
                  </button>
                  <button type="button" className="rd-calendar__nav-btn" aria-label={locale.datePicker.nextYear} onClick={() => setLeftYear(y => y + 1)}>
                    <ChevronsRightIcon size={15} />
                  </button>
                </div>
              </div>
              <CalendarMonthGrid
                year={leftYear}
                month={leftMonth}
                weekStartsOn={weekStartsOn}
                localeCode={locale.code}
                rangeStart={activeStart}
                rangeEnd={activeEnd}
                focusedDate={focusedDate}
                minDate={minDate}
                maxDate={maxDate}
                disabledDate={disabledDate}
                onSelectDate={handleSelectDate}
                onHoverDate={iso => { if (draftStart) setHoverDate(iso); }}
                onFocusDate={setFocusedDate}
                onGridKeyDown={handleGridKeyDown}
              />
            </div>

            <div className="rd-range-picker__pane rd-range-picker__pane--second">
              <div className="rd-calendar__header">
                <span className="rd-calendar__nav" aria-hidden="true" />
                <span className="rd-calendar__title-static">{formatMonthYearHeader(right.year, right.month, locale.code)}</span>
                <div className="rd-calendar__nav">
                  <button type="button" className="rd-calendar__nav-btn" aria-label={locale.datePicker.nextMonth} onClick={() => stepMonths(1)}>
                    <ChevronRightIcon size={15} />
                  </button>
                  <button type="button" className="rd-calendar__nav-btn" aria-label={locale.datePicker.nextYear} onClick={() => setLeftYear(y => y + 1)}>
                    <ChevronsRightIcon size={15} />
                  </button>
                </div>
              </div>
              <CalendarMonthGrid
                year={right.year}
                month={right.month}
                weekStartsOn={weekStartsOn}
                localeCode={locale.code}
                rangeStart={activeStart}
                rangeEnd={activeEnd}
                focusedDate={focusedDate}
                minDate={minDate}
                maxDate={maxDate}
                disabledDate={disabledDate}
                onSelectDate={handleSelectDate}
                onHoverDate={iso => { if (draftStart) setHoverDate(iso); }}
                onFocusDate={setFocusedDate}
                onGridKeyDown={handleGridKeyDown}
              />
            </div>
          </div>
        </div>
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  </PopoverPrimitive.Root>;
}
