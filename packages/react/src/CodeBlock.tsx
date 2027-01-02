import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useRadishConfig } from './ConfigProvider';
import { CheckIcon, ChevronDownIcon, CopyIcon } from './Icons';
import { parseCodeLines, resolveVisibleLines } from './codeBlockLogic';

export type { CodeBlockDiffKind } from './codeBlockLogic';

export interface CodeBlockProps {
  /** 代码正文字符串（同时作为一键复制与行数计算来源）。 */
  code: string;
  /** 语言标识，展示于顶栏标签（如 tsx、json、diff）。 */
  language?: string;
  /** 可选标题或文件路径（如 src/Button.tsx）。 */
  title?: string;
  /** 是否启用 Diff 模式：按行首 + / - 着色增删行并统计增删行数。 */
  diff?: boolean;
  /** 是否显示左侧等宽行号。 */
  showLineNumbers?: boolean;
  /** 需要重点高亮的 1-based 行号列表。 */
  highlightLines?: readonly number[];
  /** 是否显示一键复制按钮。 */
  copyable?: boolean;
  /** 折叠时最多展示的行数；超出后显示展开 / 收起控制条。 */
  maxLines?: number;
  /** 超过 maxLines 时默认是否展开。 */
  defaultExpanded?: boolean;
  /** 是否允许长行自动折行；关闭时保持横向滚动。 */
  wrapLines?: boolean;
  /** 顶栏右侧可选扩展操作槽。 */
  actions?: ReactNode;
  /** 自定义单行内容渲染（便于消费方按需接入外部语法高亮器，核心包零高亮依赖）。 */
  renderLine?: (line: string, lineNumber: number) => ReactNode;
  /** 附加类名。 */
  className?: string;
}

export function CodeBlock({
  code,
  language,
  title,
  diff = false,
  showLineNumbers = false,
  highlightLines,
  copyable = true,
  maxLines,
  defaultExpanded = false,
  wrapLines = false,
  actions,
  renderLine,
  className = '',
}: CodeBlockProps) {
  const { locale } = useRadishConfig();
  const isEnglish = locale.typography.copy === 'Copy';
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(defaultExpanded);
  const copyTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
  }, []);

  const parsed = useMemo(
    () => parseCodeLines(code, diff, highlightLines),
    [code, diff, highlightLines],
  );
  const { visibleLines, collapsible, hiddenCount } = useMemo(
    () => resolveVisibleLines(parsed.lines, maxLines, expanded),
    [parsed.lines, maxLines, expanded],
  );

  async function handleCopy() {
    try {
      await navigator.clipboard?.writeText(code);
    } catch {
      // Fallback gracefully when clipboard permissions are unavailable.
    }
    setCopied(true);
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => {
      copyTimer.current = null;
      setCopied(false);
    }, 1800);
  }

  const showDiffStats = diff && (parsed.added > 0 || parsed.removed > 0);
  const hasHeader = Boolean(title || language || showDiffStats || copyable || actions);
  const expandLabel = expanded
    ? (isEnglish ? 'Collapse code' : '收起代码')
    : (isEnglish ? `Show ${hiddenCount} more lines` : `展开其余 ${hiddenCount} 行`);

  return <div
    className={`rd-code-block ${className}`.trim()}
    data-diff={diff ? '' : undefined}
    data-wrap={wrapLines ? '' : undefined}
    data-collapsed={collapsible && !expanded ? '' : undefined}>
    {hasHeader && <div className="rd-code-block__header">
      <div className="rd-code-block__meta">
        {title && <span className="rd-code-block__title">{title}</span>}
        {language && <span className="rd-code-block__lang">{language}</span>}
        {showDiffStats && <span className="rd-code-block__stats" aria-label={isEnglish
          ? `${parsed.added} additions, ${parsed.removed} deletions`
          : `新增 ${parsed.added} 行，删除 ${parsed.removed} 行`}>
          {parsed.added > 0 && <span className="rd-code-block__stat rd-code-block__stat--add">+{parsed.added}</span>}
          {parsed.removed > 0 && <span className="rd-code-block__stat rd-code-block__stat--remove">-{parsed.removed}</span>}
        </span>}
      </div>
      <div className="rd-code-block__actions">
        {actions}
        {copyable && <button
          type="button"
          className="rd-code-block__copy"
          data-copied={copied ? '' : undefined}
          aria-label={copied ? locale.typography.copied : locale.typography.copy}
          onClick={handleCopy}>
          <span className="rd-icon-swap" aria-hidden="true">
            <span className="rd-icon-swap__layer" data-active={copied ? 'false' : 'true'}><CopyIcon size={14} /></span>
            <span className="rd-icon-swap__layer" data-active={copied ? 'true' : 'false'}><CheckIcon size={14} /></span>
          </span>
          <span>{copied ? locale.typography.copied : locale.typography.copy}</span>
        </button>}
      </div>
    </div>}
    <div className="rd-code-block__body">
      <pre className="rd-code-block__pre" tabIndex={0}>
        <code className="rd-code-block__code">
          {visibleLines.map(line => <span
            key={line.number}
            className="rd-code-block__line"
            data-diff={line.diffKind !== 'context' ? line.diffKind : undefined}
            data-highlighted={line.highlighted ? '' : undefined}>
            {showLineNumbers && <span className="rd-code-block__ln" aria-hidden="true">{line.number}</span>}
            <span className="rd-code-block__text">
              {renderLine ? renderLine(line.text, line.number) : (line.text.length > 0 ? line.text : ' ')}
            </span>
          </span>)}
        </code>
      </pre>
      {collapsible && !expanded && <div className="rd-code-block__fade" aria-hidden="true" />}
    </div>
    {collapsible && <button
      type="button"
      className="rd-code-block__toggle"
      aria-expanded={expanded}
      onClick={() => setExpanded(prev => !prev)}>
      <ChevronDownIcon size={14} className="rd-code-block__toggle-icon" aria-hidden="true" />
      <span>{expandLabel}</span>
    </button>}
  </div>;
}
