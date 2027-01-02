import { type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { enUS, useRadishConfig, zhCN } from './ConfigProvider';
import { XIcon } from './Icons';

export type FloatingPanelSurface = 'frosted' | 'solid';
export type FloatingPanelWidth = 'sm' | 'md' | 'lg';

export interface FloatingPanelProps {
  /** 面板主标题（遵循 DR-12 大 → 中 → 细层级）。 */
  title: string;
  /** 可选顶部眉标或对象编号（等宽字体，如 EQUIP · R-101）。 */
  eyebrow?: string;
  /** 可选一句事实摘要。 */
  subtitle?: string;
  /** 标题右侧状态徽标或附加操作槽。 */
  headerExtra?: ReactNode;
  /** 关闭回调；提供后渲染右上角关闭按钮并支持 Escape 关闭。 */
  onClose?: () => void;
  /** 关闭按钮可访问名称。 */
  closeLabel?: string;
  /** 面板可滚动主体内容（推荐配合 PanelWell、DescriptionList 等）。 */
  children: ReactNode;
  /** 可选固定底栏操作区。 */
  footer?: ReactNode;
  /** 表面材质：frosted 磨砂浮层（默认）或 solid 实心表面。 */
  surface?: FloatingPanelSurface;
  /** 预设宽度：sm (280px)、md (340px 默认)、lg (400px)。 */
  width?: FloatingPanelWidth;
  /** 附加类名。 */
  className?: string;
  /** 附加内联样式。 */
  style?: CSSProperties;
}

export function FloatingPanel({
  title,
  eyebrow,
  subtitle,
  headerExtra,
  onClose,
  closeLabel,
  children,
  footer,
  surface = 'frosted',
  width = 'md',
  className = '',
  style,
}: FloatingPanelProps) {
  const { locale } = useRadishConfig();
  const canvasLocale = locale.canvas ?? (locale.code === 'en' ? enUS.canvas : zhCN.canvas);
  const resolvedClose = closeLabel ?? canvasLocale.closePanel;

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape' && onClose) {
      event.preventDefault();
      onClose();
    }
  }

  return <section
    aria-label={title}
    data-surface={surface}
    data-width={width}
    className={`rd-floating-panel ${className}`.trim()}
    style={style}
    onKeyDown={handleKeyDown}>
    <header className="rd-floating-panel__header">
      <div className="rd-floating-panel__heading">
        {eyebrow && <span className="rd-floating-panel__eyebrow">{eyebrow}</span>}
        <h3 className="rd-floating-panel__title">{title}</h3>
        {subtitle && <p className="rd-floating-panel__subtitle">{subtitle}</p>}
      </div>
      {(headerExtra || onClose) && <div className="rd-floating-panel__actions">
        {headerExtra}
        {onClose && <button
          type="button"
          className="rd-floating-panel__close"
          aria-label={resolvedClose}
          onClick={onClose}>
          <XIcon size={14} />
        </button>}
      </div>}
    </header>
    <div className="rd-floating-panel__body">{children}</div>
    {footer && <footer className="rd-floating-panel__footer">{footer}</footer>}
  </section>;
}

export interface PanelWellProps {
  /** 凹陷井槽分组标题（可选）。 */
  title?: string;
  /** 标题右侧计数或状态元信息（等宽数字）。 */
  meta?: ReactNode;
  /** 井槽内部内容。 */
  children: ReactNode;
  /** 附加类名。 */
  className?: string;
}

export function PanelWell({ title, meta, children, className = '' }: PanelWellProps) {
  return <div className={`rd-panel-well ${className}`.trim()}>
    {(title || meta) && <div className="rd-panel-well__head">
      {title && <span className="rd-panel-well__title">{title}</span>}
      {meta && <span className="rd-panel-well__meta">{meta}</span>}
    </div>}
    <div className="rd-panel-well__body">{children}</div>
  </div>;
}
