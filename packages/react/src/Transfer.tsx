import { useMemo, useState, type ReactNode } from 'react';
import { Button } from './Button';
import { useRadishConfig } from './ConfigProvider';
import { Checkbox } from './Controls';
import { ChevronLeftIcon, ChevronRightIcon, SearchIcon, XIcon } from './Icons';
import {
  computeTransferPaneSelection,
  filterTransferItems,
  filterValidTransferKeys,
  moveTransferLeft,
  moveTransferRight,
  partitionTransferItems,
  toggleTransferPaneAll,
  toggleTransferPaneItem,
} from './transferLogic';

export interface TransferItem {
  /** 条目唯一键。 */
  key: string;
  /** 条目主文案。 */
  label: string;
  /** 可选辅助说明。 */
  description?: string;
  /** 禁用该条目，不可勾选或穿梭。 */
  disabled?: boolean;
}

export interface TransferProps {
  /** 全部条目数据源。 */
  dataSource: readonly TransferItem[];
  /** 受控右侧已选条目键列表。 */
  targetKeys?: readonly string[];
  /** 非受控初始右侧条目键列表。 */
  defaultTargetKeys?: readonly string[];
  /** 穿梭变更回调；附带移动方向与本次移动的键列表。 */
  onChange?: (nextTargetKeys: string[], direction: 'left' | 'right', moveKeys: string[]) => void;
  /** 左右两栏标题；未传时读取 ConfigProvider 语言包。 */
  titles?: readonly [ReactNode, ReactNode];
  /** 启用左右双栏内置搜索过滤。 */
  searchable?: boolean;
  /** 搜索框占位文案；未传时读取 ConfigProvider 语言包。 */
  searchPlaceholder?: string;
  /** 空列表占位文案；未传时读取 ConfigProvider 语言包。 */
  emptyText?: ReactNode;
  /** 禁用整个穿梭框。 */
  disabled?: boolean;
  /** 整体区域的可访问名称。 */
  label?: string;
  /** 附加类名。 */
  className?: string;
}

function TransferPane({
  title,
  items,
  checkedKeys,
  onCheckedChange,
  searchable,
  searchPlaceholder,
  emptyText,
  disabled,
}: {
  title: ReactNode;
  items: readonly TransferItem[];
  checkedKeys: readonly string[];
  onCheckedChange: (next: string[]) => void;
  searchable: boolean;
  searchPlaceholder: string;
  emptyText: ReactNode;
  disabled: boolean;
}) {
  const { locale } = useRadishConfig();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => filterTransferItems(items, query), [items, query]);
  const { enabledFiltered, checkedInEnabled, allChecked, indeterminate } = useMemo(
    () => computeTransferPaneSelection(filtered, checkedKeys, disabled),
    [filtered, checkedKeys, disabled],
  );
  const checkedSet = useMemo(() => new Set(checkedKeys), [checkedKeys]);

  function toggleAll(checked: boolean) {
    onCheckedChange(toggleTransferPaneAll(filtered, checkedKeys, checked, disabled));
  }

  function toggleOne(key: string, checked: boolean) {
    onCheckedChange(toggleTransferPaneItem(checkedKeys, key, checked));
  }

  return <section className="rd-transfer__pane">
    <header className="rd-transfer__header">
      <Checkbox
        checked={allChecked}
        indeterminate={indeterminate}
        disabled={disabled || enabledFiltered.length === 0}
        onChange={event => toggleAll(event.target.checked)}>
        <span className="rd-transfer__title">{title}</span>
      </Checkbox>
      <span className="rd-transfer__count">{locale.transfer.selectedCount(checkedInEnabled, filtered.length)}</span>
    </header>
    {searchable && (
      <div className="rd-transfer__search">
        <SearchIcon className="rd-tree__search-icon" size={14} />
        <input
          type="text"
          className="rd-tree__search-input"
          disabled={disabled}
          aria-label={searchPlaceholder}
          placeholder={searchPlaceholder}
          value={query}
          onChange={event => setQuery(event.target.value)}
        />
        {query && (
          <button type="button" className="rd-input-group__clear" aria-label={locale.common.clear} onClick={() => setQuery('')}>
            <XIcon size={13} />
          </button>
        )}
      </div>
    )}
    <div className="rd-transfer__list" role="group" aria-label={typeof title === 'string' ? title : undefined}>
      {filtered.length === 0 ? (
        <div className="rd-transfer__empty" role="status">{emptyText}</div>
      ) : filtered.map(item => (
        <div key={item.key} className="rd-transfer__item" data-disabled={item.disabled || disabled ? '' : undefined}>
          <Checkbox
            checked={checkedSet.has(item.key)}
            disabled={disabled || item.disabled}
            onChange={event => toggleOne(item.key, event.target.checked)}>
            <span className="rd-transfer__item-text">
              <span>{item.label}</span>
              {item.description && <span className="rd-transfer__item-desc">{item.description}</span>}
            </span>
          </Checkbox>
        </div>
      ))}
    </div>
  </section>;
}

