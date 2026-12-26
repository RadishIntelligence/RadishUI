import type { ReactNode } from 'react';
import { useRadishConfig } from './ConfigProvider';
import { Skeleton } from './Display';
import { TrendingDownIcon, TrendingUpIcon } from './Icons';

export type StatisticTrend = 'up' | 'down' | 'neutral';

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
  /** 趋势方向：up 上升绿、down 下降红、neutral 中性。 */
  trend?: StatisticTrend;
  /** 趋势对比文案（如 '+12.4%'）。 */
  trendValue?: ReactNode;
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
  trend,
  trendValue,
  loading = false,
  className = '',
}: StatisticProps) {
  const { locale } = useRadishConfig();
  const formatted = typeof value === 'number' && Number.isFinite(value)
    ? new Intl.NumberFormat(locale.code, precision !== undefined
      ? { minimumFractionDigits: precision, maximumFractionDigits: precision }
      : undefined).format(value)
    : value;

  return <div className={`rd-statistic ${className}`.trim()}>
    <div className="rd-statistic__title">{title}</div>
    {loading ? (
      <Skeleton width="120px" height="30px" />
    ) : (
      <div className="rd-statistic__value-row">
        {prefix && <span className="rd-statistic__affix">{prefix}</span>}
        <span className="rd-statistic__value">{formatted}</span>
        {suffix && <span className="rd-statistic__affix">{suffix}</span>}
        {trend && trendValue && (
          <span className={`rd-statistic__trend rd-statistic__trend--${trend}`}>
            {trend === 'up' && <TrendingUpIcon size={13} />}
            {trend === 'down' && <TrendingDownIcon size={13} />}
            <span>{trendValue}</span>
          </span>
        )}
      </div>
    )}
  </div>;
}
