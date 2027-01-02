export type PodTransitionPhase = 'idle' | 'split' | 'merge' | 'rebind';

export function clampStageInset(inset: number | undefined, fallback = 6): number {
  if (inset === undefined || !Number.isFinite(inset)) return fallback;
  return Math.min(Math.max(0, Math.round(inset)), 24);
}

export function resolvePodTransitionPhase(
  prevKey: string | null | undefined,
  nextKey: string | null | undefined,
): PodTransitionPhase {
  const prev = prevKey ?? null;
  const next = nextKey ?? null;
  if (prev === next) return 'idle';
  if (prev === null && next !== null) return 'split';
  if (prev !== null && next === null) return 'merge';
  return 'rebind';
}

export function resolveStageIdentityHidden(params: {
  hideIdentity?: boolean;
  inspectorSide?: 'left' | 'right';
  hasInspector?: boolean;
}): boolean {
  if (params.hideIdentity) return true;
  if (params.inspectorSide === 'left' && params.hasInspector) return true;
  return false;
}
