import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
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
  /** 启用边缘渐隐遮罩，在可继续滚动的方向自动柔和淡出。 */
  fade?: boolean;
  /** 可选最大高度；数字按 px 处理。 */
  maxHeight?: number | string;
  /** 可选最大宽度；数字按 px 处理。 */
  maxWidth?: number | string;
  /** 附加类名。 */
  className?: string;
  /** 附加内联样式。 */
  style?: CSSProperties;
}

interface FadeEdges {
  top: boolean;
  bottom: boolean;
  left: boolean;
  right: boolean;
}

const emptyFade: FadeEdges = { top: false, bottom: false, left: false, right: false };

function computeFadeEdges(el: HTMLElement, vertical: boolean, horizontal: boolean): FadeEdges {
  return {
    top: vertical && el.scrollTop > 1,
    bottom: vertical && el.scrollTop + el.clientHeight < el.scrollHeight - 1,
    left: horizontal && el.scrollLeft > 1,
    right: horizontal && el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
  };
}

export function ScrollArea({
  children,
  orientation = 'vertical',
  type = 'hover',
  fade = false,
  maxHeight,
  maxWidth,
  className = '',
  style,
}: ScrollAreaProps) {
  const showVertical = orientation === 'vertical' || orientation === 'both';
  const showHorizontal = orientation === 'horizontal' || orientation === 'both';
  const viewportRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState<FadeEdges>(emptyFade);

  const syncFade = useCallback(() => {
    const el = viewportRef.current;
    if (!fade || !el) return;
    const next = computeFadeEdges(el, showVertical, showHorizontal);
    setEdges(prev => (
      prev.top === next.top && prev.bottom === next.bottom
      && prev.left === next.left && prev.right === next.right ? prev : next
    ));
  }, [fade, showVertical, showHorizontal]);

  useEffect(() => {
    if (!fade) {
      setEdges(emptyFade);
      return;
    }
    syncFade();
    const el = viewportRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(syncFade);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [fade, syncFade]);

  const rootStyle: CSSProperties = {
    ...style,
    ...(maxHeight !== undefined ? { maxHeight } : undefined),
    ...(maxWidth !== undefined ? { maxWidth } : undefined),
  };

  return <ScrollAreaPrimitive.Root type={type} className={`rd-scroll-area ${className}`.trim()} style={rootStyle}>
    <ScrollAreaPrimitive.Viewport
      ref={viewportRef}
      className="rd-scroll-area__viewport"
      style={{ maxHeight, maxWidth }}
      onScroll={fade ? syncFade : undefined}
      data-fade={fade ? '' : undefined}
      data-fade-top={fade && edges.top ? '' : undefined}
      data-fade-bottom={fade && edges.bottom ? '' : undefined}
      data-fade-left={fade && edges.left ? '' : undefined}
      data-fade-right={fade && edges.right ? '' : undefined}>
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
