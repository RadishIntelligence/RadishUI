import { createContext, useContext, useEffect, useId, useRef, useState, type ComponentProps, type ComponentPropsWithRef, type ComponentPropsWithoutRef, type FocusEvent, type ReactNode } from 'react';
import { Accordion as AccordionPrimitive, Switch as SwitchPrimitive, Tabs as TabsPrimitive, ToggleGroup as ToggleGroupPrimitive } from 'radix-ui';
import { useRadishConfig } from './ConfigProvider';
import { useFieldContext, useFormContext } from './Fields';
import { resolveSelectionDisabled } from './formControlLogic';
import { CheckIcon, ChevronDownIcon, PlusIcon, XIcon } from './Icons';
import { useSlidingIndicator } from './useSlidingIndicator';

interface CheckboxGroupContextValue {
  values: readonly string[];
  disabled?: boolean;
  name?: string;
  toggle: (value: string, checked: boolean) => void;
}
const CheckboxGroupContext = createContext<CheckboxGroupContextValue | undefined>(undefined);

export interface CheckboxProps extends Omit<ComponentPropsWithRef<'input'>, 'type'> {
  /** 半选态；常用于全选 / 部分选中联动。 */
  indeterminate?: boolean;
  /** 可见标签文字；无文字时必须提供可访问名称。 */
  children?: ReactNode;
}
export function Checkbox({ indeterminate = false, children, className = '', checked, disabled, name, value, onChange, ref, ...props }: CheckboxProps) {
  const group = useContext(CheckboxGroupContext);
  const form = useFormContext();
  const inputRef = useRef<HTMLInputElement>(null);
  const assignRef = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) (ref as { current: HTMLInputElement | null }).current = node;
  };
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  const inGroup = group !== undefined && typeof value === 'string';
  const resolvedChecked = inGroup ? group.values.includes(value) : checked;
  const resolvedDisabled = inGroup ? (disabled ?? group.disabled ?? false) : resolveSelectionDisabled(disabled, form);
  const resolvedName = inGroup ? (name ?? group.name) : name;

  return <label className={`rd-checkbox ${className}`.trim()} data-indeterminate={indeterminate || undefined}>
    <input
      {...props}
      ref={assignRef}
      type="checkbox"
      name={resolvedName}
      value={value}
      disabled={resolvedDisabled}
      checked={resolvedChecked}
      aria-checked={indeterminate ? 'mixed' : undefined}
      onChange={event => {
        if (inGroup) group.toggle(value, event.target.checked);
        onChange?.(event);
      }}
    />
    <span className="rd-checkbox-box" aria-hidden="true">
      {indeterminate ? <span className="rd-checkbox-dash" /> : <CheckIcon size={12} />}
    </span>
    {children && <span>{children}</span>}
  </label>;
}

export interface CheckboxOption {
  /** 选项值。 */
  value: string;
  /** 选项可见文案。 */
  label: ReactNode;
  /** 禁用该选项。 */
  disabled?: boolean;
}

export interface CheckboxGroupProps {
  /** 受控已选值列表；与 defaultValue 二选一。 */
  value?: readonly string[];
  /** 非受控初始已选值列表。 */
  defaultValue?: readonly string[];
  /** 选中列表变化时回调。 */
  onValueChange?: (value: string[]) => void;
  /** 声明式选项列表；也可通过 children 组合 Checkbox。 */
  options?: readonly CheckboxOption[];
  /** 组合式 Checkbox 子项；传入 options 时可省略。 */
  children?: ReactNode;
  /** 独立使用时的可访问名称；FormField 内自动由字段标签关联。 */
  label?: string;
  /** 表单提交字段名；传递给组内复选框。 */
  name?: string;
  /** 禁用整组复选框。 */
  disabled?: boolean;
  /** 排列方向；horizontal 用于紧凑多选。 */
  orientation?: 'vertical' | 'horizontal';
  /** 附加类名。 */
  className?: string;
  /** 组内首项或容器 id；FormField 内自动继承。 */
  id?: string;
}

