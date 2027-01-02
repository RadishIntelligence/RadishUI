import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type ComponentPropsWithoutRef, type ComponentPropsWithRef, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { RadioGroup as RadioGroupPrimitive, Select as SelectPrimitive } from 'radix-ui';
import { useRadishConfig } from './ConfigProvider';
import { resolveFormControlState, resolveSelectionDisabled, type FormControlState } from './formControlLogic';
import { addFormListItem, moveFormListItem, removeFormListItem, resolvePostRemoveFocusIndex } from './formListLogic';
import { CheckIcon, ChevronDownIcon, ChevronUpIcon, EyeIcon, EyeOffIcon, PlusIcon, Trash2Icon, XIcon } from './Icons';

interface FieldState { id: string; labelId: string; describedBy?: string; invalid: boolean; required?: boolean }
export type FieldSurface = 'outline' | 'filled';
const FieldContext = createContext<FieldState | undefined>(undefined);
const FormContext = createContext<FormControlState | undefined>(undefined);

/** 供字段内复合控件读取 FormField 的 id、说明、错误与必填关联；不对外导出。 */
export function useFieldContext() {
  return useContext(FieldContext);
}

/** 供表单控件读取外层 Form 的表单级 disabled / readOnly 状态；不对外导出。 */
export function useFormContext() {
  return useContext(FormContext);
}

export interface FormFieldProps {
  /** 控件 id；未传时生成稳定 id。 */
  id?: string;
  /** 字段标签；通过 htmlFor 关联字段内控件。 */
  label: ReactNode;
  /** 补充说明；error 存在时不显示。 */
  hint?: ReactNode;
  /** 错误文本；role=alert，并把 aria-invalid 传给字段内控件。 */
  error?: ReactNode;
  /** 显示必填标记，并把 required 传给字段内控件。 */
  required?: boolean;
  /** 附加类名，不改变字段结构。 */
  className?: string;
  /** 字段控件；Input / Textarea / Select 自动读取标签、说明、错误与必填。 */
  children: ReactNode;
}

export function FormField({ id: suppliedId, label, hint, error, required, className = '', children }: FormFieldProps) {
  const generatedId = useId();
  const id = suppliedId ?? generatedId;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const labelId = `${id}-label`;
  return <FieldContext.Provider value={{ id, labelId, describedBy, invalid: Boolean(error), required }}>
    <div className={`rd-field ${className}`}>
      <label className="rd-label" id={labelId} htmlFor={id}>{label}{required && <span className="rd-label__required" aria-hidden="true"> *</span>}</label>
      {children}
      {error ? <p className="rd-field-error" id={`${id}-error`} role="alert">{error}</p>
        : hint ? <p className="rd-field-hint" id={`${id}-hint`}>{hint}</p> : null}
    </div>
  </FieldContext.Provider>;
}


export type FormErrors = Record<string, ReactNode>;
export type FormLayout = 'vertical' | 'horizontal' | 'inline';

export interface FormProps extends Omit<ComponentPropsWithoutRef<'form'>, 'onSubmit' | 'onInvalid' | 'noValidate'> {
  /** 提交前校验；返回以字段 id 为键的错误，全部通过时返回空对象或 undefined。 */
  validate?: () => FormErrors | undefined;
  /** 校验通过后提交；原生提交已被阻止。 */
  onValidSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  /** 校验未通过时回调，便于调用方同步错误状态。 */
  onInvalid?: (errors: FormErrors) => void;
  /** 表单布局模式：vertical 纵向堆叠、horizontal 标签左对齐、inline 单行筛选折行。 */
  layout?: FormLayout;
  /** horizontal 布局下的标签列宽（像素数字或 CSS 长度）；窄屏自动回退为纵向堆叠。 */
  labelWidth?: number | string;
  /** 禁用表单内所有字段控件，并阻止提交；子控件显式传入 disabled 时优先。 */
  disabled?: boolean;
  /** 将表单内支持只读的控件设为只读，选择类控件退化为不可编辑，并阻止提交；子控件显式传入时优先。 */
  readOnly?: boolean;
  /** 字段与操作区。 */
  children: ReactNode;
}

/**
 * Caller-owned validation wrapper: it never computes rules and never renders error
 * text. Submitting asks `validate` for messages keyed by field id, then focuses the
 * first invalid field in DOM order (FormField still renders the error and alert).
 */
