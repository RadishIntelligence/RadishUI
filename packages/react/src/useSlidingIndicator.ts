import { useLayoutEffect, useRef } from 'react';

/**
 * Tracks the active item inside a single-selection segmented track (`TabsList` or
 * single `ToggleGroup`) and positions a shared sliding pill thumb.
 *
 * Automatically disables itself and falls back to per-item backgrounds whenever items
 * wrap onto multiple rows (narrow screens, 200% zoom, long option sets) or when hidden.
 */
export function useSlidingIndicator(itemSelector: string, activeSelector: string, enabled = true) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLSpanElement | null>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const thumb = thumbRef.current;
    if (!container || !thumb) return;

    let raf1 = 0;
    let raf2 = 0;
    let disposed = false;

    const disable = () => {
      delete container.dataset.sliding;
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
        .filter(element => element.offsetWidth > 0);
      if (items.length < 2) {
        disable();
        return;
      }
      const firstTop = items[0].offsetTop;
      const wrapped = items.some(element => Math.abs(element.offsetTop - firstTop) > 4);
      if (wrapped) {
        disable();
        return;
      }
      const active = container.querySelector<HTMLElement>(activeSelector);
      if (!active || active.offsetWidth <= 0 || active.offsetHeight <= 0) {
        disable();
        return;
      }
      const alreadyActive = Boolean(container.dataset.sliding);

      thumb.style.width = `${active.offsetWidth}px`;
      thumb.style.height = `${active.offsetHeight}px`;
      thumb.style.transform = `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`;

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
      attributeFilter: ['data-state', 'aria-selected', 'aria-checked', 'class'],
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
  }, [itemSelector, activeSelector, enabled]);

  return { containerRef, thumbRef };
}
