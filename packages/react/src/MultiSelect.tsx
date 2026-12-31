import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import { SearchableList } from './Command';
import { useRadishConfig } from './ConfigProvider';
import { useFieldContext, useFormContext, type FieldSurface } from './Fields';
import { resolveSelectionDisabled } from './formControlLogic';
import { ChevronDownIcon, XIcon } from './Icons';

export interface MultiSelectOption {
  /** 选项提交值。 */
  value: string;
  /** 选项展示文案。 */
  label: string;
  /** 可选所属分组名；相同分组自动归类。 */
  group?: string;
  /** 可选辅助说明或副标题。 */
  description?: string;
  /** 前置图标。 */
  icon?: ReactNode;
  /** 额外搜索关键词，不直接显示但参与过滤。 */
  keywords?: readonly string[];
  /** 禁用该选项。 */
  disabled?: boolean;
}

export interface MultiSelectProps {
  /** 受控已选值列表；与 defaultValue 二选一。 */
  value?: readonly string[];
  /** 非受控初始已选值列表。 */
  defaultValue?: readonly string[];
  /** 选中列表变化时回调。 */
  onValueChange?: (value: string[]) => void;
  /** 可选项列表，支持按 group 自动分组。 */
  options: readonly MultiSelectOption[];
  /** 未选中时的占位文案；未传时读取 ConfigProvider 语言包。 */
  placeholder?: string;
  /** 浮层内搜索框占位文案；未传时读取 ConfigProvider 语言包。 */
  searchPlaceholder?: string;
  /** 无匹配选项时的空态文案；未传时读取 ConfigProvider 语言包。 */
  emptyText?: string;
  /** 触发器内最多直接展示的标签数；超出折叠为 +N 胶囊。 */
  maxTagCount?: number;
  /** 启用一键清空按钮；有已选项且可用时显示。 */
  clearable?: boolean;
  /** 清空按钮的可访问名称；未传时读取 ConfigProvider 语言包。 */
  clearLabel?: string;
  /** 独立使用时提供可访问名称；FormField 内自动关联。 */
  label?: string;
  /** 禁用选择器。 */
  disabled?: boolean;
  /** 触发器表面样式：outline 默认描边，filled 柔底。 */
  surface?: FieldSurface;
  /** 触发器自定义 id；在 FormField 内自动继承。 */
  id?: string;
  /** 附加类名。 */
  className?: string;
}