export function Form({ validate, onValidSubmit, onInvalid, layout = 'vertical', labelWidth, disabled, readOnly, className = '', style, children, ...props }: FormProps) {
  const formState = useMemo<FormControlState>(() => ({ disabled, readOnly }), [disabled, readOnly]);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || readOnly) return;
    const errors = validate?.() ?? {};
    const entries = Object.entries(errors).filter(([, message]) => message !== undefined && message !== null && message !== '');
    if (entries.length === 0) { onValidSubmit?.(event); return; }
    onInvalid?.(errors);
    const form = event.currentTarget;
    const target = entries
      .map(([id]) => form.querySelector<HTMLElement>(`#${CSS.escape(id)}`))
      .filter((element): element is HTMLElement => Boolean(element))
      .sort((first, second) => first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)[0];
    (target ?? form.querySelector<HTMLElement>('[aria-invalid="true"]'))?.focus();
  }
  const resolvedStyle: CSSProperties | undefined = labelWidth !== undefined
    ? { ...style, '--rd-form-label-width': typeof labelWidth === 'number' ? `${labelWidth}px` : labelWidth } as CSSProperties
    : style;
  return <FormContext.Provider value={formState}>
    <form {...props} noValidate data-layout={layout} data-disabled={disabled || undefined} data-readonly={readOnly || undefined} style={resolvedStyle} className={`rd-form ${className}`.trim()} onSubmit={submit}>{children}</form>
  </FormContext.Provider>;
}

export interface FormListOperations<T> {
  /** 在末尾或指定位置追加一项。 */
  add: (item?: T, index?: number) => void;
  /** 移除指定索引的条目。 */
  remove: (index: number) => void;
  /** 将条目从 from 移动到 to。 */
  move: (from: number, to: number) => void;
}

export interface FormListProps<T = Record<string, unknown>> {
  /** 受控条目列表。 */
  items: readonly T[];
  /** 条目增删或排序后回调新数组。 */
  onChange: (items: T[]) => void;
  /** 点击添加按钮时生成默认新条目。 */
  createItem: () => T;
  /** 渲染单行字段内容；接收条目数据、索引与行操作方法。 */
  renderItem: (item: T, index: number, operations: FormListOperations<T>) => ReactNode;
  /** 提取每行稳定 key；未传时回退为索引。 */
  getKey?: (item: T, index: number) => string | number;
  /** 动态列表的可访问名称。 */
  label?: string;
  /** 最少保留条数；达到下限时禁用移除按钮。 */
  minItems?: number;
  /** 最多允许条数；达到上限时禁用添加按钮。 */
  maxItems?: number;
  /** 是否显示内置的行级上移 / 下移排序按钮。 */
  reorderable?: boolean;
  /** 是否渲染内置的每行移除按钮。 */
  removable?: boolean;
  /** 添加按钮文案；未传时读取 ConfigProvider 语言包。 */
  addLabel?: ReactNode;
  /** 列表为空时的占位文案。 */
  emptyText?: ReactNode;
  /** 附加类名。 */
  className?: string;
}

