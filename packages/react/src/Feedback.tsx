import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { Toast as ToastPrimitive } from 'radix-ui';
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, XIcon } from './Icons';
import { Button, IconButton } from './Button';

export interface InlineAlertProps {
  /** 状态层级；决定图标、颜色与播报角色。 */
  tone?: 'info' | 'success' | 'warning' | 'danger';
  /** 提示正文；可包含必要的操作入口，但不替代字段错误。 */
  children: ReactNode;
  /** 可选的加粗标题。 */
  title?: string;
  /** 附加类名。 */
  className?: string;
}
export function InlineAlert({ tone = 'info', children, title, className = '' }: InlineAlertProps) {
  const Icon = tone === 'danger' || tone === 'warning' ? TriangleAlertIcon : tone === 'success' ? CircleCheckIcon : InfoIcon;
  return <div className={`rd-alert rd-alert--${tone} ${className}`} role={tone === 'danger' ? 'alert' : 'status'}>
    <Icon size={18} aria-hidden="true" /><div>{title && <strong>{title}</strong>}{children}</div>
  </div>;
}

const toastDuration = 4500;
const activationWindow = 5000;
const interactiveSelector = 'button, a[href], input, select, textarea, [role="menuitem"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"]';

// A click does not always focus its button (for example macOS Chrome), and the app can
// remount the Toast by key to restart its timer. Track the last pointer target at module
// level so the opener survives that remount. Stale targets expire via activationWindow.
let lastActivation: HTMLElement | null = null;
let lastActivationAt = 0;
let activationTracked = false;
function trackActivation() {
  if (activationTracked || typeof document === 'undefined') return;
  activationTracked = true;
  document.addEventListener('pointerdown', event => {
    const target = event.target;
    lastActivation = target instanceof Element ? target.closest<HTMLElement>(interactiveSelector) : null;
    lastActivationAt = performance.now();
  }, true);
}
function focusable(element: HTMLElement | null | undefined): element is HTMLElement {
  return Boolean(element?.isConnected && element.getClientRects().length > 0
    && !element.matches(':disabled') && element.getAttribute('aria-disabled') !== 'true');
}

export interface ToastProps {
  /** 受控显示状态；挂载后自动计时关闭。 */
  open: boolean;
  /** 关闭请求回调；超时、Esc 与关闭按钮都会触发。 */
  onOpenChange(open: boolean): void;
  /** 单行提示文案。 */
  message: string;
  /** 区域名，同时用于 F8 快捷键提示。 */
  label?: string;
  /** 关闭按钮的可访问名称。 */
  closeLabel?: string;
  /** 顶部偏移（如避让吸顶顶栏）；也可通过 CSS 变量 --rd-toast-top 全局设置。 */
  offsetTop?: number | string;
  /** 重复触发标识；变化时原地重启倒计时与入场动效，无需卸载整个 Toast。 */
  triggerKey?: string | number;
}
export function Toast({ open, onOpenChange, message, label = '通知', closeLabel = '关闭通知', offsetTop, triggerKey }: ToastProps) {
  const [paused, setPaused] = useState(false);
  const viewport = useRef<HTMLOListElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const preToastFocus = useRef<HTMLElement | null>(null);
  const focusEntered = useRef(false);
  const wasOpen = useRef(false);

  useEffect(() => { trackActivation(); }, []);
  useEffect(() => { setPaused(false); }, [triggerKey]);

  // A toast is non-modal: restore focus only when it was entered via F8 / Tab before
  // closing. Auto-dismissal while the user is elsewhere must not steal focus. Prefer the
  // opener, then the position focus came from, and never leave focus on an empty viewport.
  useEffect(() => {
    if (open && !wasOpen.current) {
      const active = document.activeElement;
      const recentActivation = performance.now() - lastActivationAt <= activationWindow ? lastActivation : null;
      const candidate = active instanceof HTMLElement && active !== document.body && active !== document.documentElement ? active : recentActivation;
      opener.current = candidate && !viewport.current?.contains(candidate) ? candidate : null;
      preToastFocus.current = null;
      focusEntered.current = false;
      lastActivation = null;
    } else if (!open && wasOpen.current) {
      const active = document.activeElement;
      const focusInsideToast = !active || active === document.body || Boolean(viewport.current?.contains(active));
      if (focusEntered.current && focusInsideToast) {
        const target = [opener.current, preToastFocus.current].find(focusable);
        if (target) target.focus({ preventScroll: true });
        else if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) document.activeElement.blur();
      }
      opener.current = null;
      preToastFocus.current = null;
      focusEntered.current = false;
      lastActivation = null;
    }
    wasOpen.current = open;
  }, [open]);

  const viewportStyle = offsetTop !== undefined
    ? ({ '--rd-toast-top': typeof offsetTop === 'number' ? `${offsetTop}px` : offsetTop } as CSSProperties)
    : undefined;

  return <ToastPrimitive.Provider duration={toastDuration} label={label} swipeDirection="up">
    <ToastPrimitive.Root key={triggerKey} open={open} onOpenChange={onOpenChange} className="rd-toast" type="foreground"
      onPause={() => setPaused(true)} onResume={() => setPaused(false)}
      data-paused={paused ? '' : undefined}
      style={{ '--rd-toast-duration': `${toastDuration}ms` } as CSSProperties}>
      <CircleCheckIcon size={16} aria-hidden="true" />
      <ToastPrimitive.Title>{message}</ToastPrimitive.Title>
      <span className="rd-toast-close-wrap">
        <svg className="rd-toast-ring" viewBox="0 0 30 30" aria-hidden="true">
          <rect className="rd-toast-ring-track" x="0.75" y="0.75" width="28.5" height="28.5" rx="8.25" pathLength="1" />
          <rect className="rd-toast-ring-progress" x="0.75" y="0.75" width="28.5" height="28.5" rx="8.25" pathLength="1" />
        </svg>
        <ToastPrimitive.Close asChild><IconButton className="rd-toast-close" label={closeLabel} size="sm"><XIcon size={14} /></IconButton></ToastPrimitive.Close>
      </span>
    </ToastPrimitive.Root>
    <ToastPrimitive.Viewport ref={viewport} className="rd-toast-viewport" label={`${label} ({hotkey})`} style={viewportStyle}
      onFocus={event => {
        focusEntered.current = true;
        const from = event.relatedTarget;
        const region = viewport.current?.parentElement;
        if (!preToastFocus.current && from instanceof HTMLElement && from !== document.body && !region?.contains(from)) preToastFocus.current = from;
      }} />
  </ToastPrimitive.Provider>;
}

