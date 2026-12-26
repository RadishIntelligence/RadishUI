export interface CascaderOptionLike {
  value: string;
  label: string;
  children?: readonly CascaderOptionLike[];
  disabled?: boolean;
}

export function resolveOptionChain<T extends CascaderOptionLike>(
  options: readonly T[],
  path: readonly string[],
): T[] {
  const chain: T[] = [];
  let level = options;
  for (const segment of path) {
    const found = level.find(option => option.value === segment);
    if (!found) break;
    chain.push(found);
    level = (found.children ?? []) as readonly T[];
  }
  return chain;
}

export function buildCascaderColumns<T extends CascaderOptionLike>(
  options: readonly T[],
  activePath: readonly string[],
): readonly (readonly T[])[] {
  const columns: (readonly T[])[] = [options];
  let level = options;
  for (const segment of activePath) {
    const found = level.find(option => option.value === segment);
    if (!found?.children || found.children.length === 0) break;
    const children = found.children as readonly T[];
    columns.push(children);
    level = children;
  }
  return columns;
}

export function resolveInitialCascaderState<T extends CascaderOptionLike>(
  options: readonly T[],
  selectedPath: readonly string[],
): { activePath: string[]; focusColumn: number } {
  if (selectedPath.length > 0) {
    const validChain = resolveOptionChain(options, selectedPath);
    if (validChain.length > 0) {
      const validPath = validChain.map(item => item.value);
      const columns = buildCascaderColumns(options, validPath);
      return {
        activePath: validPath,
        focusColumn: Math.min(validPath.length - 1, columns.length - 1),
      };
    }
  }
  const firstEnabled = options.find(item => !item.disabled);
  return {
    activePath: firstEnabled ? [firstEnabled.value] : [],
    focusColumn: 0,
  };
}

export function stepCascaderKeyboard<T extends CascaderOptionLike>(
  columns: readonly (readonly T[])[],
  activePath: readonly string[],
  focusColumn: number,
  key: string,
): { activePath: string[]; focusColumn: number } | null {
  const col = columns[focusColumn];
  if (!col || col.length === 0) return null;
  const enabled = col.filter(item => !item.disabled);
  if (enabled.length === 0) return null;
  const currentVal = activePath[focusColumn];
  const currentIndex = enabled.findIndex(item => item.value === currentVal);

  if (key === 'ArrowDown' || key === 'ArrowUp') {
    const delta = key === 'ArrowDown' ? 1 : -1;
    const nextIdx = currentIndex === -1
      ? (delta > 0 ? 0 : enabled.length - 1)
      : (currentIndex + delta + enabled.length) % enabled.length;
    const target = enabled[nextIdx];
    return {
      activePath: [...activePath.slice(0, focusColumn), target.value],
      focusColumn,
    };
  }
  if (key === 'ArrowRight') {
    const activeOpt = col.find(item => item.value === currentVal && !item.disabled);
    const firstChild = activeOpt?.children?.find(child => !child.disabled);
    if (!firstChild) return null;
    return {
      activePath: [...activePath.slice(0, focusColumn + 1), firstChild.value],
      focusColumn: focusColumn + 1,
    };
  }
  if (key === 'ArrowLeft' && focusColumn > 0) {
    return {
      activePath: activePath.slice(0, focusColumn),
      focusColumn: focusColumn - 1,
    };
  }
  return null;
}
