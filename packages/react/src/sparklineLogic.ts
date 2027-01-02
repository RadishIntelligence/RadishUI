export interface SparklineTickBar {
  x: number;
  y1: number;
  y2: number;
  active: boolean;
  value: number;
}

export interface SparklineDot {
  cx: number;
  cy: number;
  active: boolean;
}

export function clampHighlightRange(
  length: number,
  range?: readonly [number, number],
): readonly [number, number] | null {
  if (length <= 0 || !range) return null;
  const rawFrom = Number.isFinite(range[0]) ? Math.trunc(range[0]) : 0;
  const rawTo = Number.isFinite(range[1]) ? Math.trunc(range[1]) : length - 1;
  const start = Math.max(0, Math.min(length - 1, Math.min(rawFrom, rawTo)));
  const end = Math.max(0, Math.min(length - 1, Math.max(rawFrom, rawTo)));
  return [start, end];
}

function sanitizeSeries(data: readonly number[]): number[] {
  return data.map(value => (Number.isFinite(value) && value > 0 ? value : 0));
}

export function buildTickBars(
  data: readonly number[],
  height = 38,
  highlightRange?: readonly [number, number],
): { width: number; height: number; bars: SparklineTickBar[] } {
  const clean = sanitizeSeries(data);
  const safeHeight = Math.max(16, Math.min(120, Math.round(Number.isFinite(height) ? height : 38)));
  const gap = 7;
  const width = Math.max(gap, clean.length * gap);
  const max = Math.max(...clean, 1);
  const clamped = clampHighlightRange(clean.length, highlightRange);

  const bars = clean.map((value, index) => {
    const barHeight = value > 0 ? Math.max(2, (value / max) * safeHeight) : 2;
    const x = index * gap + gap / 2;
    const active = clamped ? index >= clamped[0] && index <= clamped[1] : true;
    return {
      x,
      y1: safeHeight,
      y2: Number((safeHeight - barHeight).toFixed(2)),
      active,
      value,
    };
  });

  return { width, height: safeHeight, bars };
}

export function buildDotMatrix(
  data: readonly number[],
  rows = 5,
  highlightRange?: readonly [number, number],
): { width: number; height: number; radius: number; dots: SparklineDot[] } {
  const clean = sanitizeSeries(data);
  const safeRows = Math.max(2, Math.min(10, Math.round(Number.isFinite(rows) ? rows : 5)));
  const gap = 7;
  const radius = 2;
  const height = safeRows * gap;
  const width = Math.max(gap, clean.length * gap);
  const max = Math.max(...clean, 1);
  const clamped = clampHighlightRange(clean.length, highlightRange);
  const dots: SparklineDot[] = [];

  clean.forEach((value, index) => {
    const count = value > 0 ? Math.max(1, Math.round((value / max) * safeRows)) : 0;
    const active = clamped ? index >= clamped[0] && index <= clamped[1] : true;
    for (let row = 0; row < count; row += 1) {
      dots.push({
        cx: index * gap + gap / 2,
        cy: height - row * gap - gap / 2,
        active,
      });
    }
  });

  return { width, height, radius, dots };
}
