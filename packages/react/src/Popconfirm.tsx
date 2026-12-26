import { useState, type ReactElement, type ReactNode } from 'react';
import { Button } from './Button';
import { useRadishConfig } from './ConfigProvider';
import { InfoIcon, TriangleAlertIcon } from './Icons';
import { Popover } from './Overlays';

export type PopconfirmTone = 'warning' | 'danger' | 'info';

export interface PopconfirmProps {
  /** 触发气泡确认的控件；需可聚焦。 */
  trigger: ReactElement;
  /** 确认主问题文案。 */
  title: ReactNode;
  /** 可选补充后果说明。 */
  description?: ReactNode;
  /** 确认回调；返回 Promise 时自动显示 loading 并在结束前拦截关闭。 */
  onConfirm?: () => void | Promise<unknown>;
  /** 取消回调。 */
  onCancel?: () => void;
  /** 确认按钮文案；默认跟随 ConfigProvider 语言包。 */
  confirmLabel?: string;
  /** 取消按钮文案；默认跟随 ConfigProvider 语言包。 */
  cancelLabel?: string;
  /** 语义层级；danger 时确认按钮自动切为危险实心样式。 */
  tone?: PopconfirmTone;
  /** 相对触发器的弹出方位。 */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** 相对触发器的对齐方式。 */
  align?: 'start' | 'center' | 'end';
  /** 禁用时不响应弹出。 */
  disabled?: boolean;
  /** 附加类名。 */
  className?: string;
}

export function Popconfirm({
  trigger,
  title,
  description,
  onConfirm,
  onCancel,
  confirmLabel,
  cancelLabel,
  tone = 'warning',
  side = 'top',
  align = 'center',
  disabled = false,
  className = '',
}: PopconfirmProps) {
  const { locale } = useRadishConfig();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  if (disabled) return trigger;

  const resolvedConfirm = confirmLabel ?? locale.popconfirm.confirm;
  const resolvedCancel = cancelLabel ?? locale.popconfirm.cancel;
  const Icon = tone === 'info' ? InfoIcon : TriangleAlertIcon;

  async function handleConfirm() {
    if (pending) return;
    if (!onConfirm) { setOpen(false); return; }
    try {
      const result = onConfirm();
      if (result && typeof (result as PromiseLike<unknown>).then === 'function') {
        setPending(true);
        await result;
      }
      setOpen(false);
    } finally {
      setPending(false);
    }
  }

  return <Popover
    trigger={trigger}
    open={open}
    onOpenChange={next => {
      if (!next && pending) return;
      if (!next && open) onCancel?.();
      setOpen(next);
    }}
    side={side}
    align={align}
    arrow
    ariaLabel={typeof title === 'string' ? title : resolvedConfirm}
    className={`rd-popconfirm ${className}`.trim()}>
    <div className="rd-popconfirm__body">
      <span className={`rd-popconfirm__icon rd-popconfirm__icon--${tone}`} aria-hidden="true">
        <Icon size={16} />
      </span>
      <div className="rd-popconfirm__text">
        <div className="rd-popconfirm__title">{title}</div>
        {description && <div className="rd-popconfirm__description">{description}</div>}
      </div>
    </div>
    <div className="rd-popconfirm__actions">
      <Button size="sm" variant="secondary" disabled={pending} onClick={() => { onCancel?.(); setOpen(false); }}>
        {resolvedCancel}
      </Button>
      <Button size="sm" variant={tone === 'danger' ? 'danger' : 'primary'} loading={pending} onClick={handleConfirm}>
        {resolvedConfirm}
      </Button>
    </div>
  </Popover>;
}