export function FormList<T = Record<string, unknown>>({
  items,
  onChange,
  createItem,
  renderItem,
  getKey,
  label,
  minItems = 0,
  maxItems,
  reorderable = false,
  removable = true,
  addLabel,
  emptyText,
  className = '',
}: FormListProps<T>) {
  const { locale } = useRadishConfig();
  const form = useContext(FormContext);
  const locked = Boolean(form?.disabled || form?.readOnly);
  const listRef = useRef<HTMLDivElement>(null);
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const canAdd = !locked && (maxItems === undefined || items.length < maxItems);
  const canRemove = !locked && items.length > minItems;

  const operations: FormListOperations<T> = {
    add(item, index) {
      const value = item === undefined ? createItem() : item;
      const next = addFormListItem(items, value, { index, maxItems });
      if (next) onChange(next);
    },
    remove(index) {
      const next = removeFormListItem(items, index, { minItems });
      if (!next) return;
      onChange(next);
      queueMicrotask(() => {
        const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('.rd-form-list__remove:not(:disabled)');
        const focusIdx = resolvePostRemoveFocusIndex(index, buttons?.length ?? 0);
        if (buttons && focusIdx >= 0) {
          buttons[focusIdx]?.focus();
        } else {
          addBtnRef.current?.focus();
        }
      });
    },
    move(from, to) {
      const next = moveFormListItem(items, from, to);
      if (next) onChange(next);
    },
  };

  return <div ref={listRef} className={`rd-form-list ${className}`.trim()} role="group" aria-label={label}>
    {items.length === 0 ? (
      emptyText ? <div className="rd-form-list__empty">{emptyText}</div> : null
    ) : (
      <ol className="rd-form-list__items">
        {items.map((item, index) => (
          <li key={getKey ? getKey(item, index) : index} className="rd-form-list__item">
            <div className="rd-form-list__content">{renderItem(item, index, operations)}</div>
            {(reorderable || removable) && (
              <div className="rd-form-list__actions">
                {reorderable && <>
                  <button type="button" className="rd-form-list__action" disabled={locked || index === 0}
                    aria-label={locale.formList.moveUp(index)} onClick={() => operations.move(index, index - 1)}>
                    <ChevronUpIcon size={14} />
                  </button>
                  <button type="button" className="rd-form-list__action" disabled={locked || index === items.length - 1}
                    aria-label={locale.formList.moveDown(index)} onClick={() => operations.move(index, index + 1)}>
                    <ChevronDownIcon size={14} />
                  </button>
                </>}
                {removable && (
                  <button type="button" className="rd-form-list__action rd-form-list__remove" disabled={!canRemove}
                    aria-label={locale.formList.remove(index)} onClick={() => operations.remove(index)}>
                    <Trash2Icon size={14} />
                  </button>
                )}
              </div>
            )}
          </li>
        ))}
      </ol>
    )}
    <button ref={addBtnRef} type="button" className="rd-form-list__add" disabled={!canAdd} onClick={() => operations.add()}>
      <PlusIcon size={15} />
      <span>{addLabel ?? locale.formList.add}</span>
    </button>
  </div>;
}

export interface RadioOption { value: string; label: string; disabled?: boolean }
export interface RadioGroupProps {
  /** 受控当前值。 */
  value: string;
  /** 选择或方向键移动时回传。 */
  onValueChange(value: string): void;
  /** 选项列表；label 为字符串，保证可访问名称。 */
  options: readonly RadioOption[];
  /** 独立使用时的可访问名称；FormField 内由字段标签关联。 */
  label?: string;
  /** 表单提交字段名。 */
  name?: string;
  /** 禁用整组；禁用项不进入方向键顺序。 */
  disabled?: boolean;
  /** 未传时继承 FormField 的 required。 */
  required?: boolean;
  /** 排列方向；水平用于紧凑选项。 */
  orientation?: 'vertical' | 'horizontal';
  /** 附加类名。 */
  className?: string;
  /** 组内第一项的 id 基准；FormField 内自动继承。 */
  id?: string;
}
export function RadioGroup({ value, onValueChange, options, label, name, disabled, required, orientation = 'vertical', className = '', id: suppliedId }: RadioGroupProps) {
  const field = useContext(FieldContext);
  const form = useContext(FormContext);
  const resolvedDisabled = resolveSelectionDisabled(disabled, form);
  const generatedId = useId();
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const groupId = suppliedId ?? field?.id ?? generatedId;
  const selectedIndex = options.findIndex(option => option.value === value);
  const anchorIndex = selectedIndex === -1 ? 0 : selectedIndex;
  return <RadioGroupPrimitive.Root value={value} onValueChange={onValueChange} name={name} disabled={resolvedDisabled}
    required={required ?? field?.required} orientation={orientation}
    aria-label={field ? undefined : label} aria-labelledby={field?.labelId}
    aria-describedby={field?.describedBy} aria-invalid={field?.invalid || undefined}
    data-keyboard-focus={keyboardFocus || undefined}
    onKeyDownCapture={event => { if (event.key.startsWith('Arrow')) setKeyboardFocus(true); }}
    onPointerDownCapture={() => setKeyboardFocus(false)}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false); }}
    className={`rd-radio-group ${orientation === 'horizontal' ? 'rd-radio-group--horizontal' : ''} ${className}`.trim()}>
    {options.map((option, index) => {
      const itemId = index === anchorIndex ? groupId : `${groupId}-${index + 1}`;
      return <div className="rd-radio" key={option.value}>
        <RadioGroupPrimitive.Item id={itemId} value={option.value} disabled={option.disabled}
          aria-label={option.label} className="rd-radio__item"
          onFocus={() => { if (value !== option.value) onValueChange(option.value); }}>
          <RadioGroupPrimitive.Indicator className="rd-radio__indicator" />
        </RadioGroupPrimitive.Item>
        <label className="rd-radio__label" htmlFor={itemId}>{option.label}</label>
      </div>;
    })}
  </RadioGroupPrimitive.Root>;
}

