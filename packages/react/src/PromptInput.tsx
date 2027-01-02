import {
  useEffect, useId, useLayoutEffect, useMemo, useRef, useState,
  type KeyboardEvent, type MouseEvent, type ReactNode,
} from 'react';
import { enUS, useRadishConfig, zhCN } from './ConfigProvider';
import { ArrowUpIcon, SquareIcon } from './Icons';
import { Kbd } from './Kbd';
import {
  computeAutoTextareaHeight, filterPromptCommands, stepPromptCommandIndex,
  type PromptCommandItem,
} from './agentLogic';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export type PromptCommand = PromptCommandItem;
export type PromptInputVariant = 'pill' | 'panel';
export type PromptMenuPlacement = 'top' | 'bottom';

export interface PromptInputProps {
  /** 受控输入内容；与 defaultValue 二选一。 */
  value?: string;
  /** 非受控初始输入内容。 */
  defaultValue?: string;
  /** 输入内容变更回调。 */
  onValueChange?: (value: string) => void;
  /** 提交回调（Enter 提交或点击发送按钮；Shift+Enter 换行）。 */
  onSubmit?: (value: string) => void;
  /** 前置模式或助手标签（如「组件助手」），展示为柔和品牌徽章。 */
  badge?: ReactNode;
  /** 输入占位提示文案。 */
  placeholder?: string;
  /** 输入框可访问名称。 */
  label?: string;
  /** 输入 `/` 时唤出的快捷命令列表。 */
  commands?: readonly PromptCommand[];
  /** 选择 `/` 命令时的回调；未传时自动将 insertText 填入输入框。 */
  onCommandSelect?: (command: PromptCommand) => void;
  /** 处于流式生成态时主按钮切换为停止按钮。 */
  streaming?: boolean;
  /** 流式生成态点击停止按钮时的回调。 */
  onStop?: () => void;
  /** 禁用输入与提交。 */
  disabled?: boolean;
  /** 输入区左侧附加操作槽。 */
  leading?: ReactNode;
  /** 输入区右侧附加操作槽（如快捷键提示或模型切换）。 */
  trailing?: ReactNode;
  /** 输入行上方的附件或上下文芯片槽位。 */
  attachments?: ReactNode;
  /** `/` 命令菜单弹出方向；默认向上（top），顶部停靠时可设为 bottom。 */
  menuPlacement?: PromptMenuPlacement;
  /** 发送按钮可访问名称。 */
  submitLabel?: string;
  /** 停止生成按钮可访问名称。 */
  stopLabel?: string;
  /** 形态：pill 单行浮动胶囊底栏、panel 多行工作台面板。 */
  variant?: PromptInputVariant;
  /** 附加类名。 */
  className?: string;
}

