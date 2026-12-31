import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import { Calendar } from './Calendar';
import { useRadishConfig } from './ConfigProvider';
import { isDateDisabled, parseIsoDate, parseManualDateInput } from './dateUtils';
import { useFieldContext, useFormContext, type FieldSurface } from './Fields';
import { resolveFormControlState } from './formControlLogic';
import { CalendarIcon, XIcon } from './Icons';

export interface DatePickerProps {
  /** 受控选中日期（ISO 格式 YYYY-MM-DD）；null 表示未选。 */
  value?: string | null;
  /** 非受控初始选中日期（YYYY-MM-DD）。 */
  defaultValue?: string | null;
  /** 日期变化回调；清空时回传 null。 */
  onValueChange?: (value: string | null) => void;
  /** 可选最小允许日期（YYYY-MM-DD，含当天）。 */
  minDate?: string;
  /** 可选最大允许日期（YYYY-MM-DD，含当天）。 */
  maxDate?: string;
  /** 自定义禁用日期判断函数。 */
  disabledDate?: (date: string) => boolean;
  /** 每周起始日：0 为周日，1 为周一。 */
  weekStartsOn?: 0 | 1;
  /** 是否在日历底部显示「今天」快捷按钮。 */
  showToday?: boolean;
  /** 自定义触发器中已选日期的显示格式（默认 YYYY-MM-DD）。 */
  formatDate?: (value: string, locale: string) => string;
  /** 允许直接在触发器内键入日期文本（支持 YYYY-MM-DD、YYYY/M/D、YYYY.M.D、YYYYMMDD），按 Enter 或失焦校验提交，非法或禁用值自动回退。 */
  allowInput?: boolean;
  /** 自定义手输日期解析函数，返回 ISO YYYY-MM-DD 字符串或 null；未传时使用内置解析器。 */
  parseDate?: (text: string) => string | null;
  /** 未选择时的占位文案；未传时读取 ConfigProvider 语言包。 */
  placeholder?: string;
  /** 启用一键清空按钮。 */
  clearable?: boolean;
  /** 独立使用时的可访问名称；FormField 内自动关联。 */
  label?: string;
  /** 禁用日期选择器；未传时继承外层 Form 的 disabled。 */
  disabled?: boolean;
  /** 只读模式；保留聚焦与文本复制，阻止编辑、清空与打开日历；未传时继承外层 Form 的 readOnly。 */
  readOnly?: boolean;
  /** 触发器表面样式。 */
  surface?: FieldSurface;
  /** 触发器自定义 id；FormField 内自动继承。 */
  id?: string;
  /** 附加类名。 */
  className?: string;
}