export function MultiSelect({
  value,
  defaultValue = [],
  onValueChange,
  options,
  placeholder,
  searchPlaceholder,
  emptyText,
  maxTagCount,
  clearable = true,
  clearLabel,
  label,
  disabled: disabledProp,
  surface = 'outline',
  id,
  className = '',
}: MultiSelectProps) {
  const field = useFieldContext();
  const disabled = resolveSelectionDisabled(disabledProp, useFormContext());
  const { locale } = useRadishConfig();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [uncontrolled, setUncontrolled] = useState<string[]>(() => [...defaultValue]);
  const triggerRef = useRef<HTMLDivElement>(null);

  const isControlled = value !== undefined;
  const selectedValues = isControlled ? value : uncontrolled;

  const optionMap = useMemo(() => new Map(options.map(option => [option.value, option])), [options]);
  const selectedOptions = useMemo(
    () => selectedValues.map(item => optionMap.get(item) ?? { value: item, label: item }),
    [selectedValues, optionMap],
  );
  const entries = useMemo(() => options.map(option => ({ ...option, id: option.value })), [options]);

  const resolvedPlaceholder = placeholder ?? locale.multiSelect.placeholder;
  const resolvedSearchPlaceholder = searchPlaceholder ?? locale.multiSelect.searchPlaceholder;
  const resolvedEmpty = emptyText ?? locale.multiSelect.empty;
  const resolvedClearLabel = clearLabel ?? locale.common.clear;

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  function updateValues(next: string[]) {
    if (!isControlled) setUncontrolled(next);
    onValueChange?.(next);
  }

  function toggleValue(targetValue: string) {
    if (disabled) return;
    const exists = selectedValues.includes(targetValue);
    const next = exists
      ? selectedValues.filter(item => item !== targetValue)
      : [...selectedValues, targetValue];
    updateValues(next);
  }

  function removeLastValue() {
    if (disabled || selectedValues.length === 0) return;
    updateValues(selectedValues.slice(0, -1));
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled) return;
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
    } else if (event.key === 'Backspace' && selectedValues.length > 0) {
      event.preventDefault();
      removeLastValue();
    }
  }

  const visibleChips = maxTagCount !== undefined && maxTagCount >= 0
    ? selectedOptions.slice(0, maxTagCount)
    : selectedOptions;
  const overflowCount = selectedOptions.length - visibleChips.length;

  return <PopoverPrimitive.Root open={disabled ? false : open} onOpenChange={next => { if (!disabled) setOpen(next); }}>
    <PopoverPrimitive.Trigger asChild>
      <div
        ref={triggerRef}
        id={id ?? field?.id}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-disabled={disabled || undefined}
        aria-label={label}
        aria-labelledby={!label ? field?.labelId : undefined}
        aria-describedby={field?.describedBy}
        aria-invalid={field?.invalid || undefined}
        data-surface={surface}
        data-disabled={disabled || undefined}
        data-state={open ? 'open' : 'closed'}
        className={`rd-multiselect__trigger ${className}`.trim()}
        onKeyDown={handleTriggerKeyDown}>
        <div className="rd-multiselect__values">
          {selectedOptions.length === 0
            ? <span className="rd-combobox__placeholder">{resolvedPlaceholder}</span>
            : <>
              {visibleChips.map(option => (
                <span key={option.value} className="rd-multiselect__chip">
                  <span className="rd-multiselect__chip-label">{option.label}</span>
                  {!disabled && (
                    <button
                      type="button"
                      className="rd-multiselect__chip-remove"
                      aria-label={locale.multiSelect.removeTag(option.label)}
                      onPointerDown={event => event.stopPropagation()}
                      onClick={event => {
                        event.stopPropagation();
                        toggleValue(option.value);
                      }}>
                      <XIcon size={12} />
                    </button>
                  )}
                </span>
              ))}
              {overflowCount > 0 && (
                <span className="rd-multiselect__chip rd-multiselect__overflow">+{overflowCount}</span>
              )}
            </>}
        </div>
        <div className="rd-multiselect__controls">
          {clearable && selectedValues.length > 0 && !disabled && (
            <button
              type="button"
              className="rd-input-group__clear"
              aria-label={resolvedClearLabel}
              onPointerDown={event => event.stopPropagation()}
              onClick={event => {
                event.stopPropagation();
                updateValues([]);
                triggerRef.current?.focus();
              }}>
              <XIcon size={14} />
            </button>
          )}
          <span className="rd-multiselect__chevron" aria-hidden="true"><ChevronDownIcon size={16} /></span>
        </div>
      </div>
    </PopoverPrimitive.Trigger>
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        className="rd-popover rd-combobox__content rd-multiselect__content"
        align="start"
        sideOffset={6}
        collisionPadding={12}
        onCloseAutoFocus={event => {
          if (triggerRef.current?.isConnected) {
            event.preventDefault();
            triggerRef.current.focus({ preventScroll: true });
          }
        }}>
        <SearchableList
          entries={entries}
          selectedIds={selectedValues}
          multiSelect
          label={label ?? resolvedPlaceholder}
          placeholder={resolvedSearchPlaceholder}
          emptyText={resolvedEmpty}
          query={query}
          onQueryChange={setQuery}
          onBackspaceEmpty={removeLastValue}
          autoFocus
          onSelect={entry => toggleValue(entry.value)}
        />
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  </PopoverPrimitive.Root>;
}