export function PromptInput({
  value,
  defaultValue = '',
  onValueChange,
  onSubmit,
  badge,
  placeholder,
  label,
  commands,
  onCommandSelect,
  streaming = false,
  onStop,
  disabled = false,
  leading,
  trailing,
  attachments,
  menuPlacement = 'top',
  submitLabel,
  stopLabel,
  variant = 'pill',
  className = '',
}: PromptInputProps) {
  const { locale } = useRadishConfig();
  const agentLocale = locale.agent ?? (locale.code === 'en' ? enUS.agent : zhCN.agent);
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const [highlighted, setHighlighted] = useState(0);
  const [dismissedQuery, setDismissedQuery] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listId = useId();

  const current = value !== undefined ? value : uncontrolled;
  const trimmed = current.trim();
  const canSubmit = !disabled && !streaming && trimmed.length > 0;

  const commandState = useMemo(() => filterPromptCommands(commands, current), [commands, current]);
  const menuOpen = !disabled && commandState.active && commandState.items.length > 0 && dismissedQuery !== current;
  const safeHighlighted = menuOpen ? Math.min(highlighted, commandState.items.length - 1) : 0;

  useIsomorphicLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    const fallbackMin = variant === 'panel' ? 48 : 28;
    const fallbackMax = variant === 'panel' ? 180 : 96;
    const styles = typeof window !== 'undefined' ? window.getComputedStyle(el) : null;
    const parsedMin = styles ? Number.parseFloat(styles.minHeight) : Number.NaN;
    const parsedMax = styles ? Number.parseFloat(styles.maxHeight) : Number.NaN;
    const minHeight = Number.isFinite(parsedMin) && parsedMin > 0 ? parsedMin : fallbackMin;
    const maxHeight = Number.isFinite(parsedMax) && parsedMax >= minHeight ? parsedMax : fallbackMax;
    el.style.height = 'auto';
    const { height, overflow } = computeAutoTextareaHeight(el.scrollHeight, minHeight, maxHeight);
    el.style.height = `${height}px`;
    el.style.overflowY = overflow ? 'auto' : 'hidden';
  }, [current, variant]);

  useEffect(() => {
    if (!menuOpen || typeof document === 'undefined') return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setDismissedQuery(current);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [menuOpen, current]);

  function setValue(next: string) {
    if (value === undefined) setUncontrolled(next);
    onValueChange?.(next);
    setDismissedQuery(null);
    setHighlighted(0);
  }

  function applyCommand(command: PromptCommand) {
    if (onCommandSelect) {
      onCommandSelect(command);
    } else {
      setValue(command.insertText ?? `${command.label} `);
    }
    setDismissedQuery(current);
    inputRef.current?.focus();
  }

  function submitCurrent() {
    if (!canSubmit) return;
    onSubmit?.(trimmed);
    if (value === undefined) setUncontrolled('');
    setDismissedQuery(null);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (menuOpen) {
      const nextIndex = stepPromptCommandIndex(safeHighlighted, commandState.items.length, event.key);
      if (nextIndex !== null) {
        event.preventDefault();
        setHighlighted(nextIndex);
        return;
      }
      if (event.key === 'Enter' || event.key === 'Tab') {
        event.preventDefault();
        const chosen = commandState.items[safeHighlighted];
        if (chosen) applyCommand(chosen);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        setDismissedQuery(current);
        return;
      }
    }
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submitCurrent();
    }
  }

  function handleSurfaceClick(event: MouseEvent<HTMLDivElement>) {
    if (disabled) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('button, a, input, select, textarea, [role="button"], [role="option"]')) return;
    if (typeof window !== 'undefined' && window.getSelection()?.type === 'Range') return;
    inputRef.current?.focus();
  }

  const resolvedPlaceholder = placeholder ?? agentLocale.promptPlaceholder;
  const resolvedLabel = label ?? agentLocale.promptLabel;
  const resolvedSubmit = submitLabel ?? agentLocale.promptSubmit;
  const resolvedStop = stopLabel ?? agentLocale.promptStop;

  const actionButton = streaming
    ? <button
      type="button"
      className="rd-prompt-input__action rd-prompt-input__action--stop"
      aria-label={resolvedStop}
      disabled={disabled}
      onClick={onStop}>
      <SquareIcon size={13} />
    </button>
    : <button
      type="button"
      className="rd-prompt-input__action"
      data-ready={canSubmit ? '' : undefined}
      aria-label={resolvedSubmit}
      disabled={!canSubmit}
      onClick={submitCurrent}>
      <ArrowUpIcon size={15} />
    </button>;

  return <div
    ref={rootRef}
    className={`rd-prompt-input rd-prompt-input--${variant} ${className}`.trim()}
    data-disabled={disabled ? '' : undefined}
    data-streaming={streaming ? '' : undefined}>
    {menuOpen && <div
      id={listId}
      role="listbox"
      aria-label={agentLocale.promptCommandsLabel}
      data-placement={menuPlacement}
      className="rd-prompt-input__menu">
      {commandState.items.map((command, index) => <button
        key={command.id}
        id={`${listId}-${index}`}
        type="button"
        role="option"
        aria-selected={index === safeHighlighted}
        data-highlighted={index === safeHighlighted ? '' : undefined}
        className="rd-prompt-input__command"
        onMouseEnter={() => setHighlighted(index)}
        onMouseDown={event => { event.preventDefault(); applyCommand(command); }}>
        <span className="rd-prompt-input__command-main">
          <span className="rd-prompt-input__command-label">{command.label}</span>
          {command.description && <span className="rd-prompt-input__command-desc">{command.description}</span>}
        </span>
        {command.shortcut && <Kbd size="sm">{command.shortcut}</Kbd>}
      </button>)}
    </div>}
    <div className="rd-prompt-input__surface" onClick={handleSurfaceClick}>
      {attachments && <div className="rd-prompt-input__attachments">{attachments}</div>}
      <div className="rd-prompt-input__row">
        {badge && <span className="rd-prompt-input__badge">{badge}</span>}
        {leading && <span className="rd-prompt-input__slot">{leading}</span>}
        <textarea
          ref={inputRef}
          rows={variant === 'panel' ? 2 : 1}
          value={current}
          disabled={disabled}
          aria-label={resolvedLabel}
          role={commands && commands.length > 0 ? 'combobox' : undefined}
          aria-expanded={commands && commands.length > 0 ? menuOpen : undefined}
          aria-controls={menuOpen ? listId : undefined}
          aria-activedescendant={menuOpen ? `${listId}-${safeHighlighted}` : undefined}
          placeholder={resolvedPlaceholder}
          className="rd-prompt-input__field"
          onChange={event => setValue(event.currentTarget.value)}
          onKeyDown={handleKeyDown}
        />
        {variant === 'pill' && <span className="rd-prompt-input__end">
          {trailing}
          {actionButton}
        </span>}
      </div>
      {variant === 'panel' && <div className="rd-prompt-input__footer">
        <div className="rd-prompt-input__footer-start">{trailing}</div>
        {actionButton}
      </div>}
    </div>
  </div>;
}