export function DatePicker({
  value,
  defaultValue = null,
  onValueChange,
  minDate,
  maxDate,
  disabledDate,
  weekStartsOn = 1,
  showToday = true,
  formatDate,
  allowInput = false,
  parseDate,
  placeholder,
  clearable = true,
  label,
  disabled: disabledProp,
  readOnly: readOnlyProp,
  surface = 'outline',
  id,
  className = '',
}: DatePickerProps) {
  const field = useFieldContext();
  const form = useFormContext();
  const { disabled, readOnly, locked } = resolveFormControlState({ disabled: disabledProp, readOnly: readOnlyProp }, form);
  const { locale } = useRadishConfig();
  const [open, setOpen] = useState(false);
  const [uncontrolled, setUncontrolled] = useState<string | null>(defaultValue);
  const triggerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : uncontrolled;
  const resolvedPlaceholder = placeholder ?? locale.datePicker.placeholder;
  const displayText = currentValue
    ? (formatDate ? formatDate(currentValue, locale.code) : currentValue)
    : null;
  const [draft, setDraft] = useState(() => displayText ?? '');

  useEffect(() => {
    setDraft(displayText ?? '');
  }, [displayText]);

  function commit(next: string | null) {
    if (!isControlled) setUncontrolled(next);
    onValueChange?.(next);
  }

  function commitDraft() {
    if (locked) return;
    const trimmed = draft.trim();
    const committedDisplay = displayText ?? '';
    if (trimmed === committedDisplay) return;
    if (!trimmed) {
      if (clearable) {
        commit(null);
        setDraft('');
      } else {
        setDraft(committedDisplay);
      }
      return;
    }
    const parsed = parseDate ? parseDate(trimmed) : parseManualDateInput(trimmed);
    if (parsed && parseIsoDate(parsed) && !isDateDisabled(parsed, minDate, maxDate, disabledDate)) {
      commit(parsed);
      setDraft(formatDate ? formatDate(parsed, locale.code) : parsed);
      setOpen(false);
    } else {
      setDraft(committedDisplay);
    }
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (locked || event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
    }
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Enter') {
      if (locked) return;
      event.preventDefault();
      commitDraft();
    } else if (event.key === 'Escape') {
      setDraft(displayText ?? '');
      if (open) {
        event.preventDefault();
        setOpen(false);
      }
    } else if (event.key === 'ArrowDown' && !locked) {
      event.preventDefault();
      setOpen(true);
    }
  }

  const returnFocusTarget = () => {
    const target = allowInput ? inputRef.current : triggerRef.current;
    if (target?.isConnected) target.focus({ preventScroll: true });
  };

  return <PopoverPrimitive.Root open={locked ? false : open} onOpenChange={next => { if (!locked) setOpen(next); }}>
    {allowInput ? (
      <PopoverPrimitive.Anchor asChild>
        <div
          ref={triggerRef}
          data-surface={surface}
          data-disabled={disabled || undefined}
          data-readonly={readOnly || undefined}
          data-state={open ? 'open' : 'closed'}
          aria-invalid={field?.invalid || undefined}
          className={`rd-picker__trigger rd-picker__trigger--editable ${className}`.trim()}>
          <input
            ref={inputRef}
            id={id ?? field?.id}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            role="combobox"
            aria-expanded={open}
            aria-haspopup="dialog"
            aria-label={label}
            aria-labelledby={!label ? field?.labelId : undefined}
            aria-describedby={field?.describedBy}
            aria-invalid={field?.invalid || undefined}
            disabled={disabled}
            readOnly={readOnly}
            value={draft}
            placeholder={resolvedPlaceholder}
            className="rd-picker__input"
            onChange={event => setDraft(event.target.value)}
            onBlur={() => commitDraft()}
            onKeyDown={handleInputKeyDown}
          />
          {clearable && currentValue && !locked && (
            <button
              type="button"
              className="rd-input-group__clear"
              aria-label={locale.common.clear}
              onPointerDown={event => event.preventDefault()}
              onClick={event => {
                event.stopPropagation();
                commit(null);
                setDraft('');
                inputRef.current?.focus();
              }}>
              <XIcon size={14} />
            </button>
          )}
          <PopoverPrimitive.Trigger asChild>
            <button
              type="button"
              className="rd-picker__toggle"
              disabled={locked}
              aria-label={locale.datePicker.openCalendar}>
              <CalendarIcon size={15} />
            </button>
          </PopoverPrimitive.Trigger>
        </div>
      </PopoverPrimitive.Anchor>
    ) : (
      <PopoverPrimitive.Trigger asChild>
        <div
          ref={triggerRef}
          id={id ?? field?.id}
          role="combobox"
          tabIndex={disabled ? -1 : 0}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-disabled={disabled || undefined}
          aria-readonly={readOnly || undefined}
          aria-label={label}
          aria-labelledby={!label ? field?.labelId : undefined}
          aria-describedby={field?.describedBy}
          aria-invalid={field?.invalid || undefined}
          data-surface={surface}
          data-disabled={disabled || undefined}
          data-readonly={readOnly || undefined}
          data-state={open ? 'open' : 'closed'}
          className={`rd-picker__trigger ${className}`.trim()}
          onKeyDown={handleTriggerKeyDown}>
          <span className="rd-picker__icon" aria-hidden="true"><CalendarIcon size={15} /></span>
          <span className={displayText ? 'rd-picker__value' : 'rd-combobox__placeholder'}>
            {displayText ?? resolvedPlaceholder}
          </span>
          {clearable && currentValue && !locked && (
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
    )}
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        className="rd-popover rd-picker__popover"
        align="start"
        sideOffset={6}
        collisionPadding={12}
        onCloseAutoFocus={event => {
          event.preventDefault();
          returnFocusTarget();
        }}>
        <Calendar
          value={currentValue}
          minDate={minDate}
          maxDate={maxDate}
          disabledDate={disabledDate}
          weekStartsOn={weekStartsOn}
          showToday={showToday}
          label={label ?? resolvedPlaceholder}
          className="rd-calendar--embedded"
          onValueChange={next => {
            commit(next);
            setOpen(false);
          }}
        />
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  </PopoverPrimitive.Root>;
}