export type ToastTone = 'default' | 'success' | 'info' | 'warning' | 'danger' | 'loading';
export type ToastPosition = 'bottom-right' | 'bottom-center' | 'top-right' | 'top-center';

export interface ToastAction {
  /** 操作按钮文案。 */
  label: string;
  /** 点击操作按钮回调。 */
  onClick(): void;
}

export interface ToastOptions {
  /** 稳定标识；传入相同 id 时原地更新对应条目。 */
  id?: string;
  /** 通知主文案。 */
  title: string;
  /** 可选补充说明。 */
  description?: string;
  /** 语义层级，决定图标与强调色。 */
  tone?: ToastTone;
  /** 自动关闭时长（毫秒）；传入 Infinity 时不自动关闭。 */
  duration?: number;
  /** 可选操作按钮。 */
  action?: ToastAction;
}

export type ToastPromiseMessage = string | Omit<ToastOptions, 'id' | 'tone'>;

export interface ToastPromiseOptions<T = unknown> {
  /** 进行态文案或配置；默认保持打开直到异步任务结束。 */
  loading: ToastPromiseMessage;
  /** 成功态文案、配置或基于结果的格式化函数。 */
  success: ToastPromiseMessage | ((data: T) => ToastPromiseMessage);
  /** 失败态文案、配置或基于异常的格式化函数。 */
  error: ToastPromiseMessage | ((error: unknown) => ToastPromiseMessage);
  /** 可选稳定标识；传入相同 id 时原地复用该通知条目。 */
  id?: string;
}

export interface ToasterProps {
  /** 通知堆叠位置；窄屏下自动水平居中。 */
  position?: ToastPosition;
  /** 同时展示的最大条数；超出时最早条目自动关闭。 */
  maxVisible?: number;
  /** 默认自动关闭时长（毫秒）。 */
  duration?: number;
  /** 视口边沿偏移（如避让顶栏或移动底栏）。 */
  offset?: number | string;
  /** 通知区域的可访问名称，同时用于 F8 快捷键提示。 */
  label?: string;
  /** 关闭按钮的可访问名称。 */
  closeLabel?: string;
}

interface ToastRecord extends Required<Pick<ToastOptions, 'id' | 'title' | 'tone'>> {
  description?: string;
  duration?: number;
  action?: ToastAction;
  open: boolean;
  revision: number;
}

