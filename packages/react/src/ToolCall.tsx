import { Children, isValidElement, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { enUS, useRadishConfig, zhCN } from './ConfigProvider';
import { CheckIcon, ChevronDownIcon, CircleXIcon, CopyIcon, WrenchIcon } from './Icons';
import {
  formatElapsedDuration,
  formatToolPayload,
  resolveToolCallAutoOpen,
  slicePayloadLines,
  summarizeToolCallStatuses,
} from './agentLogic';

export type ToolCallStatus = 'running' | 'success' | 'error';

export interface ToolCallProps {
  /** 工具名称或函数标识（如 catalog.search）。 */
  name: string;
  /** 可选人类可读目标摘要。 */
  summary?: string;
  /** 工具调用状态：running 执行中、success 已完成、error 失败。 */
  status?: ToolCallStatus;
  /** 可选前置自定义图标；未传时展示默认工具图标。 */
  icon?: ReactNode;
  /** 可选耗时文案（如 '0.4s'），使用等宽数字展示。 */
  duration?: string;
  /** 开始执行时间戳（毫秒）；running 态未传 duration 时自动按秒节流计时。 */
  startedAt?: number;
  /** 工具输入参数；对象或 JSON 字符串将自动缩进格式化，传入前请先脱敏敏感字段。 */
  args?: unknown;
  /** 工具返回结果；对象或 JSON 字符串将自动缩进格式化。 */
  result?: unknown;
  /** 失败原因说明（status="error" 时展示）。 */
  error?: string;
  /** 失败时的重试回调；提供后渲染重试按钮。 */
  onRetry?: () => void;
  /** 参数或结果块折叠前的最大展示行数（默认 8）。 */
  maxLines?: number;
  /** 受控展开状态。 */
  open?: boolean;
  /** 非受控初始展开状态；未传时默认收起，error 态配合 openOnError 自动展开。 */
  defaultOpen?: boolean;
  /** 非受控且未手动操作时，进入 error 态自动展开、重试进入 running 时自动收起。 */
  openOnError?: boolean;
  /** 展开 / 收起回调。 */
  onOpenChange?: (open: boolean) => void;
  /** 附加类名。 */
  className?: string;
}

interface PayloadBlockProps {
  label: string;
  copyLabel: string;
  copiedLabel: string;
  payload: unknown;
  maxLines: number;
  showAllLabel: (hiddenLines: number) => string;
  showLessLabel: string;
}

function PayloadBlock({
  label,
  copyLabel,
  copiedLabel,
  payload,
  maxLines,
  showAllLabel,
  showLessLabel,
}: PayloadBlockProps) {
  const formatted = useMemo(() => formatToolPayload(payload), [payload]);
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  if (!formatted) return null;
  const { visibleText, collapsible, hiddenLines } = slicePayloadLines(formatted.lines, maxLines, expanded);

  async function handleCopy() {
    if (!formatted) return;
    try {
      await navigator.clipboard?.writeText(formatted.text);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setCopied(false);
    }, 1500);
  }

  return <div className="rd-tool-call__section">
    <div className="rd-tool-call__section-head">
      <span className="rd-tool-call__section-label">{label}</span>
      <button
        type="button"
        className="rd-tool-call__copy"
        data-copied={copied ? '' : undefined}
        aria-label={copied ? copiedLabel : copyLabel}
        onClick={handleCopy}>
        <span className="rd-icon-swap" aria-hidden="true">
          <span className="rd-icon-swap__layer" data-active={copied ? 'false' : 'true'}><CopyIcon size={12} /></span>
          <span className="rd-icon-swap__layer" data-active={copied ? 'true' : 'false'}><CheckIcon size={12} /></span>
        </span>
        <span>{copied ? copiedLabel : copyLabel}</span>
      </button>
    </div>
    <div className="rd-tool-call__code-wrap" data-collapsed={collapsible && !expanded ? '' : undefined}>
      <pre className="rd-tool-call__pre"><code>{visibleText}</code></pre>
      {collapsible && !expanded && <div className="rd-tool-call__fade" aria-hidden="true" />}
    </div>
    {collapsible && <button
      type="button"
      className="rd-tool-call__expand"
      aria-expanded={expanded}
      onClick={() => setExpanded(prev => !prev)}>
      {expanded ? showLessLabel : showAllLabel(hiddenLines)}
    </button>}
  </div>;
}

