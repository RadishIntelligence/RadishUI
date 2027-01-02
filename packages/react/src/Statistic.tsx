import type { ReactNode } from 'react';
import { useRadishConfig } from './ConfigProvider';
import { Skeleton } from './Display';
import { TrendingDownIcon, TrendingUpIcon } from './Icons';

export type StatisticTrend = 'up' | 'down' | 'neutral';
export type StatisticSize = 'md' | 'lg';
export type StatisticTrendVariant = 'soft' | 'subtle';

export interface StatisticProps {
  /** 指标标题。 */
  title: ReactNode;
  /** 指标数值或文本；数字自动按当前语言千分位格式化。 */
  value: number | string;
  /** 小数保留位数（仅 value 为数字时生效）。 */
  precision?: number;
  /** 数值前缀（如货币符号或图标）。 */
  prefix?: ReactNode;
  /** 数值后缀（如单位 % / ms）。 */
  suffix?: ReactNode;
  /** 数值尺度：md 紧凑工作台档、lg 数据总览大数字档。 */
  size?: StatisticSize;
  /** 趋势方向：up 上升绿、down 下降红、neutral 中性。 */
  trend?: StatisticTrend;
  /** 趋势对比文案（如 '+12.4%'）。 */
  trendValue?: ReactNode;
  /** 趋势胶囊风格：soft 语义柔色底、subtle 中性底板仅箭头着色。 */
  trendVariant?: StatisticTrendVariant;
  /** 指标上下文说明（如统计周期或比较依据）。 */
  caption?: ReactNode;
  /** 底部扩展区（适合放置 Sparkline 迷你图或 Progress 进度条）。 */
  footer?: ReactNode;
  /** 加载骨架占位态。 */
  loading?: boolean;
  /** 附加类名。 */
  className?: string;
}

export function Statistic({
  title,
  value,
  precision,
  prefix,
  suffix,
  size = 'md',
  trend,
  trendValue,
  trendVariant = 'soft',
  caption,
  footer,
  loading = false,
  className = '',
}: StatisticProps) {
  const { locale } = useRadishConfig();
  const formatted = typeof value === 'number' && Number.isFinite(value)
    ? new Intl.NumberFormat(locale.code, precision !== undefined
      ? { minimumFractionDigits: precision, maximumFractionDigits: precision }
      : undefined).format(value)
    : value;

  return <div className={`rd-statistic rd-statistic--${size} ${className}`.trim()}>
    <div className="rd-statistic__title">{title}</div>
    {loading ? (
      <Skeleton width={size === 'lg' ? '156px' : '120px'} height={size === 'lg' ? '42px' : '30px'} />
    ) : (
      <div className="rd-statistic__value-row">
        {prefix && <span className="rd-statistic__affix">{prefix}</span>}
        <span className="rd-statistic__value">{formatted}</span>
        {suffix && <span className="rd-statistic__affix">{suffix}</span>}
        {trend && trendValue && (
          <span
            className={`rd-statistic__trend rd-statistic__trend--${trend} rd-statistic__trend--${trendVariant}`}>
            {trend === 'up' && <span className="rd-statistic__trend-icon" aria-hidden="true"><TrendingUpIcon size={13} /></span>}
            {trend === 'down' && <span className="rd-statistic__trend-icon" aria-hidden="true"><TrendingDownIcon size={13} /></span>}
            <span>{trendValue}</span>
          </span>
        )}
      </div>
    )}
    {caption && <div className="rd-statistic__caption">{caption}</div>}
    {footer && <div className="rd-statistic__footer">{footer}</div>}
  </div>;
}
