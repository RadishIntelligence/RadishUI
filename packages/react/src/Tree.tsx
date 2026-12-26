import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useRadishConfig } from './ConfigProvider';
import { Checkbox } from './Controls';
import { ChevronRightIcon, SearchIcon, XIcon } from './Icons';
import {
  computeCascadeChecks,
  filterTreeNodes,
  flattenVisibleTreeRows,
  indexTree,
  toggleTreeCheck,
} from './treeLogic';

export { computeCascadeChecks };

export interface TreeNode {
  /** 节点唯一键。 */
  key: string;
  /** 节点展示文案。 */
  label: string;
  /** 可选前置图标。 */
  icon?: ReactNode;
  /** 子节点列表。 */
  children?: readonly TreeNode[];
  /** 禁用该节点。 */
  disabled?: boolean;
}

export interface TreeProps {
  /** 树形节点数据源。 */
  nodes: readonly TreeNode[];
  /** 受控展开节点键列表。 */
  expandedKeys?: readonly string[];
  /** 非受控初始展开节点键列表。 */
  defaultExpandedKeys?: readonly string[];
  /** 初始是否展开全部父节点。 */
  defaultExpandAll?: boolean;
  /** 展开节点变化回调。 */
  onExpandedKeysChange?: (keys: string[]) => void;
  /** 受控选中节点键列表。 */
  selectedKeys?: readonly string[];
  /** 非受控初始选中节点键列表。 */
  defaultSelectedKeys?: readonly string[];
  /** 是否允许多选节点（点击切换）。 */
  multiple?: boolean;
  /** 选中节点变化回调。 */
  onSelectedKeysChange?: (keys: string[]) => void;
  /** 显示复选框并启用级联勾选与半选联动。 */
  checkable?: boolean;
  /** 受控勾选节点键列表。 */
  checkedKeys?: readonly string[];
  /** 非受控初始勾选节点键列表。 */
  defaultCheckedKeys?: readonly string[];
  /** 勾选变化回调，同时回传半选父节点键列表。 */
  onCheckedKeysChange?: (checkedKeys: string[], halfCheckedKeys: string[]) => void;
  /** 父子节点勾选独立，不自动级联。 */
  checkStrictly?: boolean;
  /** 显示内置搜索框，自动过滤并高亮命中节点与祖先路径。 */
  searchable?: boolean;
  /** 外部受控搜索关键词（可独立于 searchable 传入）。 */
  searchQuery?: string;
  /** 搜索框占位文案；未传时读取 ConfigProvider 语言包。 */
  searchPlaceholder?: string;
  /** 无匹配节点时的空态文案；未传时读取 ConfigProvider 语言包。 */
  emptyText?: string;
  /** 树控件的可访问名称。 */
  label?: string;
  /** 附加类名。 */
  className?: string;
}

function highlightLabel(label: string, query: string): ReactNode {
  const trimmed = query.trim();
  if (!trimmed) return label;
  const lower = label.toLocaleLowerCase();
  const needle = trimmed.toLocaleLowerCase();
  const idx = lower.indexOf(needle);
  if (idx === -1) return label;
  return <>
    {label.slice(0, idx)}
    <mark className="rd-tree__mark">{label.slice(idx, idx + trimmed.length)}</mark>
    {label.slice(idx + trimmed.length)}
  </>;
}

