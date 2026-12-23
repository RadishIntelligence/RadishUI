import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import { Button } from './Button';
import { useRadishConfig } from './ConfigProvider';
import { formatTimeString, pad2, parseTimeString } from './dateUtils';
import { useFieldContext, type FieldSurface } from './Fields';
import { ClockIcon, XIcon } from './Icons';

export interface TimePickerProps {
  /** 受控时间值（HH:mm 或 HH:mm:ss）；null 表示未选。 */
  value?: string | null;
  /** 非受控初始时间值。 */
  defaultValue?: string | null;
  /** 时间变化回调；清空时回传 null。 */
  onValueChange?: (value: string | null) => void;
  /** 是否显示秒选择列；默认 false（HH:mm）。 */
  showSeconds?: boolean;
  /** 小时步长。 */
  hourStep?: number;
  /** 分钟步长。 */
  minuteStep?: number;
  /** 秒步长。 */
  secondStep?: number;
  /** 是否在底部显示「此刻」快捷按钮。 */
  showNow?: boolean;
  /** 未选择时的占位文案；未传时读取 ConfigProvider 语言包。 */
  placeholder?: string;
  /** 启用一键清空按钮。 */
  clearable?: boolean;
  /** 独立使用时的可访问名称；FormField 内自动关联。 */
  label?: string;
  /** 禁用时间选择器。 */
  disabled?: boolean;
  /** 触发器表面样式。 */
  surface?: FieldSurface;
  /** 触发器自定义 id；FormField 内自动继承。 */
  id?: string;
  /** 附加类名。 */
  className?: string;
}

function buildStepList(max: number, step: number): number[] {
  const safeStep = Math.max(1, Math.floor(step));
  const result: number[] = [];
  for (let i = 0; i < max; i += safeStep) result.push(i);
  return result;
}

export function TimePicker({
  value,
  defaultValue = null,
  onValueChange,
  showSeconds = false,
  hourStep = 1,
  minuteStep = 1,
  secondStep = 1,
  showNow = true,
  placeholder,
  clearable = true,
  label,
  disabled = false,
  surface = 'outline',
  id,
  className = '',
}: TimePickerProps) {
  const field = useFieldContext();
  const { locale } = useRadishConfig();
  const [open, setOpen] = useState(false);
  const [uncontrolled, setUncontrolled] = useState<string | null>(defaultValue);
  const triggerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : uncontrolled;
  const parsed = useMemo(() => parseTimeString(currentValue), [currentValue]);

  const hours = useMemo(() => buildStepList(24, hourStep), [hourStep]);
  const minutes = useMemo(() => buildStepList(60, minuteStep), [minuteStep]);
  const seconds = useMemo(() => buildStepList(60, secondStep), [secondStep]);

  const selectedHour = parsed?.hour ?? hours[0] ?? 0;
  const selectedMinute = parsed?.minute ?? minutes[0] ?? 0;
  const selectedSecond = parsed?.second ?? seconds[0] ?? 0;

  useEffect(() => {
    if (!open) return;
    queueMicrotask(() => {
      panelRef.current?.querySelectorAll<HTMLElement>('[data-selected]').forEach(el => {
        el.scrollIntoView({ block: 'nearest' });
      });
    });
  }, [open]);

  function commit(next: string | null) {
    if (!isControlled) setUncontrolled(next);
    onValueChange?.(next);
  }

  function updateUnit(unit: 'hour' | 'minute' | 'second', nextVal: number) {
    const h = unit === 'hour' ? nextVal : (parsed ? parsed.hour : hours[0] ?? 0);
    const m = unit === 'minute' ? nextVal : (parsed ? parsed.minute : minutes[0] ?? 0);
    const s = unit === 'second' ? nextVal : (parsed ? parsed.second : seconds[0] ?? 0);
    commit(formatTimeString(h, m, s, showSeconds));
  }

  function handleNow() {
    const now = new Date();
    const nearest = (list: number[], target: number) => list.reduce((best, cur) => (Math.abs(cur - target) < Math.abs(best - target) ? cur : best), list[0] ?? 0);
    commit(formatTimeString(
      nearest(hours, now.getHours()),
      nearest(minutes, now.getMinutes()),
      nearest(seconds, now.getSeconds()),
      showSeconds,
    ));
    setOpen(false);
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled || event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
    }
  }

  function handleColumnKeyDown(event: KeyboardEvent<HTMLButtonElement>, list: number[], current: number, unit: 'hour' | 'minute' | 'second') {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const idx = list.indexOf(current);
      const nextIdx = idx === -1 ? 0 : (idx + (event.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length;
      const nextVal = list[nextIdx];
      updateUnit(unit, nextVal);
      const col = event.currentTarget.closest('.rd-time-picker__column');
      col?.querySelector<HTMLButtonElement>(`[data-unit-value="${nextVal}"]`)?.focus();
    }
  }

  const resolvedPlaceholder = placeholder ?? locale.timePicker.placeholder;

  const columns: { unit: 'hour' | 'minute' | 'second'; title: string; list: number[]; active: number }[] = [
    { unit: 'hour', title: locale.timePicker.hour, list: hours, active: selectedHour },
    { unit: 'minute', title: locale.timePicker.minute, list: minutes, active: selectedMinute },
    ...(showSeconds ? [{ unit: 'second' as const, title: locale.timePicker.second, list: seconds, active: selectedSecond }] : []),
  ];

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
        className={`rd-picker__trigger ${className}`.trim()}
        onKeyDown={handleTriggerKeyDown}>
        <span className="rd-picker__icon" aria-hidden="true"><ClockIcon size={15} /></span>
        <span className={currentValue ? 'rd-picker__value' : 'rd-combobox__placeholder'}>
          {currentValue ?? resolvedPlaceholder}
        </span>
        {clearable && currentValue && !disabled && (
          <button
            type="button"
            className="rd-input-group__clear"
            aria-label={locale.common.clear}
            onPointerDown={event => event.stopPropagation()}
            onClick={event => {
              event.stopPropagation();
              commit(null);
              triggerRef.current?.focus();
            }}>
            <XIcon size={14} />
          </button>
        )}
      </div>
    </PopoverPrimitive.Trigger>
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        ref={panelRef}
        className="rd-popover rd-time-picker__popover"
        align="start"
        sideOffset={6}
        collisionPadding={12}
        aria-label={label ?? resolvedPlaceholder}
        onCloseAutoFocus={event => {
          if (triggerRef.current?.isConnected) {
            event.preventDefault();
            triggerRef.current.focus({ preventScroll: true });
          }
        }}>
        <div className="rd-time-picker__columns">
          {columns.map(col => (
            <div key={col.unit} className="rd-time-picker__column" role="listbox" aria-label={col.title}>
              <div className="rd-time-picker__col-title" aria-hidden="true">{col.title}</div>
              <div className="rd-time-picker__col-list">
                {col.list.map(num => {
                  const isSelected = Boolean(parsed) && col.active === num;
                  return <button
                    key={num}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-unit-value={num}
                    data-selected={isSelected ? '' : undefined}
                    className="rd-time-picker__cell"
                    onClick={() => updateUnit(col.unit, num)}
                    onKeyDown={event => handleColumnKeyDown(event, col.list, num, col.unit)}>
                    {pad2(num)}
                  </button>;
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="rd-time-picker__footer">
          {showNow
            ? <button type="button" className="rd-calendar__today-btn" onClick={handleNow}>{locale.timePicker.now}</button>
            : <span />}
          <Button size="sm" onClick={() => setOpen(false)}>{locale.timePicker.confirm}</Button>
        </div>
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  </PopoverPrimitive.Root>;
}
