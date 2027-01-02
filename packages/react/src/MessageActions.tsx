import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { enUS, useRadishConfig, zhCN } from './ConfigProvider';
import {
  CheckIcon, ChevronLeftIcon, ChevronRightIcon, CopyIcon,
  RotateCwIcon, ThumbsDownIcon, ThumbsUpIcon,
} from './Icons';
import { clampMessageVersion } from './agentLogic';

export type MessageFeedbackValue = 'up' | 'down' | null;

export interface MessageActionsProps {
  /** 待复制的纯文本内容；提供后展示一键复制按钮。 */
  copyText?: string;
  /** 复制时触发的可选回调（未传 copyText 时可完全由调用方接管复制）。 */
  onCopy?: () => void;
  /** 重新生成回调；提供后展示重新生成按钮。 */
  onRegenerate?: () => void;
  /** 是否处于重新生成中（旋转图标并防重入）。 */
  regenerating?: boolean;
  /** 受控正负反馈值。 */
  feedback?: MessageFeedbackValue;
  /** 非受控初始反馈值。 */
  defaultFeedback?: MessageFeedbackValue;
  /** 反馈变化回调；提供后展示赞 / 踩按钮，点击原因胶囊时携带 reason。 */
  onFeedback?: (value: MessageFeedbackValue, reason?: string) => void;
  /** 点踩后展开的快捷原因胶囊列表。 */
  feedbackReasons?: readonly string[];
  /** 当前消息版本序号（1-based）；需配合 versionCount >= 2 使用。 */
  version?: number;
  /** 总版本数；>= 2 时呈现 ‹ current / total › 版本切换器。 */
  versionCount?: number;
  /** 切换版本回调（接收 1-based 目标序号）。 */
  onVersionChange?: (nextVersion: number) => void;
  /** 桌面端默认静默降低透明度，悬停消息或聚焦时显现；触屏设备始终可见。 */
  quiet?: boolean;
  /** 工具栏末尾附加自定义操作槽。 */
  extra?: ReactNode;
  /** 附加类名。 */
  className?: string;
}

