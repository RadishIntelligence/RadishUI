export type DataTableSortDirection = 'none' | 'asc' | 'desc';

export interface DataTableSortState {
  key: string;
  direction: DataTableSortDirection;
}

export type DataTableFilterValues = Record<string, string[]>;

export interface DataTableColumnLogic<T = Record<string, unknown>> {
  key: string;
  dataIndex?: keyof T & string;
  sorter?: (a: T, b: T) => number;
  onFilter?: (value: string, record: T) => boolean;
  hideable?: boolean;
  defaultHidden?: boolean;
}

export interface FlattenedDataRow<T> {
  record: T;
  key: string;
  level: number;
  hasChildren: boolean;
}

export type RowKeyGetter<T> = (keyof T & string) | ((record: T) => string);

export function getRecordKey<T>(record: T, rowKey: RowKeyGetter<T>): string {
  if (typeof rowKey === 'function') return rowKey(record);
  return String((record as Record<string, unknown>)[rowKey]);
}

export function getFieldValue<T>(record: T, dataIndex?: string): unknown {
  if (!dataIndex) return undefined;
  return (record as Record<string, unknown>)[dataIndex];
}

export function defaultCompare(a: unknown, b: unknown): number {
  if (a === b) return 0;
  const aMissing = a === null || a === undefined || (typeof a === 'number' && Number.isNaN(a));
  const bMissing = b === null || b === undefined || (typeof b === 'number' && Number.isNaN(b));
  if (aMissing && bMissing) return 0;
  if (aMissing) return -1;
  if (bMissing) return 1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'zh-CN');
}

export function nextSortState(prev: DataTableSortState, colKey: string): DataTableSortState {
  if (prev.key !== colKey) return { key: colKey, direction: 'asc' };
  if (prev.direction === 'asc') return { key: colKey, direction: 'desc' };
  return { key: '', direction: 'none' };
}

export function updateFilterMap(
  prev: Readonly<Record<string, readonly string[]>>,
  colKey: string,
  values: readonly string[],
): DataTableFilterValues {
  const next: DataTableFilterValues = {};
  for (const [key, list] of Object.entries(prev)) {
    if (key === colKey) continue;
    const cleaned = [...new Set(list)];
    if (cleaned.length > 0) next[key] = cleaned;
  }
  const normalized = [...new Set(values)];
  if (normalized.length > 0) next[colKey] = normalized;
  return next;
}

export function hasTreeRows<T>(data: readonly T[], childrenColumnName: string): boolean {
  return data.some(record => {
    const childList = (record as Record<string, unknown>)[childrenColumnName];
    return Array.isArray(childList) && childList.length > 0;
  });
}

export function processDataTableRows<T>(
  data: readonly T[],
  columns: readonly DataTableColumnLogic<T>[],
  filterMap: Readonly<Record<string, readonly string[]>>,
  sortState: DataTableSortState,
  manual = false,
): T[] {
  let rows = [...data];
  if (manual) return rows;
  for (const col of columns) {
    const activeValues = filterMap[col.key];
    if (!activeValues || activeValues.length === 0) continue;
    rows = rows.filter(record => activeValues.some(val => (
      col.onFilter
        ? col.onFilter(val, record)
        : String(getFieldValue(record, col.dataIndex)) === val
    )));
  }
  if (sortState.direction !== 'none' && sortState.key) {
    const col = columns.find(item => item.key === sortState.key);
    if (col) {
      const sign = sortState.direction === 'asc' ? 1 : -1;
      rows.sort((a, b) => {
        const base = col.sorter
          ? col.sorter(a, b)
          : defaultCompare(getFieldValue(a, col.dataIndex), getFieldValue(b, col.dataIndex));
        return base * sign;
      });
    }
  }
  return rows;
}

export function flattenDataTableRows<T>(
  rows: readonly T[],
  rowKey: RowKeyGetter<T>,
  childrenColumnName: string,
  treeExpandedKeys: readonly string[],
): FlattenedDataRow<T>[] {
  const expandedSet = new Set(treeExpandedKeys);
  const out: FlattenedDataRow<T>[] = [];
  function collect(list: readonly T[], level: number) {
    for (const record of list) {
      const key = getRecordKey(record, rowKey);
      const childList = (record as Record<string, unknown>)[childrenColumnName];
      const hasChildren = Array.isArray(childList) && childList.length > 0;
      out.push({ record, key, level, hasChildren });
      if (hasChildren && expandedSet.has(key)) {
        collect(childList as T[], level + 1);
      }
    }
  }
  collect(rows, 0);
  return out;
}

