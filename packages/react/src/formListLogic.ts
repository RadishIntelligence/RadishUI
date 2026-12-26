export function addFormListItem<T>(
  items: readonly T[],
  value: T,
  options: { index?: number; maxItems?: number } = {},
): T[] | null {
  const { index, maxItems } = options;
  if (maxItems !== undefined && items.length >= maxItems) return null;
  const next = [...items];
  if (index === undefined || index < 0 || index > next.length) next.push(value);
  else next.splice(index, 0, value);
  return next;
}

export function removeFormListItem<T>(
  items: readonly T[],
  index: number,
  options: { minItems?: number } = {},
): T[] | null {
  const minItems = options.minItems ?? 0;
  if (items.length <= minItems || index < 0 || index >= items.length) return null;
  return items.filter((_, current) => current !== index);
}

export function moveFormListItem<T>(
  items: readonly T[],
  from: number,
  to: number,
): T[] | null {
  if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) return null;
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export function resolvePostRemoveFocusIndex(removedIndex: number, remainingCount: number): number {
  if (remainingCount <= 0) return -1;
  return Math.min(Math.max(0, removedIndex), remainingCount - 1);
}
