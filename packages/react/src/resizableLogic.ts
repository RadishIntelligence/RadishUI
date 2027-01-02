export type ResizableOrientation = 'horizontal' | 'vertical';

export function normalizeResizableBounds(minSize: number, maxSize: number): { min: number; max: number } {
  const safeMin = Number.isFinite(minSize) ? Math.max(5, Math.min(95, minSize)) : 20;
  const safeMax = Number.isFinite(maxSize) ? Math.max(5, Math.min(95, maxSize)) : 80;
  return safeMin <= safeMax ? { min: safeMin, max: safeMax } : { min: safeMax, max: safeMin };
}

export function clampResizableSize(value: number, minSize = 20, maxSize = 80): number {
  const { min, max } = normalizeResizableBounds(minSize, maxSize);
  const safe = Number.isFinite(value) ? value : (min + max) / 2;
  const clamped = Math.min(max, Math.max(min, safe));
  return Math.round(clamped * 10) / 10;
}

export function computePointerSize(
  pointerPos: number,
  containerStart: number,
  containerSpan: number,
  minSize = 20,
  maxSize = 80,
): number {
  if (!Number.isFinite(containerSpan) || containerSpan <= 0) {
    return clampResizableSize(50, minSize, maxSize);
  }
  const ratio = ((pointerPos - containerStart) / containerSpan) * 100;
  return clampResizableSize(ratio, minSize, maxSize);
}

export function stepResizableSize(options: {
  current: number;
  key: string;
  orientation: ResizableOrientation;
  step: number;
  shiftKey?: boolean;
  minSize?: number;
  maxSize?: number;
  defaultSize?: number;
}): number | null {
  const {
    current,
    key,
    orientation,
    step,
    shiftKey = false,
    minSize = 20,
    maxSize = 80,
    defaultSize = 50,
  } = options;
  const { min, max } = normalizeResizableBounds(minSize, maxSize);
  const delta = shiftKey ? 1 : (Number.isFinite(step) && step > 0 ? step : 5);
  const decreaseKey = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp';
  const increaseKey = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';

  if (key === decreaseKey) return clampResizableSize(current - delta, min, max);
  if (key === increaseKey) return clampResizableSize(current + delta, min, max);
  if (key === 'Home') return clampResizableSize(min, min, max);
  if (key === 'End') return clampResizableSize(max, min, max);
  if (key === 'Enter') return clampResizableSize(defaultSize, min, max);
  return null;
}
