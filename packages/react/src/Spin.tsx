import { useEffect, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { useRadishConfig } from './ConfigProvider';

export type SpinSize = 'sm' | 'md' | 'lg';

export interface SpinProps extends ComponentPropsWithoutRef<'div'> {
  /** 是否处于加载中状态。 */
  spinning?: boolean;
  /** 指示器尺寸：sm 14px、md 20px、lg 28px。 */
  size?: SpinSize;
  /** 可选加载提示文案。 */
  tip?: ReactNode;
  /** 等待期间的可交互操作入口（如取消或重试按钮），在遮罩态下保持可聚焦。 */
  action?: ReactNode;
  /** 延迟显示加载态的毫秒数，避免短请求闪烁。 */
  delay?: number;
  /** 加载指示器的可访问名称；默认跟随 ConfigProvider 语言包。 */
  label?: string;
  /** 包裹的目标容器；传入时以半透明遮罩覆盖在内容之上。 */
  children?: ReactNode;
}

export function Spin({
  spinning = true,
  size = 'md',
  tip,
  action,
  delay = 0,
  label,
  className = '',
  children,
  ...props
}: SpinProps) {
  const { locale } = useRadishConfig();
  const [visible, setVisible] = useState(() => (delay > 0 ? false : spinning));

  useEffect(() => {
    if (!spinning) {
      setVisible(false);
      return;
    }
    if (delay <= 0) {
      setVisible(true);
      return;
    }
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [spinning, delay]);

  const accessibleLabel = label ?? (typeof tip === 'string' && tip.trim() ? tip : locale.common.loading);

  const indicator = <div className={`rd-spin__indicator rd-spin__indicator--${size}`}>
    <span className="rd-spin__status" role="status" aria-live="polite" aria-label={accessibleLabel}>
      <span className="rd-spin__ring" aria-hidden="true" />
      {tip && <span className="rd-spin__tip">{tip}</span>}
    </span>
    {action && <div className="rd-spin__action">{action}</div>}
  </div>;

  if (!children) {
    if (!visible) return null;
    return <div {...props} className={`rd-spin rd-spin--standalone ${className}`.trim()}>{indicator}</div>;
  }

  return <div {...props} className={`rd-spin rd-spin--container ${className}`.trim()} aria-busy={visible || undefined} data-spinning={visible ? '' : undefined} data-has-action={action ? '' : undefined}>
    <div className="rd-spin__content" inert={visible || undefined}>{children}</div>
    {visible && <div className="rd-spin__overlay">{indicator}</div>}
  </div>;
}
