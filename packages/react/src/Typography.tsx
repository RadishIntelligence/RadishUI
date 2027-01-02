import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useRadishConfig } from './ConfigProvider';
import { CheckIcon, CopyIcon } from './Icons';

export type TypographyTone = 'default' | 'secondary' | 'tertiary' | 'accent' | 'success' | 'warning' | 'danger';
export type TypographyHeadingLevel = 1 | 2 | 3 | 4 | 5;

export interface TypographyTitleProps {
  /** 标题语义层级（渲染为原生 h1–h5）。 */
  level?: TypographyHeadingLevel;
  /** 语义色调。 */
  tone?: TypographyTone;
  /** 单行或多行截断（传 true 为单行，传数字为最大行数）。 */
  ellipsis?: boolean | number;
  /** 标题文本内容。 */
  children: ReactNode;
  /** 附加类名。 */
  className?: string;
}

export interface TypographyTextProps {
  /** 语义色调。 */
  tone?: TypographyTone;
  /** 加粗强调。 */
  strong?: boolean;
  /** 行内等宽代码样式。 */
  code?: boolean;
  /** 删除线样式。 */
  del?: boolean;
  /** 下划线样式。 */
  underline?: boolean;
  /** 启用一键复制按钮（传字符串可自定义复制文本）。 */
  copyable?: boolean | string;
  /** 单行或多行截断。 */
  ellipsis?: boolean | number;
  /** 文本内容。 */
  children: ReactNode;
  /** 附加类名。 */
  className?: string;
}

export interface TypographyParagraphProps {
  /** 语义色调。 */
  tone?: TypographyTone;
  /** 启用一键复制按钮（传字符串可自定义复制文本）。 */
  copyable?: boolean | string;
  /** 单行或多行截断。 */
  ellipsis?: boolean | number;
  /** 段落内容。 */
  children: ReactNode;
  /** 附加类名。 */
  className?: string;
}

function ellipsisStyle(ellipsis?: boolean | number): CSSProperties | undefined {
  if (!ellipsis) return undefined;
  const rows = typeof ellipsis === 'number' ? Math.max(1, ellipsis) : 1;
  return {
    display: '-webkit-box',
    WebkitLineClamp: rows,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  };
}

function CopyAction({ text }: { text: string }) {
  const { locale } = useRadishConfig();
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Fallback gracefully when clipboard permissions are unavailable.
    }
    setCopied(true);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setCopied(false);
    }, 1800);
  }

  return <button
    type="button"
    className="rd-typography__copy"
    data-copied={copied ? '' : undefined}
    aria-label={copied ? locale.typography.copied : locale.typography.copy}
    onClick={handleCopy}>
    <span className="rd-icon-swap" aria-hidden="true">
      <span className="rd-icon-swap__layer" data-active={copied ? 'false' : 'true'}><CopyIcon size={13} /></span>
      <span className="rd-icon-swap__layer" data-active={copied ? 'true' : 'false'}><CheckIcon size={13} /></span>
    </span>
  </button>;
}

export function TypographyTitle({
  level = 2,
  tone = 'default',
  ellipsis = false,
  children,
  className = '',
}: TypographyTitleProps) {
  const Tag = `h${level}` as const;
  return <Tag
    className={`rd-typography-title rd-typography-title--h${level} rd-typography--${tone} ${className}`.trim()}
    style={ellipsisStyle(ellipsis)}>
    {children}
  </Tag>;
}

export function TypographyText({
  tone = 'default',
  strong = false,
  code = false,
  del = false,
  underline = false,
  copyable = false,
  ellipsis = false,
  children,
  className = '',
}: TypographyTextProps) {
  let content: ReactNode = children;
  if (code) content = <code className="rd-typography__code">{content}</code>;
  if (del) content = <del>{content}</del>;
  if (underline) content = <u>{content}</u>;
  if (strong) content = <strong>{content}</strong>;

  const copyText = typeof copyable === 'string' ? copyable : (typeof children === 'string' ? children : '');

  return <span className={`rd-typography-text rd-typography--${tone} ${className}`.trim()}>
    <span className="rd-typography__inner" style={ellipsisStyle(ellipsis)}>{content}</span>
    {Boolean(copyable) && copyText && <CopyAction text={copyText} />}
  </span>;
}

export function TypographyParagraph({
  tone = 'default',
  copyable = false,
  ellipsis = false,
  children,
  className = '',
}: TypographyParagraphProps) {
  const copyText = typeof copyable === 'string' ? copyable : (typeof children === 'string' ? children : '');
  return <p className={`rd-typography-paragraph rd-typography--${tone} ${className}`.trim()}>
    <span className="rd-typography__inner" style={ellipsisStyle(ellipsis)}>{children}</span>
    {Boolean(copyable) && copyText && <CopyAction text={copyText} />}
  </p>;
}

export const Typography = {
  Title: TypographyTitle,
  Text: TypographyText,
  Paragraph: TypographyParagraph,
};