export interface ShowCountConfig {
  /** 自定义字数统计展示格式。 */
  formatter?: (info: { value: string; count: number; maxLength?: number }) => ReactNode;
}
export type ShowCount = boolean | ShowCountConfig;

function renderCharacterCount(showCount: ShowCount | undefined, text: string, maxLength: number | undefined): ReactNode {
  if (!showCount) return null;
  const count = text.length;
  if (typeof showCount === 'object' && showCount.formatter) {
    return showCount.formatter({ value: text, count, maxLength });
  }
  return maxLength !== undefined ? `${count} / ${maxLength}` : String(count);
}

export interface InputProps extends Omit<ComponentPropsWithRef<'input'>, 'prefix'> {
  /** 输入表面；filled 用于强调或分组背景。 */
  surface?: FieldSurface;
  /** 输入框前置图标或短文本。 */
  prefix?: ReactNode;
  /** 输入框后置图标或单位文本。 */
  suffix?: ReactNode;
  /** 启用一键清除按钮；有值且可编辑时显示。 */
  clearable?: boolean;
  /** 清除按钮的可访问名称；未传时读取 ConfigProvider 语言包。 */
  clearLabel?: string;
  /** 点击清除按钮回调；未传时也会触发原生输入清空。 */
  onClear?: () => void;
  /** 显示字数统计；传入 maxLength 时按「当前 / 上限」格式展示，支持自定义 formatter。 */
  showCount?: ShowCount;
}

interface InternalInputProps extends InputProps {
  trailingAction?: ReactNode;
}

function InputInternal({
  className = '',
  surface = 'outline',
  prefix,
  suffix,
  clearable = false,
  clearLabel,
  onClear,
  showCount = false,
  trailingAction,
  id,
  required,
  disabled,
  readOnly,
  maxLength,
  value,
  defaultValue,
  onChange,
  ref,
  'aria-describedby': description,
  'aria-invalid': invalid,
  ...props
}: InternalInputProps) {
  const field = useContext(FieldContext);
  const form = useContext(FormContext);
  const { disabled: resolvedDisabled, readOnly: resolvedReadOnly } = resolveFormControlState({ disabled, readOnly }, form);
  const { locale } = useRadishConfig();
  const inputRef = useRef<HTMLInputElement>(null);
  const isControlled = value !== undefined;
  const [uncontrolledText, setUncontrolledText] = useState(() => (defaultValue !== undefined ? String(defaultValue) : ''));

  const assignRef = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) (ref as { current: HTMLInputElement | null }).current = node;
  };

  const resolvedDescribedBy = [description, field?.describedBy].filter(Boolean).join(' ') || undefined;
  const resolvedInvalid = invalid ?? (field?.invalid || undefined);
  const resolvedId = id ?? field?.id;
  const resolvedRequired = required ?? field?.required;

  const enhanced = prefix !== undefined || suffix !== undefined || clearable || Boolean(showCount) || trailingAction !== undefined;
  if (!enhanced) {
    return <input {...props} ref={ref} id={resolvedId} required={resolvedRequired} disabled={resolvedDisabled} readOnly={resolvedReadOnly}
      maxLength={maxLength} value={value} defaultValue={defaultValue} onChange={onChange}
      aria-describedby={resolvedDescribedBy} aria-invalid={resolvedInvalid}
      data-surface={surface} className={`rd-input ${className}`} />;
  }

  const currentText = isControlled ? String(value ?? '') : uncontrolledText;
  const hasValue = currentText.length > 0;
  const showClear = clearable && hasValue && !resolvedDisabled && !resolvedReadOnly;
  const countNode = renderCharacterCount(showCount, currentText, maxLength);
  const exceeded = maxLength !== undefined && currentText.length > maxLength;

  function handleClear() {
    const node = inputRef.current;
    if (node) {
      if (!isControlled) setUncontrolledText('');
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      setter?.call(node, '');
      node.dispatchEvent(new Event('input', { bubbles: true }));
      node.focus();
    }
    onClear?.();
  }

  return <span
    className={`rd-input-group ${className}`.trim()}
    data-surface={surface}
    data-disabled={resolvedDisabled || undefined}
    data-readonly={resolvedReadOnly || undefined}
    data-invalid={resolvedInvalid ? '' : undefined}>
    {prefix !== undefined && <span className="rd-input-group__affix rd-input-group__prefix" aria-hidden="true">{prefix}</span>}
    <input
      {...props}
      ref={assignRef}
      id={resolvedId}
      required={resolvedRequired}
      disabled={resolvedDisabled}
      readOnly={resolvedReadOnly}
      maxLength={maxLength}
      value={value}
      defaultValue={defaultValue}
      onChange={event => {
        if (!isControlled) setUncontrolledText(event.target.value);
        onChange?.(event);
      }}
      aria-describedby={resolvedDescribedBy}
      aria-invalid={resolvedInvalid}
      className="rd-input-group__input"
    />
    {showClear && <button type="button" className="rd-input-group__clear" aria-label={clearLabel ?? locale.common.clear} onClick={handleClear}>
      <XIcon size={14} />
    </button>}
    {countNode !== null && <span className="rd-input-group__count" data-exceeded={exceeded || undefined} aria-hidden="true">{countNode}</span>}
    {trailingAction}
    {suffix !== undefined && <span className="rd-input-group__affix rd-input-group__suffix" aria-hidden="true">{suffix}</span>}
  </span>;
}

