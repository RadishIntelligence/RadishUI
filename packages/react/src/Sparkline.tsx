import type { ReactNode } from 'react';
import { buildDotMatrix, buildTickBars } from './sparklineLogic';

export type SparklineVariant = 'tick' | 'dot';
export type SparklineTone = 'accent' | 'success' | 'warning' | 'danger' | 'info';

export interface SparklineProps {
  /** 真实数值序列；为空数组时不渲染装饰性占位图。 */
  data: readonly number[];
  /** 图表的可访问名称（必填，映射到 role="img" 与 aria-label）。 */
  label: string;
  /** 形态：tick 细竖线趋势图、dot 点阵活动密度图。 */
  variant?: SparklineVariant;
  /** 聚焦区间的语义色阶。 */
  tone?: SparklineTone;
  /** 高亮聚焦区间 [起始索引, 结束索引]（闭区间）；区间外退为中性灰。 */
  highlightRange?: readonly [number, number];
  /** tick 形态的 SVG 高度（像素，范围 16–120）。 */
  height?: number;
  /** dot 形态的纵向点阵行数（范围 2–10）。 */
  rows?: number;
  /** 图表时间范围或粒度说明（如「近 14 天日均」）。 */
  caption?: ReactNode;
  /** 附加类名。 */
  className?: string;
}

export function Sparkline({
  data,
  label,
  variant = 'tick',
  tone = 'accent',
  highlightRange,
  height = 38,
  rows = 5,
  caption,
  className = '',
}: SparklineProps) {
  if (!data || data.length === 0) return null;

  if (variant === 'dot') {
    const matrix = buildDotMatrix(data, rows, highlightRange);
    return <div className={`rd-sparkline rd-sparkline--dot rd-sparkline--${tone} ${className}`.trim()}>
      {caption && <div className="rd-sparkline__caption">{caption}</div>}
      <svg
        className="rd-sparkline__svg"
        viewBox={`0 0 ${matrix.width} ${matrix.height}`}
        width="100%"
        height={matrix.height}
        preserveAspectRatio="xMinYMax meet"
        role="img"
        aria-label={label}>
        {matrix.dots.map((dot, index) => (
          <circle
            key={index}
            cx={dot.cx}
            cy={dot.cy}
            r={matrix.radius}
            className={dot.active ? 'rd-sparkline__dot--active' : 'rd-sparkline__dot--muted'}
          />
        ))}
      </svg>
    </div>;
  }

  const tick = buildTickBars(data, height, highlightRange);
  return <div className={`rd-sparkline rd-sparkline--tick rd-sparkline--${tone} ${className}`.trim()}>
    {caption && <div className="rd-sparkline__caption">{caption}</div>}
    <svg
      className="rd-sparkline__svg"
      viewBox={`0 0 ${tick.width} ${tick.height}`}
      width="100%"
      height={tick.height}
      preserveAspectRatio="none"
      role="img"
      aria-label={label}>
      {tick.bars.map((bar, index) => (
        <line
          key={index}
          x1={bar.x}
          x2={bar.x}
          y1={bar.y1}
          y2={bar.y2}
          strokeWidth={2}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className={bar.active ? 'rd-sparkline__bar--active' : 'rd-sparkline__bar--muted'}
        />
      ))}
    </svg>
  </div>;
}
