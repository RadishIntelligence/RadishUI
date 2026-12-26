import type { ReactNode } from 'react';
import { CheckIcon, XIcon } from './Icons';

export type StepStatus = 'wait' | 'process' | 'finish' | 'error';
export type StepsOrientation = 'horizontal' | 'vertical';
export type StepsVariant = 'default' | 'dot';

export interface StepItem {
  /** 步骤标题。 */
  title: ReactNode;
  /** 可选步骤说明。 */
  description?: ReactNode;
  /** 可选自定义图标（覆盖默认数字序号）。 */
  icon?: ReactNode;
  /** 单独覆盖该步骤状态。 */
  status?: StepStatus;
  /** 禁用点击跳转。 */
  disabled?: boolean;
}

export interface StepsProps {
  /** 步骤条目列表。 */
  items: readonly StepItem[];
  /** 当前所处步骤索引（从 0 开始）。 */
  current?: number;
  /** 当前步骤的状态；用于标记错误态。 */
  status?: StepStatus;
  /** 排列方向：horizontal 水平（窄屏自动退化纵向）或 vertical 垂直。 */
  orientation?: StepsOrientation;
  /** 外观形态：default 序号圆环或 dot 极简点状。 */
  variant?: StepsVariant;
  /** 传入后允许点击步骤项切换（禁用项除外）。 */
  onStepClick?: (index: number) => void;
  /** 步骤条的可访问名称。 */
  label?: string;
  /** 附加类名。 */
  className?: string;
}

export function Steps({
  items,
  current = 0,
  status = 'process',
  orientation = 'horizontal',
  variant = 'default',
  onStepClick,
  label,
  className = '',
}: StepsProps) {
  return <ol
    className={`rd-steps rd-steps--${orientation} rd-steps--${variant} ${className}`.trim()}
    aria-label={label}>
    {items.map((item, index) => {
      const resolvedStatus: StepStatus = item.status ?? (
        index < current ? 'finish' : index === current ? status : 'wait'
      );
      const clickable = Boolean(onStepClick && !item.disabled);
      const indicator = variant === 'dot'
        ? <span className="rd-steps__dot" aria-hidden="true" />
        : <span className="rd-steps__icon" aria-hidden="true">
          {item.icon ?? (resolvedStatus === 'finish'
            ? <CheckIcon size={14} />
            : resolvedStatus === 'error'
              ? <XIcon size={14} />
              : index + 1)}
        </span>;

      const body = <>
        {indicator}
        <span className="rd-steps__content">
          <span className="rd-steps__title">{item.title}</span>
          {item.description && <span className="rd-steps__desc">{item.description}</span>}
        </span>
      </>;

      return <li
        key={index}
        className="rd-steps__item"
        data-status={resolvedStatus}
        data-disabled={item.disabled ? '' : undefined}
        aria-disabled={item.disabled || undefined}
        aria-current={index === current ? 'step' : undefined}>
        {clickable ? (
          <button type="button" className="rd-steps__trigger" onClick={() => onStepClick?.(index)}>
            {body}
          </button>
        ) : (
          <div className="rd-steps__static">{body}</div>
        )}
        {index < items.length - 1 && <span className="rd-steps__connector" aria-hidden="true" />}
      </li>;
    })}
  </ol>;
}