function InputBase({
  surface = 'outline',
  clearable = false,
  showCount = false,
  ...props
}: InputProps) {
  return <InputInternal surface={surface} clearable={clearable} showCount={showCount} {...props} />;
}

export interface PasswordInputProps extends Omit<InputProps, 'type'> {
  /** 是否显示明文 / 密文切换按钮。 */
  visibilityToggle?: boolean;
  /** 受控密码可见状态；与 defaultVisible 二选一。 */
  visible?: boolean;
  /** 非受控初始可见状态。 */
  defaultVisible?: boolean;
  /** 切换可见状态时回调。 */
  onVisibleChange?: (visible: boolean) => void;
  /** 显示密码按钮的可访问名称；未传时读取 ConfigProvider 语言包。 */
  showLabel?: string;
  /** 隐藏密码按钮的可访问名称；未传时读取 ConfigProvider 语言包。 */
  hideLabel?: string;
}

export function PasswordInput({
  visibilityToggle = true,
  visible,
  defaultVisible = false,
  onVisibleChange,
  showLabel,
  hideLabel,
  disabled,
  readOnly,
  ...props
}: PasswordInputProps) {
  const { locale } = useRadishConfig();
  const form = useContext(FormContext);
  const { disabled: resolvedDisabled, readOnly: resolvedReadOnly } = resolveFormControlState({ disabled, readOnly }, form);
  const [uncontrolledVisible, setUncontrolledVisible] = useState(defaultVisible);
  const isVisible = visible !== undefined ? visible : uncontrolledVisible;

  function toggleVisibility() {
    if (resolvedDisabled) return;
    const next = !isVisible;
    if (visible === undefined) setUncontrolledVisible(next);
    onVisibleChange?.(next);
  }

  const toggleButton = visibilityToggle ? (
    <button
      type="button"
      className="rd-input-group__action"
      disabled={resolvedDisabled}
      aria-pressed={isVisible}
      aria-label={isVisible ? (hideLabel ?? locale.password.hide) : (showLabel ?? locale.password.show)}
      onClick={toggleVisibility}>
      <span className="rd-icon-swap" aria-hidden="true">
        <span className="rd-icon-swap__layer" data-active={isVisible ? 'false' : 'true'}><EyeIcon size={15} /></span>
        <span className="rd-icon-swap__layer" data-active={isVisible ? 'true' : 'false'}><EyeOffIcon size={15} /></span>
      </span>
    </button>
  ) : undefined;

  return <InputInternal
    {...props}
    disabled={resolvedDisabled}
    readOnly={resolvedReadOnly}
    type={isVisible ? 'text' : 'password'}
    trailingAction={toggleButton}
  />;
}

export const Input = Object.assign(InputBase, { Password: PasswordInput });

