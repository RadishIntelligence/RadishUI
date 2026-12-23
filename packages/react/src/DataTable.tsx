import { Fragment, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import { Button } from './Button';
import { useRadishConfig } from './ConfigProvider';
import { Checkbox } from './Controls';
import { Empty } from './Empty';
import { ChevronRightIcon, FilterIcon } from './Icons';
import { Spin } from './Spin';
import { Table, TableSelectCheckbox, TableSortButton, type TableDensity, type TableSortDirection } from './Table';

export interface DataTableFilterOption {
  /** 筛选项展示文案。 */
  label: string;
  /** 筛选项值。 */
  value: string;
}

export interface DataTableColumn<T = Record<string, unknown>> {
  /** 列唯一标识。 */
  key: string;
  /** 列标题。 */
  title: ReactNode;
  /** 数据字段名；未传 render 时按此字段取值渲染。 */
  dataIndex?: keyof T & string;
  /** 自定义单元格渲染函数。 */
  render?: (value: unknown, record: T, index: number) => ReactNode;
  /** 列宽（像素或 CSS 长度）。 */
  width?: number | string;
  /** 对齐方式。 */
  align?: 'left' | 'center' | 'right';
  /** 启用表头排序（默认通用对比，也可配合 sorter 自定义）。 */
  sortable?: boolean;
  /** 自定义排序比较器。 */
  sorter?: (a: T, b: T) => number;
  /** 表头筛选选项列表。 */
  filters?: readonly DataTableFilterOption[];
  /** 自定义筛选断言；未传时按 dataIndex 字符串等价匹配。 */
  onFilter?: (value: string, record: T) => boolean;
  /** 固定列位置（水平滚动时吸顶左或右边缘）。 */
  fixed?: 'left' | 'right';
}

export interface DataTableRowSelection<T = Record<string, unknown>> {
  /** 受控已选行键列表。 */
  selectedRowKeys: readonly string[];
  /** 选中行变化回调。 */
  onChange: (keys: string[], rows: T[]) => void;
  /** 按行禁用复选框判断函数。 */
  getCheckboxDisabled?: (record: T) => boolean;
}

export interface DataTableExpandable<T = Record<string, unknown>> {
  /** 展开区域内容渲染函数。 */
  expandedRowRender: (record: T, index: number) => ReactNode;
  /** 控制某行是否允许展开；默认全部允许。 */
  rowExpandable?: (record: T) => boolean;
  /** 默认展开的行键列表。 */
  defaultExpandedRowKeys?: readonly string[];
}

export interface DataTableProps<T = Record<string, unknown>> {
  /** 表格可访问名称，渲染为视觉隐藏 caption。 */
  label: string;
  /** 声明式列配置。 */
  columns: readonly DataTableColumn<T>[];
  /** 数据行数组；支持通过 children 字段表达树形子行。 */
  data: readonly T[];
  /** 行主键提取字段名或函数。 */
  rowKey: (keyof T & string) | ((record: T) => string);
  /** 行多选配置。 */
  rowSelection?: DataTableRowSelection<T>;
  /** 可展开行配置。 */
  expandable?: DataTableExpandable<T>;
  /** 树形子行字段名。 */
  childrenColumnName?: string;
  /** 表格加载遮罩态（复用 Spin）。 */
  loading?: boolean;
  /** 空数据占位文案或自定义节点（复用 Empty）。 */
  emptyText?: ReactNode;
  /** 表头吸顶。 */
  stickyHeader?: boolean;
  /** 表格密度覆盖。 */
  density?: TableDensity;
  /** 横向最小滚动宽度（像素或 CSS 长度），配合固定列使用。 */
  scrollX?: number | string;
  /** 附加类名。 */
  className?: string;
}

function getRecordKey<T>(record: T, rowKey: DataTableProps<T>['rowKey']): string {
  if (typeof rowKey === 'function') return rowKey(record);
  return String((record as Record<string, unknown>)[rowKey]);
}

function getFieldValue<T>(record: T, dataIndex?: string): unknown {
  if (!dataIndex) return undefined;
  return (record as Record<string, unknown>)[dataIndex];
}

function defaultCompare(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return -1;
  if (b === null || b === undefined) return 1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'zh-CN');
}

