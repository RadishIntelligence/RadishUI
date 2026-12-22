import { Progress as ProgressPrimitive } from 'radix-ui';

export type ProgressTone = 'accent' | 'success' | 'warning' | 'danger' | 'info';
export type ProgressSize = 'sm' | 'md' | 'lg';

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
  /** 轨道高度档位：sm 4px、md 6px、lg 10px。 */
  size?: ProgressSize;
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
  className = '',
}: ProgressProps) {
  const safeMax = max > 0 ? max : 100;
  const numericValue = typeof value === 'number' && Number.isFinite(value)
    ? Math.min(safeMax, Math.max(0, value))
    : null;
  const percent = numericValue === null ? null : (numericValue / safeMax) * 100;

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