export interface InputNumberProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step'> {
  /** 受控数值；null 显示为空，失焦时回到最近一次有效值。 */
  value: number | null;
  /** 数值变化回调；输入非法文本时不调用，失焦 / 步进时钳制到 min / max 内。 */
  onValueChange(value: number | null): void;
  /** 允许的最小值；未传时不限制。 */
  min?: number;
  /** 允许的最大值；未传时不限制。 */
  max?: number;
  /** 方向键与步进按钮的增量，默认 1；小数步进按步长精度显示。 */
  step?: number;
  /** 输入表面；filled 用于强调或分组背景。 */
  surface?: FieldSurface;
  /** 是否显示上下步进按钮，默认显示；按钮不进入 Tab 顺序，粗指针 / 触屏隐藏，用数字键盘与方向键输入。 */
  controls?: boolean;
  /** 增加按钮的可访问名称。 */
  increaseLabel?: string;
  /** 减少按钮的可访问名称。 */
  decreaseLabel?: string;
}

function numberPrecision(step: number) {
  const text = String(step);
  const dot = text.indexOf('.');
  return dot === -1 ? 0 : text.length - dot - 1;
}

function roundToStep(value: number, step: number) {
  return Number(value.toFixed(Math.min(12, numberPrecision(step))));
}

function clampNumber(value: number, min?: number, max?: number) {
  return Math.min(max ?? Number.POSITIVE_INFINITY, Math.max(min ?? Number.NEGATIVE_INFINITY, value));
}

function formatNumber(value: number | null, step: number) {
  if (value === null) return '';
  const precision = Math.min(12, numberPrecision(step));
  return precision ? value.toFixed(precision).replace(/\.?0+$/, '') : String(value);
}

function parseNumber(text: string): number | null | undefined {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function InputNumber({
  value, onValueChange, min, max, step = 1, surface = 'outline', controls = true,
  increaseLabel = '增加', decreaseLabel = '减少', className = '', id, required, disabled, readOnly,
  ref, onBlur, onKeyDown, 'aria-describedby': description, 'aria-invalid': invalid, ...props
}: InputNumberProps) {
  const field = useContext(FieldContext);
  const form = useContext(FormContext);
  const { disabled: resolvedDisabled, readOnly: resolvedReadOnly } = resolveFormControlState({ disabled, readOnly }, form);
  const inputRef = useRef<HTMLInputElement>(null);
  const increment = step > 0 ? step : 1;
  const [draft, setDraft] = useState(() => formatNumber(value, increment));
  const lastValue = useRef(value);
  const assignRef = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) (ref as { current: HTMLInputElement | null }).current = node;
  };
  useEffect(() => {
    lastValue.current = value;
    if (document.activeElement === inputRef.current) return;
    setDraft(formatNumber(value, increment));
  }, [value, increment]);
  const commit = (next: number | null) => {
    lastValue.current = next;
    setDraft(formatNumber(next, increment));
    onValueChange(next);
  };
  const normalize = (raw: number) => clampNumber(roundToStep(raw, increment), min, max);
  const stepBy = (direction: 1 | -1) => {
    if (resolvedDisabled || resolvedReadOnly) return;
    const base = lastValue.current ?? min ?? 0;
    commit(normalize(base + direction * increment));
  };
  const commitDraft = () => {
    const parsed = parseNumber(draft);
    if (parsed === null || parsed === undefined) { setDraft(formatNumber(value, increment)); return; }
    commit(normalize(parsed));
  };
  const atMin = value !== null && min !== undefined && value <= min;
  const atMax = value !== null && max !== undefined && value >= max;
  return <div className={`rd-input-number ${className}`.trim()} data-surface={surface} data-controls={controls || undefined} data-disabled={resolvedDisabled || undefined} data-readonly={resolvedReadOnly || undefined}>
    <input {...props} ref={assignRef} id={id ?? field?.id} required={required ?? field?.required}
      type="text" inputMode="decimal" autoComplete="off" role="spinbutton"
      aria-valuenow={value ?? undefined} aria-valuemin={min} aria-valuemax={max}
      aria-describedby={[description, field?.describedBy].filter(Boolean).join(' ') || undefined}
      aria-invalid={invalid ?? (field?.invalid || undefined)}
      disabled={resolvedDisabled} readOnly={resolvedReadOnly} value={draft}
      onChange={event => {
        const text = event.target.value;
        setDraft(text);
        const parsed = parseNumber(text);
        if (parsed === null) { lastValue.current = null; onValueChange(null); }
        else if (parsed !== undefined) { const rounded = roundToStep(parsed, increment); lastValue.current = rounded; onValueChange(rounded); }
      }}
      onBlur={event => { onBlur?.(event); if (!event.defaultPrevented) commitDraft(); }}
      onKeyDown={event => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.nativeEvent.isComposing) return;
        if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
          event.preventDefault();
          stepBy(event.key === 'ArrowUp' ? 1 : -1);
        }
      }}
      data-surface={surface} className="rd-input rd-input-number__input" />
    {controls && <span className="rd-input-number__controls">
      <button type="button" tabIndex={-1} aria-label={increaseLabel} disabled={resolvedDisabled || resolvedReadOnly || atMax}
        onClick={() => stepBy(1)}><ChevronUpIcon size={14} aria-hidden="true" /></button>
      <button type="button" tabIndex={-1} aria-label={decreaseLabel} disabled={resolvedDisabled || resolvedReadOnly || atMin}
        onClick={() => stepBy(-1)}><ChevronDownIcon size={14} aria-hidden="true" /></button>
    </span>}
  </div>;
}