const maxTimeoutMs = 2147483647;
const exitCleanupMs = 220;
const emptyToasts: readonly ToastRecord[] = Object.freeze([]);
let toastCounter = 0;
let toastRecords: readonly ToastRecord[] = emptyToasts;
let toasterLimit = 4;
const toastListeners = new Set<() => void>();
const removalTimers = new Map<string, ReturnType<typeof setTimeout>>();
const registeredHosts: symbol[] = [];

function emitToastStore() {
  for (const listener of toastListeners) listener();
}

function subscribeToastStore(listener: () => void) {
  toastListeners.add(listener);
  return () => { toastListeners.delete(listener); };
}

function getToastSnapshot() {
  return toastRecords;
}

function getServerToastSnapshot() {
  return emptyToasts;
}

function scheduleToastRemoval(id: string) {
  const existing = removalTimers.get(id);
  if (existing !== undefined) clearTimeout(existing);
  removalTimers.set(id, setTimeout(() => {
    removalTimers.delete(id);
    const next = toastRecords.filter(item => item.id !== id || item.open);
    if (next.length !== toastRecords.length) {
      toastRecords = next;
      emitToastStore();
    }
  }, exitCleanupMs));
}

function dismissToast(id?: string) {
  if (id === undefined) {
    if (!toastRecords.some(item => item.open)) return;
    toastRecords = toastRecords.map(item => {
      if (item.open) scheduleToastRemoval(item.id);
      return item.open ? { ...item, open: false } : item;
    });
    emitToastStore();
    return;
  }
  const target = toastRecords.find(item => item.id === id);
  if (!target || !target.open) return;
  scheduleToastRemoval(id);
  toastRecords = toastRecords.map(item => (item.id === id ? { ...item, open: false } : item));
  emitToastStore();
}

function pushToast(input: string | ToastOptions, toneOverride?: ToastTone): string {
  const options: ToastOptions = typeof input === 'string' ? { title: input } : input;
  const id = options.id ?? `rd-toast-${++toastCounter}`;
  const tone: ToastTone = toneOverride ?? options.tone ?? 'default';
  const pendingRemoval = removalTimers.get(id);
  if (pendingRemoval !== undefined) {
    clearTimeout(pendingRemoval);
    removalTimers.delete(id);
  }
  const existing = toastRecords.find(item => item.id === id);
  const nextRecord: ToastRecord = {
    id,
    title: options.title,
    description: options.description,
    tone,
    duration: options.duration,
    action: options.action,
    open: true,
    revision: existing ? existing.revision + 1 : 1,
  };
  let next = existing
    ? toastRecords.map(item => (item.id === id ? nextRecord : item))
    : [...toastRecords, nextRecord];

  // Keep at most `toasterLimit` active toasts visible; older entries close gracefully.
  const openIds = next.filter(item => item.open).map(item => item.id);
  if (openIds.length > toasterLimit) {
    const excess = new Set(openIds.slice(0, openIds.length - toasterLimit));
    for (const oldId of excess) scheduleToastRemoval(oldId);
    next = next.map(item => (excess.has(item.id) ? { ...item, open: false } : item));
  }
  toastRecords = next;
  emitToastStore();
  return id;
}

function normalizePromiseMessage(message: ToastPromiseMessage): Omit<ToastOptions, 'id' | 'tone'> {
  return typeof message === 'string' ? { title: message } : message;
}

export interface ToastFunction {
  (input: string | ToastOptions): string;
  success(title: string, options?: Omit<ToastOptions, 'title' | 'tone'>): string;
  info(title: string, options?: Omit<ToastOptions, 'title' | 'tone'>): string;
  warning(title: string, options?: Omit<ToastOptions, 'title' | 'tone'>): string;
  error(title: string, options?: Omit<ToastOptions, 'title' | 'tone'>): string;
  loading(title: string, options?: Omit<ToastOptions, 'title' | 'tone'>): string;
  promise<T>(target: Promise<T> | (() => Promise<T>), options: ToastPromiseOptions<T>): Promise<T>;
  dismiss(id?: string): void;
}