export function CheckboxGroup({
  value,
  defaultValue = [],
  onValueChange,
  options,
  children,
  label,
  name,
  disabled,
  orientation = 'vertical',
  className = '',
  id: suppliedId,
}: CheckboxGroupProps) {
  const field = useFieldContext();
  const form = useFormContext();
  const resolvedDisabled = resolveSelectionDisabled(disabled, form);
  const generatedId = useId();
  const [uncontrolled, setUncontrolled] = useState<string[]>(() => [...defaultValue]);
  const isControlled = value !== undefined;
  const currentValues = isControlled ? value : uncontrolled;
  const groupId = suppliedId ?? field?.id ?? generatedId;

  function toggle(itemValue: string, checked: boolean) {
    const next = checked
      ? (currentValues.includes(itemValue) ? [...currentValues] : [...currentValues, itemValue])
      : currentValues.filter(existing => existing !== itemValue);
    if (!isControlled) setUncontrolled(next);
    onValueChange?.(next);
  }

  return <CheckboxGroupContext.Provider value={{ values: currentValues, disabled: resolvedDisabled, name, toggle }}>
    <div
      id={options ? undefined : groupId}
      role="group"
      aria-label={field ? undefined : label}
      aria-labelledby={field?.labelId}
      aria-describedby={field?.describedBy}
      aria-invalid={field?.invalid || undefined}
      className={`rd-checkbox-group ${orientation === 'horizontal' ? 'rd-checkbox-group--horizontal' : ''} ${className}`.trim()}>
      {options
        ? options.map((option, index) => (
          <Checkbox key={option.value} id={index === 0 ? groupId : undefined} value={option.value} disabled={option.disabled}>
            {option.label}
          </Checkbox>
        ))
        : children}
    </div>
  </CheckboxGroupContext.Provider>;
}

export interface SwitchProps extends ComponentProps<typeof SwitchPrimitive.Root> {}
export function Switch({ className = '', disabled, ...props }: SwitchProps) {
  const form = useFormContext();
  const resolvedDisabled = resolveSelectionDisabled(disabled, form);
  return <SwitchPrimitive.Root {...props} disabled={resolvedDisabled} className={`rd-switch ${className}`}>
    <SwitchPrimitive.Thumb className="rd-switch-thumb" />
  </SwitchPrimitive.Root>;
}

export interface TabsProps extends ComponentPropsWithoutRef<typeof TabsPrimitive.Root> {}
export function Tabs({ className = '', ...props }: TabsProps) {
  return <TabsPrimitive.Root {...props} className={`rd-tabs ${className}`} />;
}