export interface TextareaProps extends ComponentPropsWithRef<'textarea'> {
  /** 输入表面；与 Input 使用同一组语义。 */
  surface?: FieldSurface;
  /** 显示字数统计；传入 maxLength 时按「当前 / 上限」格式展示，支持自定义 formatter。 */
  showCount?: ShowCount;
}
export function Textarea({
  className = '',
  surface = 'outline',
  showCount = false,
  id,
  required,
  disabled,
  readOnly,
  maxLength,
  value,
  defaultValue,
  onChange,
  'aria-describedby': description,
  'aria-invalid': invalid,
  ...props
}: TextareaProps) {
  const field = useContext(FieldContext);
  const form = useContext(FormContext);
  const { disabled: resolvedDisabled, readOnly: resolvedReadOnly } = resolveFormControlState({ disabled, readOnly }, form);
  const isControlled = value !== undefined;
  const [uncontrolledText, setUncontrolledText] = useState(() => (defaultValue !== undefined ? String(defaultValue) : ''));

  const resolvedDescribedBy = [description, field?.describedBy].filter(Boolean).join(' ') || undefined;
  const resolvedInvalid = invalid ?? (field?.invalid || undefined);
  const resolvedId = id ?? field?.id;
  const resolvedRequired = required ?? field?.required;

  if (!showCount) {
    return <textarea {...props} id={resolvedId} required={resolvedRequired} disabled={resolvedDisabled} readOnly={resolvedReadOnly} maxLength={maxLength}
      value={value} defaultValue={defaultValue} onChange={onChange}
      aria-describedby={resolvedDescribedBy} aria-invalid={resolvedInvalid}
      data-surface={surface} className={`rd-input rd-textarea ${className}`} />;
  }

  const currentText = isControlled ? String(value ?? '') : uncontrolledText;
  const countNode = renderCharacterCount(showCount, currentText, maxLength);
  const exceeded = maxLength !== undefined && currentText.length > maxLength;

  return <div className={`rd-textarea-wrap ${className}`.trim()}>
    <textarea
      {...props}
      id={resolvedId}
      required={resolvedRequired}
      disabled={resolvedDisabled}
      readOnly={resolvedReadOnly}
      maxLength={maxLength}
      value={value}
      defaultValue={defaultValue}
      onChange={event => {
        if (!isControlled) setUncontrolledText(event.target.value);
        onChange?.(event);
      }}
      aria-describedby={resolvedDescribedBy}
      aria-invalid={resolvedInvalid}
      data-surface={surface}
      className="rd-input rd-textarea"
    />
    <span className="rd-textarea__count" data-exceeded={exceeded || undefined} aria-hidden="true">{countNode}</span>
  </div>;
}