export function MessageActions({
  copyText,
  onCopy,
  onRegenerate,
  regenerating = false,
  feedback,
  defaultFeedback = null,
  onFeedback,
  feedbackReasons,
  version,
  versionCount,
  onVersionChange,
  quiet = false,
  extra,
  className = '',
}: MessageActionsProps) {
  const { locale } = useRadishConfig();
  const agentLocale = locale.agent ?? (locale.code === 'en' ? enUS.agent : zhCN.agent);
  const [copied, setCopied] = useState(false);
  const [uncontrolledFeedback, setUncontrolledFeedback] = useState<MessageFeedbackValue>(defaultFeedback);
  const [reasonsOpen, setReasonsOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const copyTimerRef = useRef<number | null>(null);
  const downBtnRef = useRef<HTMLButtonElement>(null);
  const reasonsId = useId();

  useEffect(() => () => {
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
  }, []);

  const currentFeedback = feedback !== undefined ? feedback : uncontrolledFeedback;
  const ver = clampMessageVersion(version, versionCount);
  const showCopy = copyText !== undefined || Boolean(onCopy);
  const showFeedback = Boolean(onFeedback);
  const hasReasons = Boolean(feedbackReasons && feedbackReasons.length > 0);

  async function handleCopy() {
    if (copyText !== undefined) {
      try {
        await navigator.clipboard?.writeText(copyText);
      } catch {
        // Ignore clipboard permission denials cleanly.
      }
    }
    onCopy?.();
    setCopied(true);
    setAnnouncement(agentLocale.actionsCopied);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null;
      setCopied(false);
    }, 1600);
  }

  function handleFeedbackClick(target: 'up' | 'down') {
    const next: MessageFeedbackValue = currentFeedback === target ? null : target;
    if (feedback === undefined) setUncontrolledFeedback(next);
    onFeedback?.(next);
    if (target === 'down' && next === 'down' && hasReasons) {
      setReasonsOpen(true);
    } else {
      setReasonsOpen(false);
    }
  }

  function handleSelectReason(reason: string) {
    if (feedback === undefined) setUncontrolledFeedback('down');
    onFeedback?.('down', reason);
    setReasonsOpen(false);
    downBtnRef.current?.focus({ preventScroll: true });
  }

  function handleReasonsKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      setReasonsOpen(false);
      downBtnRef.current?.focus({ preventScroll: true });
    }
  }

  function stepVersion(delta: -1 | 1) {
    if (!ver.visible || !onVersionChange) return;
    const next = ver.current + delta;
    if (next < 1 || next > ver.total) return;
    onVersionChange(next);
    setAnnouncement(agentLocale.actionsVersionLabel(next, ver.total));
  }

  return <div
    className={`rd-message-actions ${className}`.trim()}
    data-quiet={quiet ? '' : undefined}>
    <div className="rd-message-actions__bar" role="toolbar" aria-label={agentLocale.actionsToolbar}>
      {showCopy && <button
        type="button"
        className="rd-message-actions__btn"
        data-copied={copied ? '' : undefined}
        aria-label={copied ? agentLocale.actionsCopied : agentLocale.actionsCopy}
        title={copied ? agentLocale.actionsCopied : agentLocale.actionsCopy}
        onClick={handleCopy}>
        <span className="rd-icon-swap" aria-hidden="true">
          <span className="rd-icon-swap__layer" data-active={copied ? 'false' : 'true'}><CopyIcon size={14} /></span>
          <span className="rd-icon-swap__layer" data-active={copied ? 'true' : 'false'}><CheckIcon size={14} /></span>
        </span>
      </button>}
      {onRegenerate && <button
        type="button"
        className="rd-message-actions__btn"
        data-regenerating={regenerating ? '' : undefined}
        aria-label={agentLocale.actionsRegenerate}
        title={agentLocale.actionsRegenerate}
        aria-busy={regenerating || undefined}
        aria-disabled={regenerating || undefined}
        onClick={() => { if (!regenerating) onRegenerate(); }}>
        <RotateCwIcon size={14} className="rd-message-actions__spin-icon" />
      </button>}
      {ver.visible && <div className="rd-message-actions__versions" role="group" aria-label={agentLocale.actionsVersionLabel(ver.current, ver.total)}>
        <button
          type="button"
          className="rd-message-actions__btn rd-message-actions__ver-btn"
          aria-label={agentLocale.actionsPrevVersion}
          disabled={!ver.canPrev || !onVersionChange}
          onClick={() => stepVersion(-1)}>
          <ChevronLeftIcon size={13} />
        </button>
        <span className="rd-message-actions__ver-text">{`${ver.current} / ${ver.total}`}</span>
        <button
          type="button"
          className="rd-message-actions__btn rd-message-actions__ver-btn"
          aria-label={agentLocale.actionsNextVersion}
          disabled={!ver.canNext || !onVersionChange}
          onClick={() => stepVersion(1)}>
          <ChevronRightIcon size={13} />
        </button>
      </div>}
      {showFeedback && <>
        <button
          type="button"
          className="rd-message-actions__btn"
          data-active={currentFeedback === 'up' ? '' : undefined}
          aria-pressed={currentFeedback === 'up'}
          aria-label={agentLocale.actionsHelpful}
          title={agentLocale.actionsHelpful}
          onClick={() => handleFeedbackClick('up')}>
          <ThumbsUpIcon size={14} />
        </button>
        <button
          ref={downBtnRef}
          type="button"
          className="rd-message-actions__btn"
          data-active={currentFeedback === 'down' ? '' : undefined}
          aria-pressed={currentFeedback === 'down'}
          aria-expanded={hasReasons ? reasonsOpen : undefined}
          aria-controls={hasReasons ? reasonsId : undefined}
          aria-label={agentLocale.actionsUnhelpful}
          title={agentLocale.actionsUnhelpful}
          onClick={() => handleFeedbackClick('down')}>
          <ThumbsDownIcon size={14} />
        </button>
      </>}
      {extra && <span className="rd-message-actions__extra">{extra}</span>}
    </div>
    {hasReasons && <div
      id={reasonsId}
      className="rd-message-actions__reasons-wrap"
      data-open={reasonsOpen ? '' : undefined}
      aria-hidden={!reasonsOpen || undefined}
      inert={!reasonsOpen || undefined}
      onKeyDown={handleReasonsKeyDown}>
      <div className="rd-message-actions__reasons-inner">
        <div className="rd-message-actions__reasons" role="group" aria-label={agentLocale.actionsFeedbackPrompt}>
          {feedbackReasons?.map(reason => <button
            key={reason}
            type="button"
            className="rd-message-actions__reason"
            onClick={() => handleSelectReason(reason)}>
            {reason}
          </button>)}
        </div>
      </div>
    </div>}
    <span className="rd-sr-only" role="status" aria-live="polite" aria-atomic="true">{announcement}</span>
  </div>;
}