export function Transfer({
  dataSource,
  targetKeys,
  defaultTargetKeys = [],
  onChange,
  titles,
  searchable = false,
  searchPlaceholder,
  emptyText,
  disabled = false,
  label,
  className = '',
}: TransferProps) {
  const { locale } = useRadishConfig();
  const [uncontrolledTargets, setUncontrolledTargets] = useState<string[]>(() => [...defaultTargetKeys]);
  const [sourceChecked, setSourceChecked] = useState<string[]>([]);
  const [targetChecked, setTargetChecked] = useState<string[]>([]);

  const isControlled = targetKeys !== undefined;
  const currentTargets = isControlled ? targetKeys : uncontrolledTargets;

  const { sourceItems, targetItems } = useMemo(
    () => partitionTransferItems(dataSource, currentTargets),
    [dataSource, currentTargets],
  );

  const validSourceChecked = useMemo(
    () => filterValidTransferKeys(sourceItems, sourceChecked),
    [sourceItems, sourceChecked],
  );

  const validTargetChecked = useMemo(
    () => filterValidTransferKeys(targetItems, targetChecked),
    [targetItems, targetChecked],
  );

  function moveRight() {
    if (disabled || validSourceChecked.length === 0) return;
    const { nextTargetKeys, moveKeys } = moveTransferRight(currentTargets, validSourceChecked);
    if (!isControlled) setUncontrolledTargets(nextTargetKeys);
    setSourceChecked([]);
    onChange?.(nextTargetKeys, 'right', moveKeys);
  }

  function moveLeft() {
    if (disabled || validTargetChecked.length === 0) return;
    const { nextTargetKeys, moveKeys } = moveTransferLeft(currentTargets, validTargetChecked);
    if (!isControlled) setUncontrolledTargets(nextTargetKeys);
    setTargetChecked([]);
    onChange?.(nextTargetKeys, 'left', moveKeys);
  }

  const resolvedSearchPlaceholder = searchPlaceholder ?? locale.transfer.searchPlaceholder;
  const resolvedEmpty = emptyText ?? locale.transfer.empty;

  return <div className={`rd-transfer ${className}`.trim()} role="group" aria-label={label}>
    <div className="rd-transfer__grid">
      <TransferPane
        title={titles?.[0] ?? locale.transfer.sourceTitle}
        items={sourceItems}
        checkedKeys={validSourceChecked}
        onCheckedChange={setSourceChecked}
        searchable={searchable}
        searchPlaceholder={resolvedSearchPlaceholder}
        emptyText={resolvedEmpty}
        disabled={disabled}
      />
      <div className="rd-transfer__ops">
        <Button
          size="sm"
          variant="secondary"
          disabled={disabled || validSourceChecked.length === 0}
          aria-label={locale.transfer.moveRight}
          onClick={moveRight}>
          <ChevronRightIcon size={15} />
        </Button>
        <Button
          size="sm"
          variant="secondary"
          disabled={disabled || validTargetChecked.length === 0}
          aria-label={locale.transfer.moveLeft}
          onClick={moveLeft}>
          <ChevronLeftIcon size={15} />
        </Button>
      </div>
      <TransferPane
        title={titles?.[1] ?? locale.transfer.targetTitle}
        items={targetItems}
        checkedKeys={validTargetChecked}
        onCheckedChange={setTargetChecked}
        searchable={searchable}
        searchPlaceholder={resolvedSearchPlaceholder}
        emptyText={resolvedEmpty}
        disabled={disabled}
      />
    </div>
  </div>;
}
