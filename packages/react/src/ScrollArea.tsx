import type { CSSProperties, ReactNode } from 'react';
import { ScrollArea as ScrollAreaPrimitive } from 'radix-ui';

export type ScrollAreaOrientation = 'vertical' | 'horizontal' | 'both';
export type ScrollAreaType = 'auto' | 'always' | 'scroll' | 'hover';

export interface ScrollAreaProps {
  /** 可滚动内容区域。 */
  children: ReactNode;
  /** 启用的滚动条方向。 */
  orientation?: ScrollAreaOrientation;
  /** 滚动条显示策略：悬停、滚动时、自动或常驻。 */
  type?: ScrollAreaType;
  /** 可选最大高度；数字按 px 处理。 */
  maxHeight?: number | string;
  /** 可选最大宽度；数字按 px 处理。 */
  maxWidth?: number | string;
  /** 附加类名。 */
  className?: string;
  /** 附加内联样式。 */
  style?: CSSProperties;
}

export function ScrollArea({
  children,
  orientation = 'vertical',
  type = 'hover',
  maxHeight,
  maxWidth,
  className = '',
  style,
}: ScrollAreaProps) {
  const showVertical = orientation === 'vertical' || orientation === 'both';
  const showHorizontal = orientation === 'horizontal' || orientation === 'both';
  const rootStyle: CSSProperties = {
    ...style,
    ...(maxHeight !== undefined ? { maxHeight } : undefined),
    ...(maxWidth !== undefined ? { maxWidth } : undefined),
  };

  return <ScrollAreaPrimitive.Root type={type} className={`rd-scroll-area ${className}`.trim()} style={rootStyle}>
    <ScrollAreaPrimitive.Viewport className="rd-scroll-area__viewport" style={{ maxHeight, maxWidth }}>
      {children}
    </ScrollAreaPrimitive.Viewport>
    {showVertical && <ScrollAreaPrimitive.Scrollbar orientation="vertical" className="rd-scroll-area__bar">
      <ScrollAreaPrimitive.Thumb className="rd-scroll-area__thumb" />
    </ScrollAreaPrimitive.Scrollbar>}
    {showHorizontal && <ScrollAreaPrimitive.Scrollbar orientation="horizontal" className="rd-scroll-area__bar">
      <ScrollAreaPrimitive.Thumb className="rd-scroll-area__thumb" />
    </ScrollAreaPrimitive.Scrollbar>}
    {showVertical && showHorizontal && <ScrollAreaPrimitive.Corner className="rd-scroll-area__corner" />}
  </ScrollAreaPrimitive.Root>;
}
