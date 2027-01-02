export type SlidingOrientation = 'horizontal' | 'vertical' | 'auto';

export interface LayoutBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface SlidingThumbGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
  orientation: 'horizontal' | 'vertical';
}

/**
 * Resolves sliding pill geometry for either a single-row horizontal track or a
 * single-column vertical track. Returns null when items wrap or spread across
 * multiple axes so callers cleanly fall back to per-item styling.
 */
export function computeSlidingThumbGeometry(
  items: readonly LayoutBox[],
  activeIndex: number,
  orientation: SlidingOrientation = 'auto',
  tolerance = 4,
): SlidingThumbGeometry | null {
  if (items.length < 2 || activeIndex < 0 || activeIndex >= items.length) return null;
  const active = items[activeIndex];
  if (!active || active.width <= 0 || active.height <= 0) return null;

  const first = items[0];
  const singleRow = items.every(item => Math.abs(item.top - first.top) <= tolerance);
  const singleColumn = items.every(item => Math.abs(item.left - first.left) <= tolerance);

  let resolved: 'horizontal' | 'vertical' | null = null;
  if (orientation === 'horizontal') {
    resolved = singleRow ? 'horizontal' : null;
  } else if (orientation === 'vertical') {
    resolved = singleColumn ? 'vertical' : null;
  } else if (singleRow) {
    resolved = 'horizontal';
  } else if (singleColumn) {
    resolved = 'vertical';
  }

  if (!resolved) return null;

  return {
    x: active.left,
    y: active.top,
    width: active.width,
    height: active.height,
    orientation: resolved,
  };
}

/**
 * Maps an item's viewport rect into a scrollable container's content coordinates
 * so shared sliding thumbs and hover plates stay aligned across nested DOM and scroll.
 */
export function computeRelativePlateBox(
  target: LayoutBox,
  container: { left: number; top: number; scrollLeft?: number; scrollTop?: number },
): { x: number; y: number; width: number; height: number } | null {
  if (target.width <= 0 || target.height <= 0) return null;
  const x = target.left - container.left + (container.scrollLeft ?? 0);
  const y = target.top - container.top + (container.scrollTop ?? 0);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return { x, y, width: target.width, height: target.height };
}
