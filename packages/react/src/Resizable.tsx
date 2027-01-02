import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import {
  clampResizableSize,
  computePointerSize,
  normalizeResizableBounds,
  stepResizableSize,
  type ResizableOrientation,
} from './resizableLogic';

export type { ResizableOrientation } from './resizableLogic';

export interface ResizableProps {
  /** 首栏内容。 */
  primary: ReactNode;
  /** 次栏内容。 */
  secondary: ReactNode;
  /** 分栏方向：horizontal 左右分栏、vertical 上下分栏。 */
  orientation?: ResizableOrientation;
  /** 受控首栏占比（百分比 0–100）。 */
  size?: number;
  /** 非受控初始首栏占比（百分比 0–100）。 */
  defaultSize?: number;
  /** 首栏最小占比（百分比）。 */
  minSize?: number;
  /** 首栏最大占比（百分比）。 */
  maxSize?: number;
  /** 键盘方向键单步调节百分比（按住 Shift 为 1% 精细调节）。 */
  step?: number;
  /** 分栏比例变化回调（拖拽、键盘调节或双击重置均触发）。 */
  onSizeChange?: (size: number) => void;
  /** 分隔手柄的可访问名称。 */
  handleLabel?: string;
  /** 禁用拖拽与键盘调节。 */
  disabled?: boolean;
  /** 水平模式下容器过窄时自动折叠为纵向堆叠。 */
  stackOnNarrow?: boolean;
  /** 附加类名。 */
  className?: string;
  /** 附加内联样式（如指定固定高度）。 */
  style?: CSSProperties;
}

export function Resizable({
  primary,
  secondary,
  orientation = 'horizontal',
  size,
  defaultSize = 50,
  minSize = 20,
  maxSize = 80,
  step = 5,
  onSizeChange,
  handleLabel = '调整分栏比例',
  disabled = false,
  stackOnNarrow = true,
  className = '',
  style,
}: ResizableProps) {
  const bounds = normalizeResizableBounds(minSize, maxSize);
  const clampedDefault = clampResizableSize(defaultSize, bounds.min, bounds.max);
  const [uncontrolled, setUncontrolled] = useState(clampedDefault);
  const [dragging, setDragging] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const currentSize = clampResizableSize(size !== undefined ? size : uncontrolled, bounds.min, bounds.max);

  function commitSize(next: number) {
    const clamped = clampResizableSize(next, bounds.min, bounds.max);
    if (size === undefined) setUncontrolled(clamped);
    if (clamped !== currentSize) onSizeChange?.(clamped);
  }

  function updateFromPointer(clientX: number, clientY: number) {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    const next = orientation === 'horizontal'
      ? computePointerSize(clientX, rect.left, rect.width, bounds.min, bounds.max)
      : computePointerSize(clientY, rect.top, rect.height, bounds.min, bounds.max);
    commitSize(next);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (disabled || event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDragging(true);
    updateFromPointer(event.clientX, event.clientY);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragging || disabled) return;
    updateFromPointer(event.clientX, event.clientY);
  }

  function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled) return;
    const next = stepResizableSize({
      current: currentSize,
      key: event.key,
      orientation,
      step,
      shiftKey: event.shiftKey,
      minSize: bounds.min,
      maxSize: bounds.max,
      defaultSize: clampedDefault,
    });
    if (next === null) return;
    event.preventDefault();
    commitSize(next);
  }

  function handleDoubleClick() {
    if (!disabled) commitSize(clampedDefault);
  }

  const rootStyle: CSSProperties = {
    ...style,
    ['--rd-resizable-size' as string]: `${currentSize}%`,
  };
  const separatorOrientation = orientation === 'horizontal' ? 'vertical' : 'horizontal';

  return <div
    ref={rootRef}
    className={`rd-resizable rd-resizable--${orientation} ${className}`.trim()}
    data-orientation={orientation}
    data-dragging={dragging ? '' : undefined}
    data-disabled={disabled ? '' : undefined}
    data-stack={orientation === 'horizontal' && stackOnNarrow ? '' : undefined}
    style={rootStyle}>
    <div className="rd-resizable__pane rd-resizable__pane--primary">{primary}</div>
    <div
      role="separator"
      tabIndex={disabled ? -1 : 0}
      aria-orientation={separatorOrientation}
      aria-label={handleLabel}
      aria-valuemin={bounds.min}
      aria-valuemax={bounds.max}
      aria-valuenow={Math.round(currentSize)}
      aria-valuetext={`${Math.round(currentSize)}%`}
      aria-disabled={disabled || undefined}
      className="rd-resizable__handle"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onKeyDown={handleKeyDown}
      onDoubleClick={handleDoubleClick}>
      <span className="rd-resizable__grip" aria-hidden="true" />
    </div>
    <div className="rd-resizable__pane rd-resizable__pane--secondary">{secondary}</div>
  </div>;
}
