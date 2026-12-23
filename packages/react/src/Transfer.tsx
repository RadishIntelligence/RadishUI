import { useMemo, useState, type ReactNode } from 'react';
import { Button } from './Button';
import { useRadishConfig } from './ConfigProvider';
import { Checkbox } from './Controls';
import { ChevronLeftIcon, ChevronRightIcon, SearchIcon, XIcon } from './Icons';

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

  const filtered = useMemo(() => {
    const trimmed = query.trim().toLocaleLowerCase();
    if (!trimmed) return items;
    return items.filter(item =>
      item.label.toLocaleLowerCase().includes(trimmed) ||
      (item.description?.toLocaleLowerCase().includes(trimmed) ?? false),
    );
  }, [items, query]);

  const enabledFiltered = useMemo(() => filtered.filter(item => !item.disabled && !disabled), [filtered, disabled]);
  const checkedSet = useMemo(() => new Set(checkedKeys), [checkedKeys]);
  const checkedInEnabled = enabledFiltered.filter(item => checkedSet.has(item.key)).length;
  const allChecked = enabledFiltered.length > 0 && checkedInEnabled === enabledFiltered.length;
  const indeterminate = checkedInEnabled > 0 && !allChecked;

  function toggleAll(checked: boolean) {
    const filteredKeys = new Set(enabledFiltered.map(item => item.key));
    if (checked) {
      const next = new Set(checkedKeys);
      for (const key of filteredKeys) next.add(key);
      onCheckedChange([...next]);
    } else {
      onCheckedChange(checkedKeys.filter(key => !filteredKeys.has(key)));
    }
  }

  function toggleOne(key: string, checked: boolean) {
    onCheckedChange(checked ? [...checkedKeys, key] : checkedKeys.filter(existing => existing !== key));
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
  const targetSet = useMemo(() => new Set(currentTargets), [currentTargets]);

  const sourceItems = useMemo(() => dataSource.filter(item => !targetSet.has(item.key)), [dataSource, targetSet]);
  const targetItems = useMemo(() => dataSource.filter(item => targetSet.has(item.key)), [dataSource, targetSet]);

  const validSourceChecked = useMemo(() => {
    const allowed = new Set(sourceItems.filter(i => !i.disabled).map(i => i.key));
    return sourceChecked.filter(k => allowed.has(k));
  }, [sourceItems, sourceChecked]);

  const validTargetChecked = useMemo(() => {
    const allowed = new Set(targetItems.filter(i => !i.disabled).map(i => i.key));
    return targetChecked.filter(k => allowed.has(k));
  }, [targetItems, targetChecked]);

  function moveRight() {
    if (disabled || validSourceChecked.length === 0) return;
    const next = [...currentTargets, ...validSourceChecked];
    if (!isControlled) setUncontrolledTargets(next);
    setSourceChecked([]);
    onChange?.(next, 'right', validSourceChecked);
  }

  function moveLeft() {
    if (disabled || validTargetChecked.length === 0) return;
    const movingSet = new Set(validTargetChecked);
    const next = currentTargets.filter(key => !movingSet.has(key));
    if (!isControlled) setUncontrolledTargets(next);
    setTargetChecked([]);
    onChange?.(next, 'left', validTargetChecked);
  }

  const resolvedSearchPlaceholder = searchPlaceholder ?? locale.transfer.searchPlaceholder;
  const resolvedEmpty = emptyText ?? locale.transfer.empty;

  return <div className={`rd-transfer ${className}`.trim()} role="group" aria-label={label}>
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
  </div>;
}