function ColumnFilterPopover({
  title,
  options,
  activeValues,
  onApply,
}: {
  title: string;
  options: readonly DataTableFilterOption[];
  activeValues: readonly string[];
  onApply: (next: string[]) => void;
}) {
  const { locale } = useRadishConfig();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string[]>([...activeValues]);
  const hasActive = activeValues.length > 0;

  return <PopoverPrimitive.Root
    open={open}
    onOpenChange={next => {
      if (next) setDraft([...activeValues]);
      setOpen(next);
    }}>
    <PopoverPrimitive.Trigger asChild>
      <button
        type="button"
        className="rd-datatable__filter-btn"
        data-active={hasActive ? '' : undefined}
        aria-label={`${locale.dataTable.filter}：${title}`}
        aria-pressed={hasActive}>
        <FilterIcon size={13} />
      </button>
    </PopoverPrimitive.Trigger>
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content className="rd-popover rd-datatable__filter-popover" align="end" sideOffset={6} collisionPadding={12}>
        <div className="rd-datatable__filter-list">
          {options.map(opt => {
            const checked = draft.includes(opt.value);
            return <Checkbox
              key={opt.value}
              checked={checked}
              onChange={event => {
                setDraft(current => event.target.checked
                  ? [...current, opt.value]
                  : current.filter(v => v !== opt.value));
              }}>
              {opt.label}
            </Checkbox>;
          })}
        </div>
        <div className="rd-datatable__filter-footer">
          <Button size="sm" variant="ghost" onClick={() => { setDraft([]); onApply([]); setOpen(false); }}>
            {locale.dataTable.resetFilter}
          </Button>
          <Button size="sm" onClick={() => { onApply(draft); setOpen(false); }}>
            {locale.dataTable.applyFilter}
          </Button>
        </div>
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  </PopoverPrimitive.Root>;
}

