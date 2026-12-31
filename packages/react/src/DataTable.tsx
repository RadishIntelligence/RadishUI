import { Fragment, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import { Button } from './Button';
import { useRadishConfig } from './ConfigProvider';
import { Checkbox } from './Controls';
import { Empty } from './Empty';
import { ChevronRightIcon, ColumnsIcon, FilterIcon } from './Icons';
import { Spin } from './Spin';
import { Table, TableSelectCheckbox, TableSortButton, type TableDensity } from './Table';
import {
  areColumnKeyListsEqual,
  collectAllDataTableRows,
  computeDataTableSelection,
  flattenDataTableRows,
  getFieldValue,
  hasTreeRows,
  nextSortState,
  processDataTableRows,
  resolveDefaultVisibleColumnKeys,
  resolveVisibleColumns,
  toggleDataTableSelectAll,
  toggleDataTableSelectRow,
  toggleVisibleColumnKey,
  updateFilterMap,
  type DataTableFilterValues,
  type DataTableSortState,
} from './dataTableLogic';

export type { DataTableFilterValues, DataTableSortState };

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
  /** 是否允许在列显隐工具栏中隐藏该列，默认 true；设为 false 时始终显示。 */
  hideable?: boolean;
  /** 非受控列显隐模式下初始是否隐藏该列，默认 false。 */
  defaultHidden?: boolean;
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
  /** 受控排序状态；传入后由外部维护排序，搭配 onSortChange 使用。 */
  sort?: DataTableSortState;
  /** 表头排序变化回调（客户端与服务端模式均会触发）。 */
  onSortChange?: (sort: DataTableSortState) => void;
  /** 受控表头筛选映射（键为列 key）；传入后由外部维护筛选状态。 */
  filters?: Readonly<Record<string, readonly string[]>>;
  /** 表头筛选应用或重置回调（清空某列时会移除对应键）。 */
  onFilterChange?: (filters: DataTableFilterValues) => void;
  /** 服务端模式：跳过本地排序与筛选并原样渲染 data，表头交互仍触发回调。 */
  manual?: boolean;
  /** 窄容器卡片渲染函数；容器宽 ≤ 560px 时通过 @container 自动切换为卡片列表。 */
  renderCard?: (record: T, index: number) => ReactNode;
  /** 启用顶部列显隐工具栏；允许按列勾选显示/隐藏并一键重置，至少保留一列可见。 */
  columnVisibility?: boolean;
  /** 受控可见列 key 列表；与 onVisibleColumnKeysChange 搭配使用。 */
  visibleColumnKeys?: readonly string[];
  /** 非受控初始可见列 key 列表；未传时取所有未标记 defaultHidden 的列。 */
  defaultVisibleColumnKeys?: readonly string[];
  /** 可见列变化回调。 */
  onVisibleColumnKeysChange?: (keys: string[]) => void;
  /** 表格顶部工具栏左侧自定义内容（如批量操作、统计或筛选入口）。 */
  toolbar?: ReactNode;
  /** 附加类名。 */
  className?: string;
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

function ColumnVisibilityPopover<T>({
  columns,
  visibleKeys,
  isDefault,
  onToggle,
  onReset,
}: {
  columns: readonly DataTableColumn<T>[];
  visibleKeys: readonly string[];
  isDefault: boolean;
  onToggle: (key: string, visible: boolean) => void;
  onReset: () => void;
}) {
  const { locale } = useRadishConfig();
  const visibleSet = new Set(visibleKeys);
  const visibleCount = visibleKeys.length;
  const hiddenCount = columns.length - visibleCount;

  return <PopoverPrimitive.Root>
    <PopoverPrimitive.Trigger asChild>
      <Button
        size="sm"
        variant="secondary"
        className="rd-datatable__columns-btn"
        data-active={hiddenCount > 0 ? '' : undefined}
        aria-label={locale.dataTable.columnVisibility}>
        <ColumnsIcon size={14} />
        <span>{locale.dataTable.columns}</span>
        {hiddenCount > 0 && (
          <span className="rd-datatable__columns-count" aria-hidden="true">
            {visibleCount}/{columns.length}
          </span>
        )}
      </Button>
    </PopoverPrimitive.Trigger>
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content className="rd-popover rd-datatable__columns-popover" align="end" sideOffset={6} collisionPadding={12}>
        <div className="rd-datatable__columns-list" role="group" aria-label={locale.dataTable.columnVisibility}>
          {columns.map(col => {
            const checked = visibleSet.has(col.key);
            const locked = col.hideable === false || (checked && visibleCount <= 1);
            return <Checkbox
              key={col.key}
              checked={checked}
              disabled={locked}
              onChange={event => onToggle(col.key, event.target.checked)}>
              {col.title}
            </Checkbox>;
          })}
        </div>
        <div className="rd-datatable__columns-footer">
          <Button size="sm" variant="ghost" disabled={isDefault} onClick={onReset}>
            {locale.dataTable.resetColumns}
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
  sort,
  onSortChange,
  filters,
  onFilterChange,
  manual = false,
  renderCard,
  columnVisibility = false,
  visibleColumnKeys,
  defaultVisibleColumnKeys,
  onVisibleColumnKeysChange,
  toolbar,
  className = '',
}: DataTableProps<T>) {
  const { locale } = useRadishConfig();
  const [internalSort, setInternalSort] = useState<DataTableSortState>({ key: '', direction: 'none' });
  const [internalFilters, setInternalFilters] = useState<DataTableFilterValues>({});
  const [internalVisibleKeys, setInternalVisibleKeys] = useState<string[] | null>(null);
  const [expandedRowKeys, setExpandedRowKeys] = useState<string[]>(() =>
    expandable?.defaultExpandedRowKeys ? [...expandable.defaultExpandedRowKeys] : [],
  );
  const [treeExpandedKeys, setTreeExpandedKeys] = useState<string[]>(() =>
    expandable?.defaultExpandedRowKeys ? [...expandable.defaultExpandedRowKeys] : [],
  );

  const isSortControlled = sort !== undefined;
  const activeSort = isSortControlled ? sort : internalSort;
  const isFilterControlled = filters !== undefined;
  const activeFilters = isFilterControlled ? filters : internalFilters;

  const defaultKeys = useMemo(
    () => defaultVisibleColumnKeys
      ? resolveVisibleColumns(columns, defaultVisibleColumnKeys).map(col => col.key)
      : resolveDefaultVisibleColumnKeys(columns),
    [columns, defaultVisibleColumnKeys],
  );
  const isVisibilityControlled = visibleColumnKeys !== undefined;
  const visibleColumns = useMemo(
    () => resolveVisibleColumns(columns, isVisibilityControlled ? visibleColumnKeys : (internalVisibleKeys ?? defaultKeys)),
    [columns, isVisibilityControlled, visibleColumnKeys, internalVisibleKeys, defaultKeys],
  );
  const normalizedVisibleKeys = useMemo(() => visibleColumns.map(col => col.key), [visibleColumns]);
  const isDefaultVisible = areColumnKeyListsEqual(normalizedVisibleKeys, defaultKeys);

  const hasTreeData = useMemo(
    () => hasTreeRows(data, childrenColumnName),
    [data, childrenColumnName],
  );

  const allRecordsMap = useMemo(
    () => collectAllDataTableRows(data, rowKey, childrenColumnName),
    [data, rowKey, childrenColumnName],
  );

  const processedData = useMemo(
    () => processDataTableRows(data, columns, activeFilters, activeSort, manual),
    [data, columns, activeFilters, activeSort, manual],
  );

  const flattenedRows = useMemo(
    () => flattenDataTableRows(processedData, rowKey, childrenColumnName, treeExpandedKeys),
    [processedData, rowKey, childrenColumnName, treeExpandedKeys],
  );

  const { selectableRows, selectedKeySet, headerCheckState } = useMemo(
    () => computeDataTableSelection(flattenedRows, rowSelection?.selectedRowKeys ?? [], rowSelection?.getCheckboxDisabled),
    [flattenedRows, rowSelection],
  );

  function toggleSort(colKey: string) {
    const next = nextSortState(activeSort, colKey);
    if (!isSortControlled) setInternalSort(next);
    onSortChange?.(next);
  }

  function applyFilter(colKey: string, values: readonly string[]) {
    const next = updateFilterMap(activeFilters, colKey, values);
    if (!isFilterControlled) setInternalFilters(next);
    onFilterChange?.(next);
  }

  function toggleRowExpand(key: string) {
    setExpandedRowKeys(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  }

  function toggleTreeExpand(key: string) {
    setTreeExpandedKeys(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  }

  function handleSelectAll(checked: boolean) {
    if (!rowSelection) return;
    const { keys, rows } = toggleDataTableSelectAll(
      allRecordsMap,
      flattenedRows,
      rowSelection.selectedRowKeys,
      checked,
      rowSelection.getCheckboxDisabled,
    );
    rowSelection.onChange(keys, rows);
  }

  function handleSelectOne(_record: T, key: string, checked: boolean) {
    if (!rowSelection) return;
    const { keys, rows } = toggleDataTableSelectRow(
      allRecordsMap,
      rowSelection.selectedRowKeys,
      key,
      checked,
    );
    rowSelection.onChange(keys, rows);
  }

  function toggleColumnVisible(colKey: string, visible: boolean) {
    const next = toggleVisibleColumnKey(columns, normalizedVisibleKeys, colKey, visible);
    if (!isVisibilityControlled) setInternalVisibleKeys(next);
    onVisibleColumnKeysChange?.(next);
  }

  function resetColumnVisibility() {
    if (!isVisibilityControlled) setInternalVisibleKeys(null);
    onVisibleColumnKeysChange?.([...defaultKeys]);
  }

  const totalColSpan = visibleColumns.length + (rowSelection ? 1 : 0) + (expandable ? 1 : 0);
  const tableStyle: CSSProperties | undefined = scrollX !== undefined
    ? { minWidth: typeof scrollX === 'number' ? `${scrollX}px` : scrollX }
    : undefined;
  const emptyNode = typeof emptyText === 'string' || emptyText === undefined
    ? <Empty title={emptyText ?? locale.dataTable.empty} align="center" />
    : emptyText;
  const rootCls = `rd-datatable ${renderCard ? 'rd-datatable--cards' : ''} ${className}`.trim();
  const showToolbar = Boolean(toolbar) || columnVisibility;

  return <Spin spinning={loading} className={rootCls}>
    {showToolbar && (
      <div className="rd-datatable__toolbar" data-has-start={toolbar ? '' : undefined}>
        <div className="rd-datatable__toolbar-start">{toolbar}</div>
        {columnVisibility && (
          <div className="rd-datatable__toolbar-end">
            <ColumnVisibilityPopover
              columns={columns}
              visibleKeys={normalizedVisibleKeys}
              isDefault={isDefaultVisible}
              onToggle={toggleColumnVisible}
              onReset={resetColumnVisibility}
            />
          </div>
        )}
      </div>
    )}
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
            {visibleColumns.map(col => {
              const direction = activeSort.key === col.key ? activeSort.direction : 'none';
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
                      activeValues={activeFilters[col.key] ?? []}
                      onApply={next => applyFilter(col.key, next)}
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
                {emptyNode}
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
                {visibleColumns.map((col, colIndex) => {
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
    {renderCard && (
      <div className="rd-datatable__cards" role="list" aria-label={label}>
        {flattenedRows.length === 0 ? (
          <div className="rd-datatable__cards-empty">{emptyNode}</div>
        ) : flattenedRows.map(({ record, key }, index) => {
          const isSelected = selectedKeySet.has(key);
          const rowDisabled = Boolean(rowSelection?.getCheckboxDisabled?.(record));
          return <div key={key} role="listitem" className="rd-datatable__card" data-selected={isSelected ? '' : undefined}>
            {rowSelection && (
              <div className="rd-datatable__card-select">
                <TableSelectCheckbox
                  checked={isSelected}
                  disabled={rowDisabled}
                  label={`${locale.dataTable.selectRow} ${key}`}
                  onCheckedChange={checked => handleSelectOne(record, key, checked)}
                />
              </div>
            )}
            <div className="rd-datatable__card-body">{renderCard(record, index)}</div>
          </div>;
        })}
      </div>
    )}
  </Spin>;
}