export const toast: ToastFunction = Object.assign(
  (input: string | ToastOptions) => pushToast(input),
  {
    success: (title: string, options?: Omit<ToastOptions, 'title' | 'tone'>) => pushToast({ ...options, title }, 'success'),
    info: (title: string, options?: Omit<ToastOptions, 'title' | 'tone'>) => pushToast({ ...options, title }, 'info'),
    warning: (title: string, options?: Omit<ToastOptions, 'title' | 'tone'>) => pushToast({ ...options, title }, 'warning'),
    error: (title: string, options?: Omit<ToastOptions, 'title' | 'tone'>) => pushToast({ ...options, title }, 'danger'),
    loading: (title: string, options?: Omit<ToastOptions, 'title' | 'tone'>) =>
      pushToast({ duration: Number.POSITIVE_INFINITY, ...options, title }, 'loading'),
    promise: <T,>(target: Promise<T> | (() => Promise<T>), options: ToastPromiseOptions<T>): Promise<T> => {
      const loadingSpec = normalizePromiseMessage(options.loading);
      const id = pushToast({ duration: Number.POSITIVE_INFINITY, ...loadingSpec, id: options.id }, 'loading');
      let task: Promise<T>;
      try {
        task = typeof target === 'function' ? target() : target;
      } catch (error) {
        const errorSpec = normalizePromiseMessage(typeof options.error === 'function' ? options.error(error) : options.error);
        pushToast({ ...errorSpec, id }, 'danger');
        return Promise.reject(error);
      }
      return task.then(
        data => {
          const successSpec = normalizePromiseMessage(typeof options.success === 'function' ? options.success(data) : options.success);
          pushToast({ ...successSpec, id }, 'success');
          return data;
        },
        error => {
          const errorSpec = normalizePromiseMessage(typeof options.error === 'function' ? options.error(error) : options.error);
          pushToast({ ...errorSpec, id }, 'danger');
          throw error;
        },
      );
    },
    dismiss: (id?: string) => dismissToast(id),
  },
);

function ToastToneIcon({ tone }: { tone: ToastTone }) {
  if (tone === 'loading') return <span className="rd-toast__spinner" aria-hidden="true" />;
  if (tone === 'danger' || tone === 'warning') return <TriangleAlertIcon size={16} aria-hidden="true" />;
  if (tone === 'info') return <InfoIcon size={16} aria-hidden="true" />;
  return <CircleCheckIcon size={16} aria-hidden="true" />;
}

function StackedToastItem({
  item,
  depth,
  defaultDuration,
  closeLabel,
  viewportRef,
}: {
  item: ToastRecord;
  depth?: number;
  defaultDuration: number;
  closeLabel: string;
  viewportRef: { current: HTMLOListElement | null };
}) {
  const [paused, setPaused] = useState(false);
  const rawDuration = item.duration ?? defaultDuration;
  const persistent = !Number.isFinite(rawDuration);
  const effectiveDuration = persistent ? maxTimeoutMs : Math.max(0, rawDuration);
  useEffect(() => { setPaused(false); }, [item.revision]);

  return <ToastPrimitive.Root
    key={`${item.id}:${item.revision}`}
    open={item.open}
    onOpenChange={open => { if (!open) dismissToast(item.id); }}
    onEscapeKeyDown={event => {
      const active = document.activeElement;
      if (!active || !viewportRef.current?.contains(active)) event.preventDefault();
    }}
    duration={effectiveDuration}
    type={item.tone === 'danger' ? 'foreground' : 'background'}
    className="rd-toast rd-toast--stacked"
    data-tone={item.tone}
    data-depth={depth}
    data-paused={paused ? '' : undefined}
    aria-busy={item.tone === 'loading' ? true : undefined}
    onPause={() => setPaused(true)}
    onResume={() => setPaused(false)}
    style={persistent ? undefined : ({ '--rd-toast-duration': `${effectiveDuration}ms` } as CSSProperties)}>
    <span className="rd-toast__icon"><ToastToneIcon tone={item.tone} /></span>
    <div className="rd-toast__content">
      <ToastPrimitive.Title className="rd-toast__title">{item.title}</ToastPrimitive.Title>
      {item.description && <ToastPrimitive.Description className="rd-toast__description">{item.description}</ToastPrimitive.Description>}
    </div>
    {item.action && <ToastPrimitive.Action asChild altText={item.action.label}>
      <Button className="rd-toast__action" variant="secondary" size="sm" onClick={() => {
        item.action?.onClick();
        dismissToast(item.id);
      }}>{item.action.label}</Button>
    </ToastPrimitive.Action>}
    <span className="rd-toast-close-wrap">
      {!persistent && <svg className="rd-toast-ring" viewBox="0 0 30 30" aria-hidden="true">
        <rect className="rd-toast-ring-track" x="0.75" y="0.75" width="28.5" height="28.5" rx="8.25" pathLength="1" />
        <rect className="rd-toast-ring-progress" x="0.75" y="0.75" width="28.5" height="28.5" rx="8.25" pathLength="1" />
      </svg>}
      <ToastPrimitive.Close asChild>
        <IconButton className="rd-toast-close" label={closeLabel} size="sm"><XIcon size={14} /></IconButton>
      </ToastPrimitive.Close>
    </span>
  </ToastPrimitive.Root>;
}

