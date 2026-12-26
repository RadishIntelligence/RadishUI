export interface TreeNodeLike {
  key: string;
  label: string;
  children?: readonly TreeNodeLike[];
  disabled?: boolean;
}

export interface TreeFlatMeta<T extends TreeNodeLike = TreeNodeLike> {
  node: T;
  parentKey: string | null;
  level: number;
  descendantKeys: string[];
}

export interface VisibleTreeRow<T extends TreeNodeLike = TreeNodeLike> {
  node: T;
  level: number;
  parentKey: string | null;
  hasChildren: boolean;
}

export function indexTree<T extends TreeNodeLike>(nodes: readonly T[]): {
  map: Map<string, TreeFlatMeta<T>>;
  allParentKeys: string[];
} {
  const map = new Map<string, TreeFlatMeta<T>>();
  const allParentKeys: string[] = [];

  function walk(list: readonly T[], parentKey: string | null, level: number): string[] {
    const collected: string[] = [];
    for (const node of list) {
      const children = (node.children ?? []) as readonly T[];
      const hasChildren = children.length > 0;
      if (hasChildren) allParentKeys.push(node.key);
      const desc = hasChildren ? walk(children, node.key, level + 1) : [];
      map.set(node.key, { node, parentKey, level, descendantKeys: desc });
      if (!node.disabled) collected.push(node.key);
      collected.push(...desc);
    }
    return collected;
  }

  walk(nodes, null, 1);
  return { map, allParentKeys };
}

export function computeCascadeChecks(
  nodes: readonly TreeNodeLike[],
  rawChecked: readonly string[],
  strictly: boolean,
): { checkedSet: Set<string>; halfCheckedSet: Set<string> } {
  const checkedSet = new Set(rawChecked);
  const halfCheckedSet = new Set<string>();
  if (strictly) return { checkedSet, halfCheckedSet };

  function walk(list: readonly TreeNodeLike[]): { allChecked: boolean; anyChecked: boolean } {
    let enabledCount = 0;
    let checkedCount = 0;
    let any = false;
    for (const node of list) {
      const children = node.children ?? [];
      if (children.length > 0) {
        const childState = walk(children);
        const selfChecked = checkedSet.has(node.key);
        if (childState.allChecked) {
          checkedSet.add(node.key);
          halfCheckedSet.delete(node.key);
          if (!node.disabled) {
            enabledCount += 1;
            checkedCount += 1;
          }
          any = true;
        } else if (childState.anyChecked) {
          checkedSet.delete(node.key);
          halfCheckedSet.add(node.key);
          if (!node.disabled) enabledCount += 1;
          any = true;
        } else {
          if (selfChecked) checkedSet.delete(node.key);
          if (!node.disabled) enabledCount += 1;
        }
      } else if (!node.disabled) {
        enabledCount += 1;
        if (checkedSet.has(node.key)) {
          checkedCount += 1;
          any = true;
        }
      } else if (checkedSet.has(node.key)) {
        any = true;
      }
    }
    return { allChecked: enabledCount > 0 && checkedCount === enabledCount, anyChecked: any };
  }

  walk(nodes);
  return { checkedSet, halfCheckedSet };
}

export function toggleTreeCheck(
  nodes: readonly TreeNodeLike[],
  currentChecked: readonly string[],
  key: string,
  nextChecked: boolean,
  strictly: boolean,
  preindexedMap?: ReadonlyMap<string, TreeFlatMeta>,
): { checkedKeys: string[]; halfCheckedKeys: string[] } {
  const metaMap = preindexedMap ?? indexTree(nodes).map;
  const base = computeCascadeChecks(nodes, currentChecked, strictly);
  const meta = metaMap.get(key);
  if (!meta || meta.node.disabled) {
    return { checkedKeys: [...base.checkedSet], halfCheckedKeys: [...base.halfCheckedSet] };
  }

  const nextSet = new Set(base.checkedSet);
  if (strictly) {
    if (nextChecked) nextSet.add(key);
    else nextSet.delete(key);
  } else {
    const targets = [key, ...meta.descendantKeys];
    for (const target of targets) {
      if (nextChecked) nextSet.add(target);
      else nextSet.delete(target);
    }
  }

  const recomputed = computeCascadeChecks(nodes, [...nextSet], strictly);
  return {
    checkedKeys: [...recomputed.checkedSet],
    halfCheckedKeys: [...recomputed.halfCheckedSet],
  };
}

export function removeTreeSelectKey(
  nodes: readonly TreeNodeLike[],
  selectedKeys: readonly string[],
  key: string,
): string[] {
  const { map } = indexTree(nodes);
  const meta = map.get(key);
  if (!meta) return selectedKeys.filter(item => item !== key);
  return toggleTreeCheck(nodes, selectedKeys, key, false, false, map).checkedKeys;
}

export function filterTreeNodes<T extends TreeNodeLike>(
  nodes: readonly T[],
  query: string,
): { filtered: T[]; autoExpand: Set<string> } {
  const trimmed = query.trim().toLocaleLowerCase();
  const autoExpand = new Set<string>();
  if (!trimmed) return { filtered: [...nodes], autoExpand };

  function visit(list: readonly T[]): T[] {
    const out: T[] = [];
    for (const node of list) {
      const matchedSelf = node.label.toLocaleLowerCase().includes(trimmed);
      const children = node.children as readonly T[] | undefined;
      const matchedChildren = children ? visit(children) : [];
      if (matchedSelf || matchedChildren.length > 0) {
        if (matchedChildren.length > 0) autoExpand.add(node.key);
        out.push(
          matchedChildren.length > 0
            ? { ...node, children: matchedChildren }
            : { ...node, children: matchedSelf ? node.children : undefined },
        );
      }
    }
    return out;
  }

  return { filtered: visit(nodes), autoExpand };
}

export function flattenVisibleTreeRows<T extends TreeNodeLike>(
  nodes: readonly T[],
  expandedSet: ReadonlySet<string>,
): VisibleTreeRow<T>[] {
  const rows: VisibleTreeRow<T>[] = [];
  function collect(list: readonly T[], level: number, parentKey: string | null) {
    for (const node of list) {
      const children = node.children as readonly T[] | undefined;
      const hasChildren = Boolean(children && children.length > 0);
      rows.push({ node, level, parentKey, hasChildren });
      if (hasChildren && expandedSet.has(node.key)) {
        collect(children!, level + 1, node.key);
      }
    }
  }
  collect(nodes, 1, null);
  return rows;
}

export function flattenTreeLabels(
  nodes: readonly TreeNodeLike[],
  map = new Map<string, string>(),
): Map<string, string> {
  for (const node of nodes) {
    map.set(node.key, node.label);
    if (node.children) flattenTreeLabels(node.children, map);
  }
  return map;
}

export function toTreeKeyArray(value: string | readonly string[] | null | undefined): string[] {
  if (value === null || value === undefined || value === '') return [];
  return Array.isArray(value) ? [...value] : [value as string];
}
