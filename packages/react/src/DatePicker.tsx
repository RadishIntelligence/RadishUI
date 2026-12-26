import { useRef, useState, type KeyboardEvent } from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import { Calendar } from './Calendar';
import { useRadishConfig } from './ConfigProvider';
import { useFieldContext, type FieldSurface } from './Fields';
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
  /** 未选择时的占位文案；未传时读取 ConfigProvider 语言包。 */
  placeholder?: string;
  /** 启用一键清空按钮。 */
  clearable?: boolean;
  /** 独立使用时的可访问名称；FormField 内自动关联。 */
  label?: string;
  /** 禁用日期选择器。 */
  disabled?: boolean;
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
  placeholder,
  clearable = true,
  label,
  disabled = false,
  surface = 'outline',
  id,
  className = '',
}: DatePickerProps) {
  const field = useFieldContext();
  const { locale } = useRadishConfig();
  const [open, setOpen] = useState(false);
  const [uncontrolled, setUncontrolled] = useState<string | null>(defaultValue);
  const triggerRef = useRef<HTMLDivElement>(null);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : uncontrolled;
  const resolvedPlaceholder = placeholder ?? locale.datePicker.placeholder;
  const displayText = currentValue
    ? (formatDate ? formatDate(currentValue, locale.code) : currentValue)
    : null;

  function commit(next: string | null) {
    if (!isControlled) setUncontrolled(next);
    onValueChange?.(next);
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled || event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
    }
  }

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
        <span className="rd-picker__icon" aria-hidden="true"><CalendarIcon size={15} /></span>
        <span className={displayText ? 'rd-picker__value' : 'rd-combobox__placeholder'}>
          {displayText ?? resolvedPlaceholder}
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
        className="rd-popover rd-picker__popover"
        align="start"
        sideOffset={6}
        collisionPadding={12}
        onCloseAutoFocus={event => {
          if (triggerRef.current?.isConnected) {
            event.preventDefault();
            triggerRef.current.focus({ preventScroll: true });
          }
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
