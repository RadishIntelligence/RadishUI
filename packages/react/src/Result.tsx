import type { ReactNode } from 'react';
import { CircleCheckIcon, CircleXIcon, InfoIcon, TriangleAlertIcon } from './Icons';

export type ResultStatus = 'success' | 'info' | 'warning' | 'error' | '404' | '403' | '500';

export interface ResultProps {
  /** 结果状态：决定内置图标与语义色阶。 */
  status?: ResultStatus;
  /** 结果主标题。 */
  title: ReactNode;
  /** 可选结果说明副标题。 */
  subTitle?: ReactNode;
  /** 自定义图标覆盖默认状态图标。 */
  icon?: ReactNode;
  /** 操作按钮区。 */
  extra?: ReactNode;
  /** 可选附加明细内容区域。 */
  children?: ReactNode;
  /** 附加类名。 */
  className?: string;
}

export function Result({
  status = 'info',
  title,
  subTitle,
  icon,
  extra,
  children,
  className = '',
}: ResultProps) {
  const isHttpCode = status === '404' || status === '403' || status === '500';
  const tone = status === 'success'
    ? 'success'
    : status === 'warning' || status === '403'
      ? 'warning'
      : status === 'error' || status === '500'
        ? 'danger'
        : 'info';

  const defaultIcon = isHttpCode
    ? <span className="rd-result__code">{status}</span>
    : status === 'success'
      ? <CircleCheckIcon size={32} />
      : status === 'warning'
        ? <TriangleAlertIcon size={32} />
        : status === 'error'
          ? <CircleXIcon size={32} />
          : <InfoIcon size={32} />;

  return <section className={`rd-result ${className}`.trim()} role={tone === 'danger' ? 'alert' : 'status'}>
    <div className={`rd-result__icon rd-result__icon--${tone}`} aria-hidden="true">
      {icon ?? defaultIcon}
    </div>
    <h2 className="rd-result__title">{title}</h2>
    {subTitle && <p className="rd-result__subtitle">{subTitle}</p>}
    {extra && <div className="rd-result__extra">{extra}</div>}
    {children && <div className="rd-result__content">{children}</div>}
  </section>;
}