export function Toaster({
  position = 'bottom-right',
  maxVisible = 4,
  duration = toastDuration,
  offset,
  label = '通知',
  closeLabel = '关闭通知',
}: ToasterProps) {
  const hostId = useRef(Symbol('rd-toaster')).current;
  const [isPrimaryHost, setIsPrimaryHost] = useState(true);
  const items = useSyncExternalStore(subscribeToastStore, getToastSnapshot, getServerToastSnapshot);
  const viewport = useRef<HTMLOListElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const preToastFocus = useRef<HTMLElement | null>(null);
  const focusEntered = useRef(false);
  const hadOpen = useRef(false);

  useEffect(() => {
    trackActivation();
    registeredHosts.push(hostId);
    const syncHost = () => setIsPrimaryHost(registeredHosts[0] === hostId);
    syncHost();
    toastListeners.add(syncHost);
    return () => {
      toastListeners.delete(syncHost);
      const index = registeredHosts.indexOf(hostId);
      if (index !== -1) registeredHosts.splice(index, 1);
      emitToastStore();
    };
  }, [hostId]);

  useEffect(() => {
    if (isPrimaryHost) toasterLimit = Math.max(1, maxVisible);
  }, [isPrimaryHost, maxVisible]);

  const hasOpen = items.some(item => item.open);
  useEffect(() => {
    if (!isPrimaryHost) return;
    if (hasOpen && !hadOpen.current) {
      const active = document.activeElement;
      const recentActivation = performance.now() - lastActivationAt <= activationWindow ? lastActivation : null;
      const candidate = active instanceof HTMLElement && active !== document.body && active !== document.documentElement ? active : recentActivation;
      opener.current = candidate && !viewport.current?.contains(candidate) ? candidate : null;
      preToastFocus.current = null;
      focusEntered.current = false;
      lastActivation = null;
    } else if (!hasOpen && hadOpen.current) {
      const active = document.activeElement;
      const focusInsideToast = !active || active === document.body || Boolean(viewport.current?.contains(active));
      if (focusEntered.current && focusInsideToast) {
        const target = [opener.current, preToastFocus.current].find(focusable);
        if (target) target.focus({ preventScroll: true });
        else if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) document.activeElement.blur();
      }
      opener.current = null;
      preToastFocus.current = null;
      focusEntered.current = false;
      lastActivation = null;
    }
    hadOpen.current = hasOpen;
  }, [hasOpen, isPrimaryHost]);

  if (!isPrimaryHost) return null;

  const isTop = position.startsWith('top');
  const swipeDirection = isTop ? 'up' : position.endsWith('right') ? 'right' : 'down';
  const viewportStyle = offset !== undefined
    ? ({ '--rd-toaster-offset': typeof offset === 'number' ? `${offset}px` : offset } as CSSProperties)
    : undefined;

  const openIds = items.filter(item => item.open).map(item => item.id);

  return <ToastPrimitive.Provider duration={duration} label={label} swipeDirection={swipeDirection}>
    {items.map(item => {
      const openIndex = openIds.indexOf(item.id);
      const depth = openIndex === -1 ? undefined : openIds.length - 1 - openIndex;
      return <StackedToastItem key={item.id} item={item} depth={depth} defaultDuration={duration} closeLabel={closeLabel} viewportRef={viewport} />;
    })}
    <ToastPrimitive.Viewport
      ref={viewport}
      className="rd-toaster-viewport"
      data-position={position}
      label={`${label} ({hotkey})`}
      style={viewportStyle}
      onFocus={event => {
        focusEntered.current = true;
        const from = event.relatedTarget;
        const region = viewport.current?.parentElement;
        if (!preToastFocus.current && from instanceof HTMLElement && from !== document.body && !region?.contains(from)) preToastFocus.current = from;
      }}
    />
  </ToastPrimitive.Provider>;
}
