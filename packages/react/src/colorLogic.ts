export interface HsvColor {
  h: number;
  s: number;
  v: number;
}

export const DEFAULT_COLOR_HEX = '#16A34A';

export function clampNumber(num: number, min: number, max: number): number {
  if (!Number.isFinite(num)) return min;
  return Math.min(max, Math.max(min, num));
}

export function normalizeHex(raw: string): string | null {
  const cleaned = raw.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return `#${cleaned.split('').map(ch => ch + ch).join('').toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return null;
}

export function hexToHsv(hex: string): HsvColor {
  const normalized = normalizeHex(hex) ?? DEFAULT_COLOR_HEX;
  const r = parseInt(normalized.slice(1, 3), 16) / 255;
  const g = parseInt(normalized.slice(3, 5), 16) / 255;
  const b = parseInt(normalized.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  let h = 0;
  if (delta !== 0) {
    if (max === r) h = 60 * (((g - b) / delta) % 6);
    else if (max === g) h = 60 * ((b - r) / delta + 2);
    else h = 60 * ((r - g) / delta + 4);
  }
  if (h < 0) h += 360;
  const s = max === 0 ? 0 : (delta / max) * 100;
  const v = max * 100;
  return {
    h: Math.round(h) % 360,
    s: Math.round(s),
    v: Math.round(v),
  };
}

export function hsvToHex({ h, s, v }: HsvColor): string {
  const sat = clampNumber(s, 0, 100) / 100;
  const val = clampNumber(v, 0, 100) / 100;
  const safeH = Number.isFinite(h) ? h : 0;
  const hue = ((safeH % 360) + 360) % 360;
  const c = val * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = val - c;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const toHex = (channel: number) => Math.round((channel + m) * 255).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function syncHsvPreservingHue(prev: HsvColor, hex: string): HsvColor {
  const parsed = hexToHsv(hex);
  const keepHue = parsed.s === 0 || parsed.v === 0;
  return keepHue ? { h: prev.h, s: parsed.s, v: parsed.v } : parsed;
}

export function stepSaturationValue(hsv: HsvColor, key: string, shiftKey: boolean): HsvColor | null {
  const delta = shiftKey ? 1 : 5;
  if (key === 'ArrowRight') return { ...hsv, s: clampNumber(hsv.s + delta, 0, 100) };
  if (key === 'ArrowLeft') return { ...hsv, s: clampNumber(hsv.s - delta, 0, 100) };
  if (key === 'ArrowUp') return { ...hsv, v: clampNumber(hsv.v + delta, 0, 100) };
  if (key === 'ArrowDown') return { ...hsv, v: clampNumber(hsv.v - delta, 0, 100) };
  return null;
}

export function stepHue(hsv: HsvColor, key: string, shiftKey: boolean): HsvColor | null {
  const delta = shiftKey ? 1 : 10;
  if (key === 'ArrowRight' || key === 'ArrowUp') return { ...hsv, h: (hsv.h + delta) % 360 };
  if (key === 'ArrowLeft' || key === 'ArrowDown') return { ...hsv, h: (hsv.h - delta + 360) % 360 };
  if (key === 'Home') return { ...hsv, h: 0 };
  if (key === 'End') return { ...hsv, h: 359 };
  return null;
}
