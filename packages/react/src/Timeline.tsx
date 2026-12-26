import type { ReactNode } from 'react';
import type { BadgeTone } from './Display';

export interface TimelineItem {
  /** 可选时间戳或阶段标签。 */
  time?: ReactNode;
  /** 节点主标题。 */
  title: ReactNode;
  /** 可选补充说明内容。 */
  description?: ReactNode;
  /** 节点语义颜色。 */
  tone?: BadgeTone;
  /** 自定义节点图标或内容（替换默认圆点）。 */
  dot?: ReactNode;
}

export interface TimelineProps {
  /** 时间轴条目列表。 */
  items: readonly TimelineItem[];
  /** 是否倒序排列条目。 */
  reverse?: boolean;
  /** 末尾附加进行中节点文案（显示旋转状态指示）。 */
  pending?: ReactNode;
  /** 时间轴区域的可访问名称。 */
  label?: string;
  /** 附加类名。 */
  className?: string;
}

export function Timeline({
  items,
  reverse = false,
  pending,
  label,
  className = '',
}: TimelineProps) {
  const ordered = reverse ? [...items].reverse() : items;

  return <ol className={`rd-timeline ${className}`.trim()} aria-label={label}>
    {ordered.map((item, index) => {
      const tone = item.tone ?? 'accent';
      const hasTail = index < ordered.length - 1 || Boolean(pending);
      return <li key={index} className="rd-timeline__item">
        <div className="rd-timeline__rail" aria-hidden="true">
          {item.dot
            ? <span className={`rd-timeline__custom-dot rd-timeline__dot--${tone}`}>{item.dot}</span>
            : <span className={`rd-timeline__dot rd-timeline__dot--${tone}`} />}
          {hasTail && <span className="rd-timeline__tail" />}
        </div>
        <div className="rd-timeline__body">
          {item.time && <div className="rd-timeline__time">{item.time}</div>}
          <div className="rd-timeline__title">{item.title}</div>
          {item.description && <div className="rd-timeline__desc">{item.description}</div>}
        </div>
      </li>;
    })}
    {pending && (
      <li className="rd-timeline__item rd-timeline__item--pending">
        <div className="rd-timeline__rail" aria-hidden="true">
          <span className="rd-timeline__spinner" />
        </div>
        <div className="rd-timeline__body">
          <div className="rd-timeline__title">{pending}</div>
        </div>
      </li>
    )}
  </ol>;
}