export function ToolCall({
  name,
  summary,
  status = 'success',
  icon,
  duration,
  startedAt,
  args,
  result,
  error,
  onRetry,
  maxLines = 8,
  open,
  defaultOpen,
  openOnError = true,
  onOpenChange,
  className = '',
}: ToolCallProps) {
  const { locale } = useRadishConfig();
  const agentLocale = locale.agent ?? (locale.code === 'en' ? enUS.agent : zhCN.agent);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(
    () => defaultOpen ?? (openOnError && status === 'error'),
  );
  const [elapsedLabel, setElapsedLabel] = useState<string | null>(null);
  const userInteractedRef = useRef(false);
  const wasRunningRef = useRef(status === 'running');
  const prevStatusRef = useRef(status);
  const panelId = useId();
  const isOpen = open !== undefined ? open : uncontrolledOpen;

  useEffect(() => {
    const next = resolveToolCallAutoOpen({
      prevStatus: prevStatusRef.current,
      nextStatus: status,
      userInteracted: userInteractedRef.current,
      controlled: open !== undefined,
      openOnError,
    });
    prevStatusRef.current = status;
    if (next !== null) setUncontrolledOpen(next);
  }, [status, open, openOnError]);

  useEffect(() => {
    if (duration !== undefined || startedAt === undefined) {
      setElapsedLabel(null);
      return;
    }
    if (status === 'running') {
      wasRunningRef.current = true;
      const tick = () => setElapsedLabel(formatElapsedDuration(Date.now() - startedAt));
      tick();
      const timer = window.setInterval(tick, 1000);
      return () => window.clearInterval(timer);
    }
    if (wasRunningRef.current) {
      setElapsedLabel(formatElapsedDuration(Date.now() - startedAt));
    }
  }, [duration, startedAt, status]);

  function toggle() {
    userInteractedRef.current = true;
    const next = !isOpen;
    if (open === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  const resolvedDuration = duration ?? elapsedLabel ?? undefined;
  const hasBody = args !== undefined || result !== undefined || Boolean(error) || status === 'running';
  const liveText = status === 'running'
    ? agentLocale.toolStatusRunning(name)
    : status === 'error'
      ? agentLocale.toolStatusError(name)
      : '';

  return <div
    className={`rd-tool-call ${className}`.trim()}
    data-status={status}
    data-open={isOpen ? '' : undefined}>
    <button
      type="button"
      className="rd-tool-call__trigger"
      aria-expanded={isOpen}
      aria-controls={panelId}
      disabled={!hasBody}
      onClick={toggle}>
      <span className="rd-tool-call__icon" aria-hidden="true">
        {icon ?? <WrenchIcon size={13} />}
      </span>
      <span className="rd-tool-call__name">{name}</span>
      {summary && <span className="rd-tool-call__summary">{summary}</span>}
      <span className="rd-tool-call__end">
        <span className="rd-tool-call__state" aria-hidden="true">
          {status === 'running' && <span className="rd-tool-call__spinner" />}
          {status === 'success' && <CheckIcon size={12} />}
          {status === 'error' && <CircleXIcon size={12} />}
        </span>
        {status === 'error' && <span className="rd-tool-call__failed-label">{agentLocale.toolFailed}</span>}
        {resolvedDuration && <span className="rd-tool-call__duration">{resolvedDuration}</span>}
        {hasBody && <ChevronDownIcon size={13} className="rd-tool-call__caret" aria-hidden="true" />}
      </span>
    </button>
    <div
      className="rd-tool-call__collapse"
      data-open={isOpen ? '' : undefined}
      aria-hidden={!isOpen || undefined}
      inert={!isOpen || undefined}>
      <div className="rd-tool-call__collapse-inner">
        <div id={panelId} role="region" aria-label={name} className="rd-tool-call__body">
          {args !== undefined && <PayloadBlock
            label={agentLocale.toolArgs}
            copyLabel={agentLocale.toolCopyArgs}
            copiedLabel={agentLocale.actionsCopied}
            payload={args}
            maxLines={maxLines}
            showAllLabel={agentLocale.toolShowAll}
            showLessLabel={agentLocale.toolShowLess}
          />}
          {result !== undefined ? <PayloadBlock
            label={agentLocale.toolResult}
            copyLabel={agentLocale.toolCopyResult}
            copiedLabel={agentLocale.actionsCopied}
            payload={result}
            maxLines={maxLines}
            showAllLabel={agentLocale.toolShowAll}
            showLessLabel={agentLocale.toolShowLess}
          /> : status === 'running' ? <div className="rd-tool-call__waiting">{agentLocale.toolWaiting}</div> : null}
          {status === 'error' && (error || onRetry) && <div className="rd-tool-call__error">
            {error && <span className="rd-tool-call__error-text">{error}</span>}
            {onRetry && <button type="button" className="rd-tool-call__retry" onClick={onRetry}>
              {agentLocale.toolRetry}
            </button>}
          </div>}
        </div>
      </div>
    </div>
    <span className="rd-sr-only" role="status" aria-live="polite" aria-atomic="true">{liveText}</span>
  </div>;
}

export interface ToolCallGroupProps {
  /** 一组 ToolCall 子元素。 */
  children: ReactNode;
  /** 完成态自定义折叠标题；未传时按子项数量自动生成。 */
  label?: string;
  /** 进行态自定义折叠标题。 */
  runningLabel?: string;
  /** 可选聚合总耗时（等宽数字）。 */
  duration?: string;
  /** 受控展开状态。 */
  open?: boolean;
  /** 非受控初始展开状态；未传时在含运行或报错子项时展开，全部成功时折叠。 */
  defaultOpen?: boolean;
  /** 展开 / 收起回调。 */
  onOpenChange?: (open: boolean) => void;
  /** 附加类名。 */
  className?: string;
}

export function ToolCallGroup({
  children,
  label,
  runningLabel,
  duration,
  open,
  defaultOpen,
  onOpenChange,
  className = '',
}: ToolCallGroupProps) {
  const { locale } = useRadishConfig();
  const agentLocale = locale.agent ?? (locale.code === 'en' ? enUS.agent : zhCN.agent);
  const statuses: ToolCallStatus[] = [];
  Children.forEach(children, child => {
    if (isValidElement<ToolCallProps>(child)) {
      statuses.push(child.props.status ?? 'success');
    }
  });
  const stats = summarizeToolCallStatuses(statuses);
  const isRunning = stats.running > 0;
  const hasError = stats.error > 0;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(
    () => defaultOpen ?? (isRunning || hasError),
  );
  const regionId = useId();
  const isOpen = open !== undefined ? open : uncontrolledOpen;

  function toggle() {
    const next = !isOpen;
    if (open === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  const resolvedLabel = isRunning
    ? (runningLabel ?? agentLocale.toolGroupRunning(stats.total))
    : (label ?? agentLocale.toolGroupDone(stats.total));

  return <div
    className={`rd-tool-group ${className}`.trim()}
    data-status={isRunning ? 'running' : hasError ? 'error' : 'success'}
    data-open={isOpen ? '' : undefined}>
    <button
      type="button"
      className="rd-tool-group__trigger"
      aria-expanded={isOpen}
      aria-controls={regionId}
      onClick={toggle}>
      <span className="rd-tool-group__indicator" aria-hidden="true" />
      <span className="rd-tool-group__label">{resolvedLabel}</span>
      {duration && <span className="rd-tool-group__duration">{duration}</span>}
      <ChevronDownIcon size={14} className="rd-tool-group__caret" aria-hidden="true" />
    </button>
    <div
      className="rd-tool-group__collapse"
      data-open={isOpen ? '' : undefined}
      aria-hidden={!isOpen || undefined}
      inert={!isOpen || undefined}>
      <div className="rd-tool-group__collapse-inner">
        <div id={regionId} role="region" aria-label={resolvedLabel} className="rd-tool-group__list">
          {children}
        </div>
      </div>
    </div>
  </div>;
}