export function collectAllDataTableRows<T>(
  data: readonly T[],
  rowKey: RowKeyGetter<T>,
  childrenColumnName: string,
): Map<string, T> {
  const map = new Map<string, T>();
  function walk(list: readonly T[]) {
    for (const record of list) {
      map.set(getRecordKey(record, rowKey), record);
      const childList = (record as Record<string, unknown>)[childrenColumnName];
      if (Array.isArray(childList) && childList.length > 0) {
        walk(childList as T[]);
      }
    }
  }
  walk(data);
  return map;
}

export function computeDataTableSelection<T>(
  flattenedRows: readonly FlattenedDataRow<T>[],
  selectedRowKeys: readonly string[],
  getCheckboxDisabled?: (record: T) => boolean,
): {
  selectableRows: FlattenedDataRow<T>[];
  selectedKeySet: Set<string>;
  selectedInViewCount: number;
  allSelected: boolean;
  headerCheckState: boolean | 'indeterminate';
} {
  const selectableRows = flattenedRows.filter(item => !getCheckboxDisabled?.(item.record));
  const selectedKeySet = new Set(selectedRowKeys);
  const selectedInViewCount = selectableRows.filter(item => selectedKeySet.has(item.key)).length;
  const allSelected = selectableRows.length > 0 && selectedInViewCount === selectableRows.length;
  const headerCheckState: boolean | 'indeterminate' = allSelected
    ? true
    : (selectedInViewCount > 0 ? 'indeterminate' : false);
  return { selectableRows, selectedKeySet, selectedInViewCount, allSelected, headerCheckState };
}

function resolveSelectedRecords<T>(allRecords: ReadonlyMap<string, T>, keys: readonly string[]): T[] {
  const rows: T[] = [];
  for (const key of keys) {
    const record = allRecords.get(key);
    if (record !== undefined) rows.push(record);
  }
  return rows;
}

export function toggleDataTableSelectAll<T>(
  allRecords: ReadonlyMap<string, T>,
  flattenedRows: readonly FlattenedDataRow<T>[],
  selectedRowKeys: readonly string[],
  checked: boolean,
  getCheckboxDisabled?: (record: T) => boolean,
): { keys: string[]; rows: T[] } {
  const selectableKeys = flattenedRows
    .filter(item => !getCheckboxDisabled?.(item.record))
    .map(item => item.key);
  const selectableKeySet = new Set(selectableKeys);
  let nextKeys: string[];
  if (checked) {
    const merged = new Set(selectedRowKeys);
    for (const key of selectableKeys) merged.add(key);
    nextKeys = [...merged];
  } else {
    nextKeys = selectedRowKeys.filter(key => !selectableKeySet.has(key));
  }
  return { keys: nextKeys, rows: resolveSelectedRecords(allRecords, nextKeys) };
}

export function toggleDataTableSelectRow<T>(
  allRecords: ReadonlyMap<string, T>,
  selectedRowKeys: readonly string[],
  key: string,
  checked: boolean,
): { keys: string[]; rows: T[] } {
  const selectedKeySet = new Set(selectedRowKeys);
  const nextKeys = checked
    ? (selectedKeySet.has(key) ? [...selectedRowKeys] : [...selectedRowKeys, key])
    : selectedRowKeys.filter(existing => existing !== key);
  return { keys: nextKeys, rows: resolveSelectedRecords(allRecords, nextKeys) };
}

export function resolveDefaultVisibleColumnKeys<T>(
  columns: readonly Pick<DataTableColumnLogic<T>, 'key' | 'hideable' | 'defaultHidden'>[],
): string[] {
  if (columns.length === 0) return [];
  const defaults = columns
    .filter(col => col.hideable === false || !col.defaultHidden)
    .map(col => col.key);
  return defaults.length > 0 ? defaults : [columns[0].key];
}

export function resolveVisibleColumns<C extends Pick<DataTableColumnLogic, 'key' | 'hideable'>>(
  columns: readonly C[],
  visibleKeys: readonly string[] | undefined,
): C[] {
  if (columns.length === 0) return [];
  if (visibleKeys === undefined) return [...columns];
  const keySet = new Set(visibleKeys);
  const filtered = columns.filter(col => col.hideable === false || keySet.has(col.key));
  return filtered.length > 0 ? filtered : [columns[0]];
}

export function toggleVisibleColumnKey<T>(
  columns: readonly Pick<DataTableColumnLogic<T>, 'key' | 'hideable'>[],
  currentKeys: readonly string[],
  targetKey: string,
  visible: boolean,
): string[] {
  const target = columns.find(col => col.key === targetKey);
  const active = new Set(resolveVisibleColumns(columns, currentKeys).map(col => col.key));
  if (!target) return columns.filter(col => active.has(col.key)).map(col => col.key);
  if (visible) {
    active.add(targetKey);
  } else if (target.hideable !== false && active.size > 1) {
    active.delete(targetKey);
  }
  return columns.filter(col => active.has(col.key)).map(col => col.key);
}

export function areColumnKeyListsEqual(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((key, index) => key === b[index]);
}
