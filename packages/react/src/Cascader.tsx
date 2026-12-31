import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import {
  buildCascaderColumns,
  resolveInitialCascaderState,
  resolveOptionChain,
  stepCascaderKeyboard,
} from './cascaderLogic';
import { useRadishConfig } from './ConfigProvider';
import { useFieldContext, useFormContext, type FieldSurface } from './Fields';
import { resolveSelectionDisabled } from './formControlLogic';
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, XIcon } from './Icons';

export interface CascaderOption {
  /** 节点提交值。 */
  value: string;
  /** 节点展示文案。 */
  label: string;
  /** 子级选项列表；无子级时视为叶节点。 */
  children?: readonly CascaderOption[];
  /** 禁用该节点。 */
  disabled?: boolean;
}

export interface CascaderProps {
  /** 受控已选路径值数组；与 defaultValue 二选一。 */
  value?: readonly string[];
  /** 非受控初始路径值数组。 */
  defaultValue?: readonly string[];
  /** 路径变更回调，同时回传完整节点链。 */
  onValueChange?: (value: string[], selectedOptions: CascaderOption[]) => void;
  /** 树形级联选项。 */
  options: readonly CascaderOption[];
  /** 展开子级方式：click 点击展开或 hover 悬停展开。 */
  expandTrigger?: 'click' | 'hover';
  /** 允许点击任意非叶父级即刻更新选中值。 */
  changeOnSelect?: boolean;
  /** 触发器路径拼接分隔符。 */
  separator?: string;
  /** 自定义触发器中选中路径的展示内容。 */
  displayRender?: (labels: string[], selectedOptions: CascaderOption[]) => ReactNode;
  /** 未选中时的占位文案；未传时读取 ConfigProvider 语言包。 */
  placeholder?: string;
  /** 无可选项时的空态文案；未传时读取 ConfigProvider 语言包。 */
  emptyText?: string;
  /** 启用一键清空按钮。 */
  clearable?: boolean;
  /** 独立使用时提供可访问名称；FormField 内自动关联。 */
  label?: string;
  /** 禁用级联选择器。 */
  disabled?: boolean;
  /** 触发器表面样式：outline 默认描边，filled 柔底。 */
  surface?: FieldSurface;
  /** 触发器自定义 id；在 FormField 内自动继承。 */
  id?: string;
  /** 附加类名。 */
  className?: string;
}

