import { useEffect, useId, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { useFormContext } from './Fields';
import { resolveFormControlState } from './formControlLogic';

function sanitizeDigits(value: string) {
  return value.replace(/\D/g, '');
}

export interface InputOTPProps {
  /** 受控验证码；按数字字符保存，空位不占位。 */
  value: string;
  /** 输入、删除或粘贴后回传完整数字串。 */
  onValueChange(value: string): void;
  /** 字段标签，并用于逐位输入的可访问名称。 */
  label: string;
  /** 位数；小于 1 时按 1 处理。 */
  length?: number;
  /** 说明文本；error 存在时不显示。 */
  hint?: string;
  /** 错误文本；role=alert，并关联到每一位输入。 */
  error?: string;
  /** 禁用全部输入位与隐藏字段。 */
  disabled?: boolean;
  /** 只读模式；保留聚焦与浏览，阻止键入、粘贴与退格修改。 */
  readOnly?: boolean;
  /** 显示必填标记，并以 group aria-required 表达。 */
  required?: boolean;
  /** 挂载后聚焦第一个空位。 */
  autoFocus?: boolean;
  /** 仅第一位设置，供浏览器自动填充验证码。 */
  autoComplete?: string;
  /** 表单提交用的隐藏字段名；值始终是完整数字串。 */
  name?: string;
  /** 第一位输入的 id；其余位由组件生成。 */
  id?: string;
  /** 附加类名。 */
  className?: string;
  /** 提供时 Enter 只触发回调并阻止表单提交；未提供时保留浏览器默认提交。 */
  onEnterPress?(): void;
}

export function InputOTP({ value, onValueChange, label, length = 6, hint, error, disabled, readOnly, required = false, autoFocus = false, autoComplete = 'one-time-code', name, id, className = '', onEnterPress }: InputOTPProps) {
  const form = useFormContext();
  const { disabled: resolvedDisabled, readOnly: resolvedReadOnly, locked } = resolveFormControlState({ disabled, readOnly }, form);
  const count = Math.max(1, Math.floor(length));
  const generatedId = useId();
  const labelId = `${generatedId}-label`;
  const descriptionId = `${generatedId}-description`;
  const firstId = id ?? `${generatedId}-0`;
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [editedSlots, setEditedSlots] = useState<string[]>();
  const code = sanitizeDigits(value).slice(0, count);
  // Keep empty slots for local edits while the controlled value stays a digit string.
  const matchesEdit = editedSlots && editedSlots.length === count && editedSlots.join('') === code;
  if (editedSlots && !matchesEdit) setEditedSlots(undefined);
  const digits = matchesEdit ? editedSlots : Array.from({ length: count }, (_, index) => code[index] ?? '');
  const currentDigits = () => Array.from({ length: count }, (_, index) => inputRefs.current[index]?.value ?? digits[index]);

  useEffect(() => {
    if (!autoFocus || resolvedDisabled) return;
    const firstEmpty = digits.findIndex(digit => digit === '');
    const target = inputRefs.current[firstEmpty >= 0 ? firstEmpty : count - 1];
    target?.focus();
    target?.select();
  }, [autoFocus, resolvedDisabled, count]);

  const focusInput = (index: number) => {
    if (index < 0 || index >= count) return;
    const target = inputRefs.current[index];
    target?.focus();
    target?.select();
  };

  const emit = (nextDigits: string[]) => {
    setEditedSlots(nextDigits);
    onValueChange(nextDigits.join(''));
  };

  const fillDigits = (startIndex: number, rawValue: string) => {
    const incoming = sanitizeDigits(rawValue).slice(0, count - startIndex).split('');
    if (incoming.length === 0) return;
    const nextDigits = currentDigits();
    incoming.forEach((digit, offset) => { nextDigits[startIndex + offset] = digit; });
    emit(nextDigits);
    focusInput(Math.min(startIndex + incoming.length, count - 1));
  };

  const handleChange = (index: number, nextValue: string) => {
    if (locked) return;
    const incoming = sanitizeDigits(nextValue);
    if (incoming.length === 0) {
      const nextDigits = currentDigits();
      nextDigits[index] = '';
      emit(nextDigits);
      return;
    }
    if (incoming.length > 1) {
      fillDigits(index, incoming);
      return;
    }
    const nextDigits = currentDigits();
    nextDigits[index] = incoming;
    emit(nextDigits);
    if (index < count - 1) focusInput(index + 1);
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.nativeEvent.isComposing) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); focusInput(index - 1); return; }
    if (event.key === 'ArrowRight') { event.preventDefault(); focusInput(index + 1); return; }
    if (event.key === 'Home') { event.preventDefault(); focusInput(0); return; }
    if (event.key === 'End') { event.preventDefault(); focusInput(count - 1); return; }
    if (locked) {
      if (event.key === 'Backspace' || event.key === 'Delete' || event.key.length === 1) event.preventDefault();
      return;
    }
    if (event.key === 'Backspace') {
      event.preventDefault();
      const nextDigits = currentDigits();
      if (nextDigits[index]) {
        nextDigits[index] = '';
        emit(nextDigits);
      } else if (index > 0) {
        nextDigits[index - 1] = '';
        emit(nextDigits);
        focusInput(index - 1);
      }
      return;
    }
    if (event.key === 'Delete') {
      event.preventDefault();
      const nextDigits = currentDigits();
      nextDigits[index] = '';
      emit(nextDigits);
      return;
    }
    if (event.key === 'Enter') {
      // A provided callback owns the Enter action; without one the browser's form
      // submission stays available to the caller.
      if (onEnterPress) {
        event.preventDefault();
        onEnterPress();
      }
      return;
    }
    if (event.key.length === 1 && !/\d/.test(event.key)) event.preventDefault();
  };

  const handlePaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    if (locked) return;
    fillDigits(index, event.clipboardData.getData('text'));
  };

  return <div className={`rd-field rd-otp ${className}`.trim()}>
    <label className="rd-label" id={labelId} htmlFor={firstId}>{label}{required && <span className="rd-label__required" aria-hidden="true"> *</span>}</label>
    <div className="rd-otp__digits" role="group" aria-labelledby={labelId} aria-describedby={error || hint ? descriptionId : undefined} aria-invalid={error ? true : undefined} aria-required={required || undefined}>
      {digits.map((digit, index) => <input
        key={index}
        ref={element => { inputRefs.current[index] = element; }}
        id={index === 0 ? firstId : undefined}
        className="rd-otp__input"
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={1}
        autoComplete={index === 0 ? autoComplete : undefined}
        value={digit}
        disabled={resolvedDisabled}
        readOnly={resolvedReadOnly}
        aria-label={`${label}，第 ${index + 1} 位`}
        aria-describedby={error || hint ? descriptionId : undefined}
        aria-invalid={error ? true : undefined}
        onChange={event => handleChange(index, event.target.value)}
        onKeyDown={event => handleKeyDown(index, event)}
        onPaste={event => handlePaste(index, event)}
        onFocus={event => {
          const input = event.currentTarget;
          // WebKit may skip scrolling a focused input when its selection changes during focus.
          if (input.matches(':focus-visible')) input.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
          input.select();
        }}
      />)}
    </div>
    {name && <input type="hidden" name={name} value={digits.join('')} disabled={resolvedDisabled} />}
    {error ? <p className="rd-field-error" id={descriptionId} role="alert">{error}</p> : hint ? <p className="rd-field-hint" id={descriptionId}>{hint}</p> : null}
  </div>;
}