export function Tree({
  nodes,
  expandedKeys,
  defaultExpandedKeys,
  defaultExpandAll = false,
  onExpandedKeysChange,
  selectedKeys,
  defaultSelectedKeys = [],
  multiple = false,
  onSelectedKeysChange,
  checkable = false,
  checkedKeys,
  defaultCheckedKeys = [],
  onCheckedKeysChange,
  checkStrictly = false,
  searchable = false,
  searchQuery,
  searchPlaceholder,
  emptyText,
  label,
  className = '',
}: TreeProps) {
  const { locale } = useRadishConfig();
  const treeRef = useRef<HTMLDivElement>(null);
  const { map: metaMap, allParentKeys } = useMemo(() => indexTree(nodes), [nodes]);

  const [internalExpanded, setInternalExpanded] = useState<string[]>(() =>
    defaultExpandedKeys ? [...defaultExpandedKeys] : (defaultExpandAll ? [...allParentKeys] : []),
  );
  const [internalSelected, setInternalSelected] = useState<string[]>(() => [...defaultSelectedKeys]);
  const [internalChecked, setInternalChecked] = useState<string[]>(() => [...defaultCheckedKeys]);
  const [internalQuery, setInternalQuery] = useState('');
  const [focusedKey, setFocusedKey] = useState<string | undefined>(() => nodes[0]?.key);

  const activeQuery = searchQuery !== undefined ? searchQuery : internalQuery;
  const { filtered, autoExpand } = useMemo(() => filterTreeNodes(nodes, activeQuery), [nodes, activeQuery]);

  const currentExpanded = expandedKeys ?? internalExpanded;
  const expandedSet = useMemo(() => {
    const set = new Set(currentExpanded);
    for (const key of autoExpand) set.add(key);
    return set;
  }, [currentExpanded, autoExpand]);

  const currentSelected = selectedKeys ?? internalSelected;
  const selectedSet = useMemo(() => new Set(currentSelected), [currentSelected]);

  const rawChecked = checkedKeys ?? internalChecked;
  const { checkedSet, halfCheckedSet } = useMemo(
    () => computeCascadeChecks(nodes, rawChecked, checkStrictly),
    [nodes, rawChecked, checkStrictly],
  );

  const visibleRows = useMemo(
    () => flattenVisibleTreeRows(filtered, expandedSet),
    [filtered, expandedSet],
  );

  const activeFocusedKey = visibleRows.some(row => row.node.key === focusedKey)
    ? focusedKey
    : visibleRows[0]?.node.key;

  function setExpanded(next: string[]) {
    if (expandedKeys === undefined) setInternalExpanded(next);
    onExpandedKeysChange?.(next);
  }

  function toggleExpand(key: string) {
    const exists = currentExpanded.includes(key);
    setExpanded(exists ? currentExpanded.filter(k => k !== key) : [...currentExpanded, key]);
  }

  function toggleSelect(node: TreeNode) {
    if (node.disabled) return;
    const exists = selectedSet.has(node.key);
    const next = multiple
      ? (exists ? currentSelected.filter(k => k !== node.key) : [...currentSelected, node.key])
      : [node.key];
    if (selectedKeys === undefined) setInternalSelected(next);
    onSelectedKeysChange?.(next);
  }

  function toggleCheck(node: TreeNode, nextChecked: boolean) {
    if (node.disabled) return;
    const { checkedKeys: nextCheckedArr, halfCheckedKeys: nextHalfArr } = toggleTreeCheck(
      nodes,
      rawChecked,
      node.key,
      nextChecked,
      checkStrictly,
      metaMap,
    );
    if (checkedKeys === undefined) setInternalChecked(nextCheckedArr);
    onCheckedKeysChange?.(nextCheckedArr, nextHalfArr);
  }

  function focusRow(key: string) {
    setFocusedKey(key);
    queueMicrotask(() => {
      treeRef.current?.querySelector<HTMLElement>(`[data-tree-key="${CSS.escape(key)}"]`)?.focus();
    });
  }

  function handleRowKeyDown(event: KeyboardEvent<HTMLDivElement>, index: number) {
    const row = visibleRows[index];
    if (!row) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const next = visibleRows[Math.min(visibleRows.length - 1, index + 1)];
      if (next) focusRow(next.node.key);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prev = visibleRows[Math.max(0, index - 1)];
      if (prev) focusRow(prev.node.key);
    } else if (event.key === 'Home' && visibleRows.length > 0) {
      event.preventDefault();
      focusRow(visibleRows[0].node.key);
    } else if (event.key === 'End' && visibleRows.length > 0) {
      event.preventDefault();
      focusRow(visibleRows[visibleRows.length - 1].node.key);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      if (row.hasChildren) {
        if (!expandedSet.has(row.node.key)) toggleExpand(row.node.key);
        else if (visibleRows[index + 1]?.parentKey === row.node.key) focusRow(visibleRows[index + 1].node.key);
      }
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (row.hasChildren && expandedSet.has(row.node.key)) {
        toggleExpand(row.node.key);
      } else if (row.parentKey) {
        focusRow(row.parentKey);
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      toggleSelect(row.node);
    } else if (event.key === ' ' && checkable) {
      event.preventDefault();
      toggleCheck(row.node, !checkedSet.has(row.node.key));
    }
  }

  return <div className={`rd-tree-wrap ${className}`.trim()}>
    {searchable && (
      <div className="rd-tree__search">
        <SearchIcon className="rd-tree__search-icon" size={15} />
        <input
          type="text"
          className="rd-tree__search-input"
          aria-label={searchPlaceholder ?? locale.tree.searchPlaceholder}
          placeholder={searchPlaceholder ?? locale.tree.searchPlaceholder}
          value={activeQuery}
          onChange={event => setInternalQuery(event.target.value)}
        />
        {activeQuery && (
          <button type="button" className="rd-input-group__clear" aria-label={locale.common.clear} onClick={() => setInternalQuery('')}>
            <XIcon size={14} />
          </button>
        )}
      </div>
    )}
    <div
      ref={treeRef}
      role="tree"
      aria-label={label}
      aria-multiselectable={multiple || checkable || undefined}
      className="rd-tree">
      {visibleRows.length === 0 ? (
        <div className="rd-tree__empty" role="status">{emptyText ?? locale.tree.empty}</div>
      ) : visibleRows.map((row, index) => {
        const isExpanded = row.hasChildren && expandedSet.has(row.node.key);
        const isSelected = selectedSet.has(row.node.key);
        const isChecked = checkedSet.has(row.node.key);
        const isHalf = halfCheckedSet.has(row.node.key);
        return <div
          key={row.node.key}
          role="treeitem"
          tabIndex={activeFocusedKey === row.node.key ? 0 : -1}
          data-tree-key={row.node.key}
          data-selected={isSelected ? '' : undefined}
          data-disabled={row.node.disabled ? '' : undefined}
          aria-level={row.level}
          aria-expanded={row.hasChildren ? isExpanded : undefined}
          aria-selected={isSelected}
          aria-checked={checkable ? (isHalf ? 'mixed' : isChecked) : undefined}
          aria-disabled={row.node.disabled || undefined}
          className="rd-tree__item"
          style={{ paddingLeft: `${(row.level - 1) * 20 + 8}px` }}
          onFocus={() => setFocusedKey(row.node.key)}
          onKeyDown={event => handleRowKeyDown(event, index)}
          onClick={() => toggleSelect(row.node)}>
          {row.hasChildren ? (
            <button
              type="button"
              tabIndex={-1}
              className="rd-tree__switcher"
              data-expanded={isExpanded ? '' : undefined}
              aria-label={isExpanded ? locale.tree.collapse : locale.tree.expand}
              onClick={event => {
                event.stopPropagation();
                toggleExpand(row.node.key);
              }}>
              <ChevronRightIcon size={14} />
            </button>
          ) : (
            <span className="rd-tree__switcher-spacer" aria-hidden="true" />
          )}
          {checkable && (
            <span className="rd-tree__checkbox" onClick={event => event.stopPropagation()}>
              <Checkbox
                tabIndex={-1}
                checked={isChecked}
                indeterminate={isHalf}
                disabled={row.node.disabled}
                aria-label={row.node.label}
                onChange={event => toggleCheck(row.node, event.target.checked)}
              />
            </span>
          )}
          {row.node.icon && <span className="rd-tree__icon" aria-hidden="true">{row.node.icon}</span>}
          <span className="rd-tree__label">{highlightLabel(row.node.label, activeQuery)}</span>
        </div>;
      })}
    </div>
  </div>;
}
