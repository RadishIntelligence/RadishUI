export interface TransferItemLike {
  key: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export function partitionTransferItems<T extends TransferItemLike>(
  dataSource: readonly T[],
  targetKeys: readonly string[],
): { sourceItems: T[]; targetItems: T[] } {
  const targetSet = new Set(targetKeys);
  const sourceItems: T[] = [];
  const targetItems: T[] = [];
  for (const item of dataSource) {
    if (targetSet.has(item.key)) targetItems.push(item);
    else sourceItems.push(item);
  }
  return { sourceItems, targetItems };
}

export function filterTransferItems<T extends TransferItemLike>(
  items: readonly T[],
  query: string,
): T[] {
  const trimmed = query.trim().toLocaleLowerCase();
  if (!trimmed) return [...items];
  return items.filter(item => (
    item.label.toLocaleLowerCase().includes(trimmed) ||
    (item.description?.toLocaleLowerCase().includes(trimmed) ?? false)
  ));
}

export function filterValidTransferKeys<T extends TransferItemLike>(
  items: readonly T[],
  checkedKeys: readonly string[],
): string[] {
  const allowed = new Set(items.filter(item => !item.disabled).map(item => item.key));
  const seen = new Set<string>();
  const valid: string[] = [];
  for (const key of checkedKeys) {
    if (allowed.has(key) && !seen.has(key)) {
      seen.add(key);
      valid.push(key);
    }
  }
  return valid;
}

export function computeTransferPaneSelection<T extends TransferItemLike>(
  filteredItems: readonly T[],
  checkedKeys: readonly string[],
  disabled: boolean,
): {
  enabledFiltered: T[];
  checkedInEnabled: number;
  allChecked: boolean;
  indeterminate: boolean;
} {
  const enabledFiltered = filteredItems.filter(item => !item.disabled && !disabled);
  const checkedSet = new Set(checkedKeys);
  const checkedInEnabled = enabledFiltered.filter(item => checkedSet.has(item.key)).length;
  const allChecked = enabledFiltered.length > 0 && checkedInEnabled === enabledFiltered.length;
  const indeterminate = checkedInEnabled > 0 && !allChecked;
  return { enabledFiltered, checkedInEnabled, allChecked, indeterminate };
}

export function toggleTransferPaneAll<T extends TransferItemLike>(
  filteredItems: readonly T[],
  checkedKeys: readonly string[],
  checked: boolean,
  disabled: boolean,
): string[] {
  const enabledKeys = new Set(
    filteredItems.filter(item => !item.disabled && !disabled).map(item => item.key),
  );
  if (checked) {
    const next = new Set(checkedKeys);
    for (const key of enabledKeys) next.add(key);
    return [...next];
  }
  return checkedKeys.filter(key => !enabledKeys.has(key));
}

export function toggleTransferPaneItem(
  checkedKeys: readonly string[],
  key: string,
  checked: boolean,
): string[] {
  if (checked) {
    return checkedKeys.includes(key) ? [...checkedKeys] : [...checkedKeys, key];
  }
  return checkedKeys.filter(existing => existing !== key);
}

export function moveTransferRight(
  currentTargets: readonly string[],
  validSourceChecked: readonly string[],
): { nextTargetKeys: string[]; moveKeys: string[] } {
  const existing = new Set(currentTargets);
  const moveKeys: string[] = [];
  for (const key of validSourceChecked) {
    if (!existing.has(key)) {
      existing.add(key);
      moveKeys.push(key);
    }
  }
  return {
    nextTargetKeys: [...currentTargets, ...moveKeys],
    moveKeys,
  };
}

export function moveTransferLeft(
  currentTargets: readonly string[],
  validTargetChecked: readonly string[],
): { nextTargetKeys: string[]; moveKeys: string[] } {
  const movingSet = new Set(validTargetChecked);
  const moveKeys = currentTargets.filter(key => movingSet.has(key));
  const nextTargetKeys = currentTargets.filter(key => !movingSet.has(key));
  return { nextTargetKeys, moveKeys };
}