export function Cascader({
  value,
  defaultValue = [],
  onValueChange,
  options,
  expandTrigger = 'click',
  changeOnSelect = false,
  separator = ' / ',
  displayRender,
  placeholder,
  emptyText,
  clearable = true,
  label,
  disabled: disabledProp,
  surface = 'outline',
  id,
  className = '',
}: CascaderProps) {
  const field = useFieldContext();
  const disabled = resolveSelectionDisabled(disabledProp, useFormContext());
  const { locale } = useRadishConfig();
  const [open, setOpen] = useState(false);
  const [uncontrolled, setUncontrolled] = useState<string[]>(() => [...defaultValue]);
  const [activePath, setActivePath] = useState<string[]>([]);
  const [focusColumn, setFocusColumn] = useState(0);
  const triggerRef = useRef<HTMLDivElement>(null);
  const panelsRef = useRef<HTMLDivElement>(null);

  const isControlled = value !== undefined;
  const selectedPath = isControlled ? value : uncontrolled;
  const selectedChain = useMemo(() => resolveOptionChain(options, selectedPath), [options, selectedPath]);
  const columns = useMemo(() => buildCascaderColumns(options, activePath), [options, activePath]);

  const resolvedPlaceholder = placeholder ?? locale.cascader.placeholder;
  const resolvedEmpty = emptyText ?? locale.cascader.empty;

  useEffect(() => {
    if (!open) return;
    const initial = resolveInitialCascaderState(options, selectedPath);
    setActivePath(initial.activePath);
    setFocusColumn(initial.focusColumn);
  }, [open, selectedPath, options]);

  function commitPath(nextPath: string[], closeAfter: boolean) {
    const chain = resolveOptionChain(options, nextPath);
    if (!isControlled) setUncontrolled(nextPath);
    onValueChange?.(nextPath, chain);
    if (closeAfter) setOpen(false);
  }

  function handleOptionActivate(colIndex: number, option: CascaderOption, fromHover = false) {
    if (option.disabled) return;
    const nextPath = [...activePath.slice(0, colIndex), option.value];
    setActivePath(nextPath);
    setFocusColumn(colIndex);
    const hasChildren = Boolean(option.children && option.children.length > 0);
    if (fromHover) return;
    if (!hasChildren) {
      commitPath(nextPath, true);
    } else if (changeOnSelect) {
      commitPath(nextPath, false);
    }
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      const col = columns[focusColumn];
      const activeOpt = col?.find(item => item.value === activePath[focusColumn] && !item.disabled);
      if (activeOpt) {
        event.preventDefault();
        handleOptionActivate(focusColumn, activeOpt, false);
      }
      return;
    }
    const next = stepCascaderKeyboard(columns, activePath, focusColumn, event.key);
    if (!next) return;
    event.preventDefault();
    setActivePath(next.activePath);
    setFocusColumn(next.focusColumn);
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled || event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
    }
  }

  const displayLabels = selectedChain.map(item => item.label);
  const displayNode = selectedChain.length > 0
    ? (displayRender ? displayRender(displayLabels, selectedChain) : displayLabels.join(separator))
    : null;

  return <PopoverPrimitive.Root open={disabled ? false : open} onOpenChange={next => { if (!disabled) setOpen(next); }}>
    <PopoverPrimitive.Trigger asChild>
      <div
        ref={triggerRef}
        id={id ?? field?.id}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-disabled={disabled || undefined}
        aria-label={label}
        aria-labelledby={!label ? field?.labelId : undefined}
        aria-describedby={field?.describedBy}
        aria-invalid={field?.invalid || undefined}
        data-surface={surface}
        data-disabled={disabled || undefined}
        data-state={open ? 'open' : 'closed'}
        className={`rd-cascader__trigger ${className}`.trim()}
        onKeyDown={handleTriggerKeyDown}>
        <span className={displayNode ? 'rd-cascader__value' : 'rd-combobox__placeholder'}>
          {displayNode ?? resolvedPlaceholder}
        </span>
        <div className="rd-multiselect__controls">
          {clearable && selectedPath.length > 0 && !disabled && (
            <button
              type="button"
              className="rd-input-group__clear"
              aria-label={locale.common.clear}
              onPointerDown={event => event.stopPropagation()}
              onClick={event => {
                event.stopPropagation();
                commitPath([], false);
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
        className="rd-popover rd-cascader__content"
        align="start"
        sideOffset={6}
        collisionPadding={12}
        onOpenAutoFocus={event => {
          event.preventDefault();
          panelsRef.current?.focus({ preventScroll: true });
        }}
        onCloseAutoFocus={event => {
          if (triggerRef.current?.isConnected) {
            event.preventDefault();
            triggerRef.current.focus({ preventScroll: true });
          }
        }}>
        <div
          ref={panelsRef}
          className="rd-cascader__menus"
          tabIndex={0}
          aria-label={label ?? resolvedPlaceholder}
          onKeyDown={handleMenuKeyDown}>
          {options.length === 0 ? (
            <div className="rd-command__empty" role="status">{resolvedEmpty}</div>
          ) : columns.map((column, colIndex) => (
            <ul key={colIndex} className="rd-cascader__column" role="menu">
              {column.map(option => {
                const hasChildren = Boolean(option.children && option.children.length > 0);
                const isActive = activePath[colIndex] === option.value;
                const isFocused = isActive && focusColumn === colIndex;
                const isSelectedLeaf = !hasChildren && selectedPath[colIndex] === option.value &&
                  selectedPath.slice(0, colIndex).every((seg, idx) => seg === activePath[idx]);
                return <li key={option.value} role="none">
                  <button
                    type="button"
                    role="menuitemradio"
                    tabIndex={-1}
                    aria-checked={isSelectedLeaf || (changeOnSelect && selectedPath[colIndex] === option.value && selectedPath.length === colIndex + 1)}
                    aria-expanded={hasChildren ? isActive : undefined}
                    aria-disabled={option.disabled || undefined}
                    disabled={option.disabled}
                    data-active={isActive ? '' : undefined}
                    data-highlighted={isFocused ? '' : undefined}
                    data-selected={isSelectedLeaf ? '' : undefined}
                    className="rd-cascader__option"
                    onMouseEnter={() => {
                      if (expandTrigger === 'hover' && hasChildren && !option.disabled) {
                        handleOptionActivate(colIndex, option, true);
                      }
                    }}
                    onClick={() => handleOptionActivate(colIndex, option, false)}>
                    <span className="rd-cascader__option-label">{option.label}</span>
                    {hasChildren
                      ? <ChevronRightIcon className="rd-cascader__arrow" size={14} />
                      : isSelectedLeaf
                        ? <CheckIcon className="rd-command__check" size={14} />
                        : null}
                  </button>
                </li>;
              })}
            </ul>
          ))}
        </div>
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  </PopoverPrimitive.Root>;
}
