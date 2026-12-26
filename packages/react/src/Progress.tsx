import type { ReactNode } from 'react';
import { Progress as ProgressPrimitive } from 'radix-ui';

export type ProgressTone = 'accent' | 'success' | 'warning' | 'danger' | 'info';
export type ProgressSize = 'sm' | 'md' | 'lg';
export type ProgressType = 'line' | 'circle' | 'dashboard';

export interface ProgressProps {
  /** 当前进度值（0–max）；传 null 或 undefined 时进入不定态加载。 */
  value?: number | null;
  /** 最大值。 */
  max?: number;
  /** 进度条的可访问名称。 */
  label: string;
  /** 自定义辅助技术朗读文本。 */
  getValueLabel?(value: number, max: number): string;
  /** 语义色阶。 */
  tone?: ProgressTone;
  /** 线性轨道高度档位：sm 4px、md 6px、lg 10px。 */
  size?: ProgressSize;
  /** 形态：line 线性、circle 环形、dashboard 底部开口仪表盘。 */
  type?: ProgressType;
  /** circle / dashboard 形态下的直径（像素）。 */
  diameter?: number;
  /** circle / dashboard 形态下的弧线粗细（像素）。 */
  strokeWidth?: number;
  /** circle / dashboard 形态下是否居中显示进度文案。 */
  showInfo?: boolean;
  /** 自定义进度数值展示格式。 */
  format?: (percent: number) => ReactNode;
  /** 附加类名。 */
  className?: string;
}

export function Progress({
  value = null,
  max = 100,
  label,
  getValueLabel,
  tone = 'accent',
  size = 'md',
  type = 'line',
  diameter = 96,
  strokeWidth = 7,
  showInfo = true,
  format,
  className = '',
}: ProgressProps) {
  const safeMax = max > 0 ? max : 100;
  const numericValue = typeof value === 'number' && Number.isFinite(value)
    ? Math.min(safeMax, Math.max(0, value))
    : null;
  const percent = numericValue === null ? null : (numericValue / safeMax) * 100;

  if (type === 'line') {
    return <ProgressPrimitive.Root
      className={`rd-progress rd-progress--${tone} rd-progress--${size} ${className}`.trim()}
      value={numericValue}
      max={safeMax}
      aria-label={label}
      getValueLabel={getValueLabel}>
      <ProgressPrimitive.Indicator
        className="rd-progress__indicator"
        style={percent === null ? undefined : { transform: `translateX(-${100 - percent}%)` }}
      />
    </ProgressPrimitive.Root>;
  }

  const radius = Math.max(8, (diameter - strokeWidth) / 2);
  const circumference = 2 * Math.PI * radius;
  const gapRatio = type === 'dashboard' ? 0.25 : 0;
  const arcLength = circumference * (1 - gapRatio);
  const clampedPercent = percent ?? 25;
  const filledLength = arcLength * (clampedPercent / 100);
  const rotation = type === 'dashboard' ? 135 : -90;
  const roundedPercent = Math.round(percent ?? 0);

  return <ProgressPrimitive.Root
    className={`rd-progress-ring rd-progress--${tone} ${className}`.trim()}
    style={{ width: diameter, height: diameter }}
    value={numericValue}
    max={safeMax}
    aria-label={label}
    getValueLabel={getValueLabel}>
    <svg viewBox={`0 0 ${diameter} ${diameter}`} width={diameter} height={diameter} className="rd-progress-ring__svg" aria-hidden="true">
      <circle
        className="rd-progress-ring__track"
        cx={diameter / 2}
        cy={diameter / 2}
        r={radius}
        strokeWidth={strokeWidth}
        strokeDasharray={`${arcLength} ${circumference}`}
        transform={`rotate(${rotation} ${diameter / 2} ${diameter / 2})`}
      />
      <circle
        className="rd-progress-ring__bar"
        cx={diameter / 2}
        cy={diameter / 2}
        r={radius}
        strokeWidth={strokeWidth}
        strokeDasharray={`${filledLength} ${circumference}`}
        transform={`rotate(${rotation} ${diameter / 2} ${diameter / 2})`}
      />
    </svg>
    {showInfo && (
      <span className="rd-progress-ring__info" aria-hidden="true">
        {format ? format(roundedPercent) : (percent === null ? '…' : `${roundedPercent}%`)}
      </span>
    )}
  </ProgressPrimitive.Root>;
}