export interface TabOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  /** 可编辑模式下是否允许关闭该标签，默认 true。 */
  closable?: boolean;
}
export interface TabsListProps {
  /** 标签组的可访问名称。 */
  label: string;
  /** 标签定义；禁用项跳过键盘移动。 */
  items: readonly TabOption[];
  /** 标签轨道尺寸；默认随站点尺度。 */
  size?: 'sm' | 'md' | 'lg';
  /** 启用可编辑模式（展示新增与关闭标签按钮）。 */
  editable?: boolean;
  /** 可编辑模式下点击新增按钮回调。 */
  onAdd?: () => void;
  /** 可编辑模式下点击关闭标签回调。 */
  onRemove?: (value: string) => void;
  /** 新增标签按钮的可访问名称；未传时读取 ConfigProvider 语言包。 */
  addLabel?: string;
  /** 关闭标签按钮的可访问名称生成函数。 */
  removeLabel?: (value: string) => string;
  /** 附加类名。 */
  className?: string;
}
export function TabsList({ label, items, size, editable = false, onAdd, onRemove, addLabel, removeLabel, className = '' }: TabsListProps) {
  const { locale } = useRadishConfig();
  // Radix focuses the trigger on pointerdown, which Chrome reports as :focus-visible.
  // Track pointer-driven focus so mouse clicks don't leave a ring that the toolbar
  // ToggleGroup does not show; keyboard focus still gets the regular ring.
  const [pointerFocus, setPointerFocus] = useState(false);
  const { containerRef, thumbRef } = useSlidingIndicator('.rd-tab', '.rd-tab[data-state="active"]', !editable && items.length > 1);
  return <TabsPrimitive.List ref={containerRef} aria-label={label} className={`rd-tabs-list ${editable ? 'rd-tabs-list--editable' : ''} ${className}`.trim()} data-size={size}
    data-pointer-focus={pointerFocus || undefined}
    onPointerDownCapture={() => setPointerFocus(true)}
    onKeyDownCapture={() => setPointerFocus(false)}
    onFocus={event => {
      const list = event.currentTarget;
      if (event.target !== list) return;
      // Radix usually forwards entry focus. After a click on a focused trigger,
      // its pointer flag can still be set when the user tabs back to the list.
      queueMicrotask(() => {
        if (list.ownerDocument.activeElement !== list || !list.matches(':focus-visible')) return;
        const trigger = list.querySelector<HTMLButtonElement>('.rd-tab[aria-selected="true"]:enabled')
          ?? list.querySelector<HTMLButtonElement>('.rd-tab[tabindex="0"]:enabled')
          ?? list.querySelector<HTMLButtonElement>('.rd-tab:enabled');
        trigger?.focus();
      });
    }}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPointerFocus(false); }}>
    {!editable && <span ref={thumbRef} className="rd-segmented-thumb" aria-hidden="true" />}
    {items.map(item => editable ? (
      <span key={item.value} className="rd-tab-editable">
        <TabsPrimitive.Trigger className="rd-tab" value={item.value} disabled={item.disabled}>{item.label}</TabsPrimitive.Trigger>
        {item.closable !== false && onRemove && !item.disabled && (
          <button
            type="button"
            className="rd-tab__close"
            aria-label={removeLabel ? removeLabel(item.value) : locale.tabs.remove(typeof item.label === 'string' ? item.label : item.value)}
            onClick={() => onRemove(item.value)}>
            <XIcon size={12} />
          </button>
        )}
      </span>
    ) : (
      <TabsPrimitive.Trigger key={item.value} className="rd-tab" value={item.value} disabled={item.disabled}>{item.label}</TabsPrimitive.Trigger>
    ))}
    {editable && onAdd && (
      <button type="button" className="rd-tab__add" aria-label={addLabel ?? locale.tabs.add} onClick={onAdd}>
        <PlusIcon size={14} />
      </button>
    )}
  </TabsPrimitive.List>;
}

export interface TabsContentProps extends ComponentPropsWithoutRef<typeof TabsPrimitive.Content> {}
export function TabsContent({ className = '', ...props }: TabsContentProps) {
  return <TabsPrimitive.Content {...props} className={`rd-tabs-content ${className}`} />;
}

export type StatusTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
export interface StatusBadgeProps {
  /** 状态语义；由文字与图标共同表达时不要只靠颜色。 */
  tone?: StatusTone;
  /** 状态文字；图标由调用方提供。 */
  children: ReactNode;
  /** 附加类名。 */
  className?: string;
}
export function StatusBadge({ tone = 'neutral', children, className = '' }: StatusBadgeProps) {
  return <span className={`rd-badge rd-badge--${tone} ${className}`}>{children}</span>;
}

export interface ToggleGroupItem {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  /** 纯图标项的可访问名称；有可见文字时可省略。 */
  ariaLabel?: string;
  /** 悬停提示文本，常配合纯图标项使用。 */
  title?: string;
}
interface ToggleGroupBase {
  label: string;
  items: readonly ToggleGroupItem[];
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  /** 纯图标紧凑模式；项宽随轨道高度自动对齐，须为每项提供 ariaLabel。 */
  iconOnly?: boolean;
  /** 轨道外观；pill 为默认胶囊，rounded 用于选项较多或窄屏折行场景。 */
  shape?: 'pill' | 'rounded';
  className?: string;
}
export interface ToggleGroupSingleProps extends ToggleGroupBase { type?: 'single'; value: string; onValueChange(value: string): void }
export interface ToggleGroupMultipleProps extends ToggleGroupBase { type: 'multiple'; value: string[]; onValueChange(value: string[]): void }
export type ToggleGroupProps = ToggleGroupSingleProps | ToggleGroupMultipleProps;

