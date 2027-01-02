import { useCallback, useEffect, useLayoutEffect, useRef, type PointerEvent, type RefObject } from 'react';
import { computeRelativePlateBox } from './slidingLogic';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export interface HoverPlateOptions {
  /** Selector matching interactive rows inside the container (used for pointer hover). */
  itemSelector: string;
  /** Optional selector matching the keyboard/state-highlighted item (e.g. `[data-highlighted]`). */
  trackedSelector?: string;
  /** Whether the shared hover plate is active. */
  enabled?: boolean;
}

/**
 * Drives a single GPU-composited floating hover/highlight plate across list items
 * (`Command`, `Combobox`, `NavMenu`, floating drawers). Smoothly glides between
 * items instead of flickering per-row backgrounds, and snaps on initial entry.
 */
export function useHoverPlate<T extends HTMLElement = HTMLDivElement>(
  externalContainerRef: RefObject<T | null> | null,
  { itemSelector, trackedSelector, enabled = true }: HoverPlateOptions,
) {
  const internalRef = useRef<T | null>(null);
  const containerRef = externalContainerRef ?? internalRef;
  const plateRef = useRef<HTMLSpanElement | null>(null);
  const hoveredElRef = useRef<HTMLElement | null>(null);
  const visibleRef = useRef(false);
  const rafRef = useRef(0);

  const hide = useCallback(() => {
    const container = containerRef.current;
    const plate = plateRef.current;
    visibleRef.current = false;
    hoveredElRef.current = null;
    if (container) {
      delete container.dataset.plate;
      delete container.dataset.plateVisible;
    }
    if (plate) {
      plate.style.opacity = '0';
    }
  }, [containerRef]);

  const positionTo = useCallback((target: HTMLElement | null) => {
    const container = containerRef.current;
    const plate = plateRef.current;
    if (!enabled || !container || !plate || !target || !container.contains(target)) {
      hide();
      return;
    }
    const containerRect = container.getBoundingClientRect();
    const box = computeRelativePlateBox(target.getBoundingClientRect(), {
      left: containerRect.left,
      top: containerRect.top,
      scrollLeft: container.scrollLeft,
      scrollTop: container.scrollTop,
    });
    if (!box) {
      hide();
      return;
    }
    const wasVisible = visibleRef.current;
    plate.style.width = `${box.width}px`;
    plate.style.height = `${box.height}px`;
    plate.style.transform = `translate3d(${box.x}px, ${box.y}px, 0)`;
    plate.style.opacity = '1';
    container.dataset.plateVisible = 'true';
    visibleRef.current = true;

    if (!wasVisible) {
      container.dataset.plate = 'ready';
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        if (visibleRef.current && container.dataset.plate === 'ready') {
          container.dataset.plate = 'animated';
        }
      });
    }
  }, [containerRef, enabled, hide]);

  useIsomorphicLayoutEffect(() => {
    const container = containerRef.current;
    if (!enabled || !container) {
      hide();
      return;
    }

    const sync = () => {
      if (trackedSelector) {
        const active = container.querySelector<HTMLElement>(trackedSelector);
        positionTo(active);
      } else if (hoveredElRef.current && container.contains(hoveredElRef.current)) {
        positionTo(hoveredElRef.current);
      }
    };

    sync();

    let mutationObserver: MutationObserver | null = null;
    if (trackedSelector) {
      mutationObserver = new MutationObserver(sync);
      mutationObserver.observe(container, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['data-highlighted', 'aria-selected', 'class'],
      });
    }

    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null;
    resizeObserver?.observe(container);

    return () => {
      cancelAnimationFrame(rafRef.current);
      mutationObserver?.disconnect();
      resizeObserver?.disconnect();
    };
  }, [containerRef, enabled, hide, positionTo, trackedSelector]);

  const onPointerMove = useCallback((event: PointerEvent<T>) => {
    if (!enabled || trackedSelector) return;
    const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(itemSelector) ?? null;
    if (!target || target.matches(':disabled, [aria-disabled="true"], [data-disabled]')) {
      if (visibleRef.current) hide();
      return;
    }
    if (target !== hoveredElRef.current || !visibleRef.current) {
      hoveredElRef.current = target;
      positionTo(target);
    }
  }, [enabled, hide, itemSelector, positionTo, trackedSelector]);

  const onPointerLeave = useCallback(() => {
    if (!trackedSelector) hide();
  }, [hide, trackedSelector]);

  return { containerRef, plateRef, onPointerMove, onPointerLeave };
}
