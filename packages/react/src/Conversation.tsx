import { Children, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { enUS, useRadishConfig, zhCN } from './ConfigProvider';
import { ArrowDownIcon } from './Icons';
import { isNearScrollBottom } from './agentLogic';

export type MessageRole = 'user' | 'assistant' | 'system';
export type MessageStatus = 'default' | 'error';

export interface MessageProps {
  /** 消息角色：user 居右胶囊、assistant 居左结构化通栏、system 居中轻量提示。 */
  role: MessageRole;
  /** 可选角色名称或助手标签。 */
  author?: string;
  /** 可选前置头像元素。 */
  avatar?: ReactNode;
  /** 可选时间戳文本（等宽 tabular-nums）。 */
  timestamp?: string;
  /** 消息正文或组合卡片内容。 */
  children: ReactNode;
  /** 消息底部可选操作区（如复制、重试）。 */
  actions?: ReactNode;
  /** 桌面端默认静默操作区，悬停消息或键盘聚焦时显现；触屏设备始终可见。 */
  quietActions?: boolean;
  /** 消息状态：default 正常态、error 异常提示态。 */
  status?: MessageStatus;
  /** 是否处于流式生成态（呈现脉冲指示并设置 aria-busy）。 */
  streaming?: boolean;
  /** 附加类名。 */
  className?: string;
}

export function Message({
  role,
  author,
  avatar,
  timestamp,
  children,
  actions,
  quietActions = false,
  status = 'default',
  streaming = false,
  className = '',
}: MessageProps) {
  const hasMeta = Boolean(author || timestamp);
  return <article
    className={`rd-message rd-message--${role} ${className}`.trim()}
    data-role={role}
    data-status={status !== 'default' ? status : undefined}
    data-streaming={streaming ? '' : undefined}
    aria-busy={streaming || undefined}>
    {role !== 'system' && avatar && <div className="rd-message__avatar" aria-hidden="true">{avatar}</div>}
    <div className="rd-message__body">
      {hasMeta && <header className="rd-message__meta">
        {author && <span className="rd-message__author">{author}</span>}
        {timestamp && <time className="rd-message__time">{timestamp}</time>}
      </header>}
      <div className="rd-message__content">
        {children}
        {streaming && <span className="rd-message__cursor" aria-hidden="true" />}
      </div>
      {actions && <div className="rd-message__actions" data-quiet={quietActions ? '' : undefined}>{actions}</div>}
    </div>
  </article>;
}

export interface ConversationProps {
  /** 对话消息流内容（通常由若干 Message 组成）。 */
  children: ReactNode;
  /** 对话区域可访问名称。 */
  label?: string;
  /** 开启智能贴底跟随：在底部附近时自动跟随新消息，上翻查看历史时不抢滚并显示回底按钮。 */
  autoFollow?: boolean;
  /** 尚无消息时的空态占位内容。 */
  empty?: ReactNode;
  /** 悬浮回到底部按钮的文案。 */
  scrollToBottomLabel?: string;
  /** 附加类名。 */
  className?: string;
  /** 附加内联样式（如限定容器高度）。 */
  style?: CSSProperties;
}

export function Conversation({
  children,
  label,
  autoFollow = true,
  empty,
  scrollToBottomLabel,
  className = '',
  style,
}: ConversationProps) {
  const { locale } = useRadishConfig();
  const agentLocale = locale.agent ?? (locale.code === 'en' ? enUS.agent : zhCN.agent);
  const viewportRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef(true);
  const [showJump, setShowJump] = useState(false);

  const count = Children.count(children);
  const isEmpty = count === 0;

  const syncScrollState = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const nearBottom = isNearScrollBottom(el.scrollTop, el.clientHeight, el.scrollHeight);
    pinnedRef.current = nearBottom;
    setShowJump(!nearBottom);
  }, []);

  const scrollToBottom = useCallback((smooth = true) => {
    const el = viewportRef.current;
    if (!el) return;
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth && !reduce ? 'smooth' : 'auto' });
    pinnedRef.current = true;
    setShowJump(false);
  }, []);

  useEffect(() => {
    if (!autoFollow || isEmpty) return;
    if (pinnedRef.current) {
      scrollToBottom(false);
    } else {
      syncScrollState();
    }
  }, [autoFollow, count, isEmpty, scrollToBottom, syncScrollState]);

  useEffect(() => {
    if (!autoFollow || isEmpty) return;
    const listEl = listRef.current;
    if (!listEl || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      if (pinnedRef.current) {
        scrollToBottom(false);
      } else {
        syncScrollState();
      }
    });
    observer.observe(listEl);
    return () => observer.disconnect();
  }, [autoFollow, isEmpty, scrollToBottom, syncScrollState]);

  const resolvedLabel = label ?? agentLocale.conversationLabel;
  const resolvedJump = scrollToBottomLabel ?? agentLocale.scrollToBottom;

  return <div className={`rd-conversation ${className}`.trim()} style={style}>
    <div
      ref={viewportRef}
      role="log"
      aria-live="polite"
      aria-relevant="additions"
      aria-label={resolvedLabel}
      tabIndex={0}
      className="rd-conversation__viewport"
      onScroll={syncScrollState}>
      {isEmpty ? (
        empty ? <div className="rd-conversation__empty">{empty}</div> : null
      ) : (
        <div ref={listRef} className="rd-conversation__list">{children}</div>
      )}
    </div>
    {autoFollow && showJump && !isEmpty && <button
      type="button"
      className="rd-conversation__jump"
      onClick={() => scrollToBottom(true)}>
      <ArrowDownIcon size={14} />
      <span>{resolvedJump}</span>
    </button>}
  </div>;
}