export interface SelectOption {
  /** 选项值。 */
  value: string;
  /** 选项文案。 */
  label: string;
  /** 可选前置图标。 */
  icon?: ReactNode;
  /** 禁用该项并跳过键盘移动。 */
  disabled?: boolean;
}
export interface SelectOptionGroup {
  /** 分组标题。 */
  label: string;
  /** 分组内选项列表。 */
  options: readonly SelectOption[];
}
export interface SelectProps {
  /** 受控当前值；空字符串表示未选择。 */
  value: string;
  /** 选择变化回调；由调用方保存状态。 */
  onValueChange(value: string): void;
  /** 扁平选项列表；与 groups 二选一。 */
  options?: readonly SelectOption[];
  /** 分组选项列表；每组渲染分组标题与分隔线。 */
  groups?: readonly SelectOptionGroup[];
  /** 触发器 id；在 FormField 内自动生成。 */
  id?: string;
  /** 表单提交用的隐藏字段名。 */
  name?: string;
  /** 独立使用时的可访问名称；在 FormField 内由字段标签关联。 */
  label?: string;
  /** 未选择时的触发器文案。 */
  placeholder?: string;
  /** 触发器不可用，不进入 Tab 顺序。 */
  disabled?: boolean;
  /** 未传时继承 FormField 的 required。 */
  required?: boolean;
  /** 附加类名，不改变浮层行为。 */
  className?: string;
  /** 触发器表面；filled 只作为可选形态。 */
  surface?: FieldSurface;
  /** sm 用于页面 chrome，md 用于表单字段。 */
  size?: 'sm' | 'md';
}

function renderSelectItem(option: SelectOption) {
  return <SelectPrimitive.Item className="rd-select-item" key={option.value} value={option.value} disabled={option.disabled}>
    <SelectPrimitive.ItemText>
      {option.icon
        ? <span className="rd-select-option"><span className="rd-select-option__icon" aria-hidden="true">{option.icon}</span><span>{option.label}</span></span>
        : option.label}
    </SelectPrimitive.ItemText>
    <SelectPrimitive.ItemIndicator><CheckIcon size={16} /></SelectPrimitive.ItemIndicator>
  </SelectPrimitive.Item>;
}

export function Select({ value, onValueChange, options = [], groups, id, name, label, placeholder, disabled, required, className = '', surface = 'outline', size = 'md' }: SelectProps) {
  const field = useContext(FieldContext);
  const form = useContext(FormContext);
  const resolvedDisabled = resolveSelectionDisabled(disabled, form);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeOnClick = useRef(false);
  return <SelectPrimitive.Root open={resolvedDisabled ? false : open} onOpenChange={next => { if (!resolvedDisabled) setOpen(next); }} value={value} onValueChange={onValueChange} name={name} disabled={resolvedDisabled} required={required ?? field?.required}>
    <SelectPrimitive.Trigger ref={triggerRef} id={id ?? field?.id} aria-label={label} aria-describedby={field?.describedBy}
      onPointerDown={event => { closeOnClick.current = open && event.pointerType !== 'mouse'; }}
      onPointerCancel={() => { closeOnClick.current = false; }}
      onClick={event => {
        if (closeOnClick.current) {
          closeOnClick.current = false;
          event.preventDefault();
          setOpen(false);
        }
      }}
      aria-invalid={field?.invalid || undefined} data-surface={surface} data-size={size} className={`rd-select ${className}`}>
      <SelectPrimitive.Value placeholder={placeholder} />
      <SelectPrimitive.Icon><ChevronDownIcon size={16} /></SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content className="rd-select-content" data-size={size} position="popper" sideOffset={6} collisionPadding={12}
        onPointerDownOutside={event => {
          const { pointerType, target } = event.detail.originalEvent;
          // Keep the popup open until the touch click can toggle it closed.
          if (pointerType !== 'mouse' && target instanceof Node && triggerRef.current?.contains(target)) {
            event.preventDefault();
          }
        }}>
        <SelectPrimitive.ScrollUpButton className="rd-select-scroll"><ChevronUpIcon size={16} /></SelectPrimitive.ScrollUpButton>
        <SelectPrimitive.Viewport className="rd-select-viewport">
          {groups && groups.length > 0
            ? groups.map((group, index) => <SelectPrimitive.Group key={group.label}>
              {index > 0 && <SelectPrimitive.Separator className="rd-select-separator" />}
              <SelectPrimitive.Label className="rd-select-group-label">{group.label}</SelectPrimitive.Label>
              {group.options.map(renderSelectItem)}
            </SelectPrimitive.Group>)
            : options.map(renderSelectItem)}
        </SelectPrimitive.Viewport>
        <SelectPrimitive.ScrollDownButton className="rd-select-scroll"><ChevronDownIcon size={16} /></SelectPrimitive.ScrollDownButton>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  </SelectPrimitive.Root>;
}
