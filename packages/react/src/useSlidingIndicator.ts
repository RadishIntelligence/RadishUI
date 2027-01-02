import { useEffect, useLayoutEffect, useRef } from 'react';
import {
  computeRelativePlateBox,
  computeSlidingThumbGeometry,
  type LayoutBox,
  type SlidingOrientation,
} from './slidingLogic';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Tracks the active item inside a single-selection segmented track (`TabsList`,
 * single `ToggleGroup`, or collapsed vertical `NavMenu`) and positions a shared
 * sliding pill thumb along either horizontal or vertical axes.
 *
 * Automatically disables itself and falls back to per-item backgrounds whenever
 * items wrap onto multiple rows/columns or when hidden.
 */
export function useSlidingIndicator<T extends HTMLElement = HTMLDivElement>(
  itemSelector: string,
  activeSelector: string,
  enabled = true,
  orientation: SlidingOrientation = 'auto',
) {
  const containerRef = useRef<T | null>(null);
  const thumbRef = useRef<HTMLSpanElement | null>(null);

  useIsomorphicLayoutEffect(() => {
    const container = containerRef.current;
    const thumb = thumbRef.current;
    if (!container || !thumb) return;

    let raf1 = 0;
    let raf2 = 0;
    let disposed = false;

    const disable = () => {
      delete container.dataset.sliding;
      delete container.dataset.slidingOrientation;
      thumb.style.width = '';
      thumb.style.height = '';
      thumb.style.transform = '';
    };

    if (!enabled) {
      disable();
      return;
    }

    const sync = () => {
      if (disposed) return;
      const items = Array.from(container.querySelectorAll<HTMLElement>(itemSelector))
        .filter(element => element.offsetWidth > 0 && element.offsetHeight > 0);
      if (items.length < 2) {
        disable();
        return;
      }
      const active = container.querySelector<HTMLElement>(activeSelector);
      const activeIndex = active ? items.indexOf(active) : -1;
      if (activeIndex < 0) {
        disable();
        return;
      }

      const containerRect = container.getBoundingClientRect();
      const origin = {
        left: containerRect.left,
        top: containerRect.top,
        scrollLeft: container.scrollLeft,
        scrollTop: container.scrollTop,
      };
      const boxes: LayoutBox[] = [];
      for (const item of items) {
        const box = computeRelativePlateBox(item.getBoundingClientRect(), origin);
        if (!box) {
          disable();
          return;
        }
        boxes.push({ left: box.x, top: box.y, width: box.width, height: box.height });
      }

      const geom = computeSlidingThumbGeometry(boxes, activeIndex, orientation);
      if (!geom) {
        disable();
        return;
      }

      const alreadyActive = Boolean(container.dataset.sliding);

      thumb.style.width = `${geom.width}px`;
      thumb.style.height = `${geom.height}px`;
      thumb.style.transform = `translate3d(${geom.x}px, ${geom.y}px, 0)`;
      container.dataset.slidingOrientation = geom.orientation;

      if (!alreadyActive) {
        container.dataset.sliding = 'ready';
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
        raf1 = requestAnimationFrame(() => {
          raf2 = requestAnimationFrame(() => {
            if (!disposed && container.dataset.sliding === 'ready') {
              container.dataset.sliding = 'animated';
            }
          });
        });
      }
    };

    sync();

    const mutationObserver = new MutationObserver(sync);
    mutationObserver.observe(container, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-state', 'aria-selected', 'aria-checked', 'aria-current', 'class'],
    });

    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null;
    resizeObserver?.observe(container);

    const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
    fonts?.ready.then(sync).catch(() => {});

    return () => {
      disposed = true;
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      mutationObserver.disconnect();
      resizeObserver?.disconnect();
    };
  }, [itemSelector, activeSelector, enabled, orientation]);

  return { containerRef, thumbRef };
}