export function ToggleGroup(props: ToggleGroupProps) {
  const { label, items, disabled = false, className = '', size, iconOnly = false, shape = 'pill' } = props;
  // Keep pointer-driven focus from leaving a ring that keyboard focus would also get.
  const [pointerFocus, setPointerFocus] = useState(false);
  const focusProps = {
    'data-pointer-focus': pointerFocus || undefined,
    onPointerDownCapture: () => setPointerFocus(true),
    onKeyDownCapture: () => setPointerFocus(false),
    onBlur: (event: FocusEvent<HTMLDivElement>) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPointerFocus(false); },
  };
  const isMultiple = props.type === 'multiple';
  const { containerRef, thumbRef } = useSlidingIndicator('.rd-toggle-group__item', '.rd-toggle-group__item[data-state="on"]', !isMultiple && items.length > 1);
  const content = items.map(item => {
    // A single ToggleGroup exposes radio roles. Radix moves focus with the arrow keys but
    // does not check the focused item, so align it with the radio-group contract here.
    const selectOnFocus = !isMultiple && !disabled && !item.disabled && (props as ToggleGroupSingleProps).value !== item.value
      ? () => (props as ToggleGroupSingleProps).onValueChange(item.value)
      : undefined;
    return <ToggleGroupPrimitive.Item key={item.value} value={item.value} disabled={item.disabled || disabled}
      aria-label={item.ariaLabel} title={item.title}
      className="rd-toggle-group__item" onFocus={selectOnFocus}>
      {item.label}
    </ToggleGroupPrimitive.Item>;
  });
  const cls = `rd-toggle-group ${className}`.trim();
  const dataProps = { 'data-size': size, 'data-icon-only': iconOnly || undefined, 'data-shape': shape === 'rounded' ? 'rounded' : undefined };
  if (isMultiple) return <ToggleGroupPrimitive.Root type="multiple" value={props.value} onValueChange={props.onValueChange} disabled={disabled} aria-label={label} className={cls} {...dataProps} {...focusProps}>{content}</ToggleGroupPrimitive.Root>;
  return <ToggleGroupPrimitive.Root ref={containerRef} type="single" value={props.value} onValueChange={value => { if (value) props.onValueChange(value); }} disabled={disabled} aria-label={label} className={cls} {...dataProps} {...focusProps}>
    <span ref={thumbRef} className="rd-segmented-thumb" aria-hidden="true" />
    {content}
  </ToggleGroupPrimitive.Root>;
}

export interface AccordionItem { value: string; label: ReactNode; content: ReactNode; disabled?: boolean }
interface AccordionBase { items: readonly AccordionItem[]; label?: string; className?: string }
export interface AccordionSingleProps extends AccordionBase { type?: 'single'; value?: string; defaultValue?: string; onValueChange?(value: string): void; collapsible?: boolean }
export interface AccordionMultipleProps extends AccordionBase { type: 'multiple'; value?: string[]; defaultValue?: string[]; onValueChange?(value: string[]): void }
export type AccordionProps = AccordionSingleProps | AccordionMultipleProps;

function accordionItems(items: readonly AccordionItem[]) {
  return items.map(item => <AccordionPrimitive.Item key={item.value} value={item.value} disabled={item.disabled} className="rd-accordion__item">
    <AccordionPrimitive.Header className="rd-accordion__header">
      <AccordionPrimitive.Trigger className="rd-accordion__trigger">{item.label}<ChevronDownIcon size={16} aria-hidden="true" /></AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
    <AccordionPrimitive.Content className="rd-accordion__content"><div className="rd-accordion__content-inner">{item.content}</div></AccordionPrimitive.Content>
  </AccordionPrimitive.Item>);
}

export function Accordion(props: AccordionProps) {
  const { items, label, className = '' } = props;
  const cls = `rd-accordion ${className}`.trim();
  if (props.type === 'multiple') return <AccordionPrimitive.Root type="multiple" value={props.value} defaultValue={props.defaultValue} onValueChange={props.onValueChange} aria-label={label} className={cls}>{accordionItems(items)}</AccordionPrimitive.Root>;
  return <AccordionPrimitive.Root type="single" value={props.value} defaultValue={props.defaultValue} onValueChange={props.onValueChange} collapsible={props.collapsible} aria-label={label} className={cls}>{accordionItems(items)}</AccordionPrimitive.Root>;
}