export function DataTable<T = Record<string, unknown>>({
  label,
  columns,
  data,
  rowKey,
  rowSelection,
  expandable,
  childrenColumnName = 'children',
  loading = false,
  emptyText,
  stickyHeader = true,
  density,
  scrollX,
  className = '',
}: DataTableProps<T>) {
  const { locale } = useRadishConfig();
  const [sortState, setSortState] = useState<{ key: string; direction: TableSortDirection }>({ key: '', direction: 'none' });
  const [filterMap, setFilterMap] = useState<Record<string, string[]>>({});
  const [expandedRowKeys, setExpandedRowKeys] = useState<string[]>(() =>
    expandable?.defaultExpandedRowKeys ? [...expandable.defaultExpandedRowKeys] : [],
  );
  const [treeExpandedKeys, setTreeExpandedKeys] = useState<string[]>(() =>
    expandable?.defaultExpandedRowKeys ? [...expandable.defaultExpandedRowKeys] : [],
  );

  const hasTreeData = useMemo(
    () => data.some(record => Array.isArray((record as Record<string, unknown>)[childrenColumnName]) && ((record as Record<string, unknown>)[childrenColumnName] as unknown[]).length > 0),
    [data, childrenColumnName],
  );

  const processedData = useMemo(() => {
    let rows = [...data];
    // Apply active column filters
    for (const col of columns) {
      const activeValues = filterMap[col.key];
      if (!activeValues || activeValues.length === 0) continue;
      rows = rows.filter(record => activeValues.some(val =>
        col.onFilter ? col.onFilter(val, record) : String(getFieldValue(record, col.dataIndex)) === val,
      ));
    }
    // Apply active sort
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
  }, [data, columns, filterMap, sortState]);

  const flattenedRows = useMemo(() => {
    const out: { record: T; key: string; level: number; hasChildren: boolean }[] = [];
    function collect(list: readonly T[], level: number) {
      for (const record of list) {
        const key = getRecordKey(record, rowKey);
        const childList = (record as Record<string, unknown>)[childrenColumnName];
        const hasChildren = Array.isArray(childList) && childList.length > 0;
        out.push({ record, key, level, hasChildren });
        if (hasChildren && treeExpandedKeys.includes(key)) {
          collect(childList as T[], level + 1);
        }
      }
    }
    collect(processedData, 0);
    return out;
  }, [processedData, rowKey, childrenColumnName, treeExpandedKeys]);

  const selectableRows = useMemo(
    () => flattenedRows.filter(item => !rowSelection?.getCheckboxDisabled?.(item.record)),
    [flattenedRows, rowSelection],
  );

  const selectedKeySet = useMemo(() => new Set(rowSelection?.selectedRowKeys ?? []), [rowSelection]);
  const selectedInViewCount = selectableRows.filter(item => selectedKeySet.has(item.key)).length;
  const allSelected = selectableRows.length > 0 && selectedInViewCount === selectableRows.length;
  const headerCheckState: boolean | 'indeterminate' = allSelected ? true : (selectedInViewCount > 0 ? 'indeterminate' : false);

  function toggleSort(colKey: string) {
    setSortState(prev => {
      if (prev.key !== colKey) return { key: colKey, direction: 'asc' };
      if (prev.direction === 'asc') return { key: colKey, direction: 'desc' };
      return { key: '', direction: 'none' };
    });
  }

  function toggleRowExpand(key: string) {
    setExpandedRowKeys(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  }

  function toggleTreeExpand(key: string) {
    setTreeExpandedKeys(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  }

  function handleSelectAll(checked: boolean) {
    if (!rowSelection) return;
    const nextKeys = checked ? selectableRows.map(item => item.key) : [];
    const nextRows = checked ? selectableRows.map(item => item.record) : [];
    rowSelection.onChange(nextKeys, nextRows);
  }

  function handleSelectOne(record: T, key: string, checked: boolean) {
    if (!rowSelection) return;
    const nextKeys = checked
      ? (selectedKeySet.has(key) ? [...rowSelection.selectedRowKeys] : [...rowSelection.selectedRowKeys, key])
      : rowSelection.selectedRowKeys.filter(existing => existing !== key);
    const keySet = new Set(nextKeys);
    const nextRows = flattenedRows.filter(item => keySet.has(item.key)).map(item => item.record);
    rowSelection.onChange(nextKeys, nextRows);
  }

  const totalColSpan = columns.length + (rowSelection ? 1 : 0) + (expandable ? 1 : 0);
  const tableStyle: CSSProperties | undefined = scrollX !== undefined
    ? { minWidth: typeof scrollX === 'number' ? `${scrollX}px` : scrollX }
    : undefined;

  return <Spin spinning={loading} className={`rd-datatable ${className}`.trim()}>
    <div className="rd-datatable__scroll">
      <Table label={label} stickyHeader={stickyHeader} density={density} style={tableStyle}>
        <thead>
          <tr>
            {expandable && <th className="rd-datatable__col-expand" aria-label={locale.dataTable.expandRow} />}
            {rowSelection && (
              <th className="rd-datatable__col-select">
                <TableSelectCheckbox
                  checked={headerCheckState}
                  label={locale.dataTable.selectAll}
                  disabled={selectableRows.length === 0}
                  onCheckedChange={handleSelectAll}
                />
              </th>
            )}
            {columns.map(col => {
              const direction = sortState.key === col.key ? sortState.direction : 'none';
              const style: CSSProperties = {
                width: col.width !== undefined ? (typeof col.width === 'number' ? `${col.width}px` : col.width) : undefined,
                textAlign: col.align,
              };
              const fixedCls = col.fixed ? `rd-datatable__fixed rd-datatable__fixed--${col.fixed}` : '';
              return <th key={col.key} style={style} className={fixedCls || undefined} aria-sort={direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : undefined}>
                <div className="rd-datatable__th-inner" data-align={col.align}>
                  {col.sortable || col.sorter ? (
                    <TableSortButton direction={direction} onSort={() => toggleSort(col.key)}>
                      {col.title}
                    </TableSortButton>
                  ) : (
                    <span>{col.title}</span>
                  )}
                  {col.filters && col.filters.length > 0 && (
                    <ColumnFilterPopover
                      title={typeof col.title === 'string' ? col.title : col.key}
                      options={col.filters}
                      activeValues={filterMap[col.key] ?? []}
                      onApply={next => setFilterMap(prev => ({ ...prev, [col.key]: next }))}
                    />
                  )}
                </div>
              </th>;
            })}
          </tr>
        </thead>
        <tbody>
          {flattenedRows.length === 0 ? (
            <tr>
              <td colSpan={totalColSpan} className="rd-datatable__empty-cell">
                {typeof emptyText === 'string' || emptyText === undefined
                  ? <Empty title={emptyText ?? locale.dataTable.empty} align="center" />
                  : emptyText}
              </td>
            </tr>
          ) : flattenedRows.map(({ record, key, level, hasChildren }, index) => {
            const isSelected = selectedKeySet.has(key);
            const rowDisabled = Boolean(rowSelection?.getCheckboxDisabled?.(record));
            const canExpand = Boolean(expandable && (expandable.rowExpandable ? expandable.rowExpandable(record) : true));
            const isRowExpanded = expandedRowKeys.includes(key);
            const isTreeExpanded = treeExpandedKeys.includes(key);
            return <Fragment key={key}>
              <tr data-selected={isSelected ? '' : undefined}>
                {expandable && (
                  <td className="rd-datatable__col-expand">
                    {canExpand && (
                      <button
                        type="button"
                        className="rd-tree__switcher"
                        data-expanded={isRowExpanded ? '' : undefined}
                        aria-expanded={isRowExpanded}
                        aria-label={isRowExpanded ? locale.dataTable.collapseRow : locale.dataTable.expandRow}
                        onClick={() => toggleRowExpand(key)}>
                        <ChevronRightIcon size={14} />
                      </button>
                    )}
                  </td>
                )}
                {rowSelection && (
                  <td className="rd-datatable__col-select">
                    <TableSelectCheckbox
                      checked={isSelected}
                      disabled={rowDisabled}
                      label={`${locale.dataTable.selectRow} ${key}`}
                      onCheckedChange={checked => handleSelectOne(record, key, checked)}
                    />
                  </td>
                )}
                {columns.map((col, colIndex) => {
                  const rawValue = getFieldValue(record, col.dataIndex);
                  const content = col.render ? col.render(rawValue, record, index) : (rawValue as ReactNode);
                  const style: CSSProperties = { textAlign: col.align };
                  const fixedCls = col.fixed ? `rd-datatable__fixed rd-datatable__fixed--${col.fixed}` : '';
                  const showTreeIndent = colIndex === 0 && hasTreeData;
                  return <td key={col.key} style={style} className={fixedCls || undefined}>
                    {showTreeIndent ? (
                      <div className="rd-datatable__tree-cell" style={{ paddingLeft: `${level * 20}px` }}>
                        {hasChildren ? (
                          <button
                            type="button"
                            className="rd-tree__switcher"
                            data-expanded={isTreeExpanded ? '' : undefined}
                            aria-expanded={isTreeExpanded}
                            aria-label={isTreeExpanded ? locale.tree.collapse : locale.tree.expand}
                            onClick={() => toggleTreeExpand(key)}>
                            <ChevronRightIcon size={14} />
                          </button>
                        ) : (
                          <span className="rd-tree__switcher-spacer" aria-hidden="true" />
                        )}
                        <span>{content}</span>
                      </div>
                    ) : content}
                  </td>;
                })}
              </tr>
              {expandable && canExpand && isRowExpanded && (
                <tr className="rd-datatable__expanded-row">
                  <td colSpan={totalColSpan}>
                    <div className="rd-datatable__expanded-content">{expandable.expandedRowRender(record, index)}</div>
                  </td>
                </tr>
              )}
            </Fragment>;
          })}
        </tbody>
      </Table>
    </div>
  </Spin>;
}
