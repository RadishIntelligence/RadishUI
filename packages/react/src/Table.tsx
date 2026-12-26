import { useEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from './Icons';

export type TableDensity = 'compact' | 'standard' | 'spacious';
export type TableSortDirection = 'asc' | 'desc' | 'none';

export interface TableProps extends ComponentPropsWithoutRef<'table'> {
  /** 表格的可访问名称，渲染为视觉隐藏的 caption。 */
  label: string;
  /** 表头吸顶；页面级滚动退化时关闭。 */
  stickyHeader?: boolean;
  /** 组件级密度覆盖；未传时继承外层 Theme 或站点密度。 */
  density?: TableDensity;
}

export function Table({ label, stickyHeader = true, density, className = '', children, ...props }: TableProps) {
  return <table {...props} data-density={density} className={`rd-table ${stickyHeader ? 'rd-table--sticky' : ''} ${className}`.trim()}>
    <caption className="rd-table__caption">{label}</caption>
    {children}
  </table>;
}

export interface TableSortButtonProps {
  /** 当前列排序方向。 */
  direction?: TableSortDirection;
  /** 点击切换排序回调。 */
  onSort(): void;
  /** 表头列标题。 */
  children: ReactNode;
  /** 附加类名。 */
  className?: string;
}

export function TableSortButton({ direction = 'none', onSort, children, className = '' }: TableSortButtonProps) {
  return <button
    type="button"
    className={`rd-table__sort ${className}`.trim()}
    data-direction={direction}
    onClick={onSort}>
    <span>{children}</span>
    <span className="rd-table__sort-icon" aria-hidden="true">
      <ChevronUpIcon size={12} className={direction === 'asc' ? 'is-active' : undefined} />
      <ChevronDownIcon size={12} className={direction === 'desc' ? 'is-active' : undefined} />
    </span>
  </button>;
}

export interface TableSelectCheckboxProps {
  /** 选中状态；全选表头可传 indeterminate 表达部分选中。 */
  checked: boolean | 'indeterminate';
  /** 勾选变化回调。 */
  onCheckedChange(checked: boolean): void;
  /** 复选框的可访问名称（如「全选」或「选择某行」）。 */
  label: string;
  /** 禁用选择。 */
  disabled?: boolean;
  /** 附加类名。 */
  className?: string;
}

export function TableSelectCheckbox({ checked, onCheckedChange, label, disabled = false, className = '' }: TableSelectCheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const indeterminate = checked === 'indeterminate';
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return <label className={`rd-checkbox rd-table__checkbox ${className}`.trim()} data-indeterminate={indeterminate ? '' : undefined}>
    <input
      ref={inputRef}
      type="checkbox"
      checked={checked === true}
      aria-checked={indeterminate ? 'mixed' : checked === true}
      aria-label={label}
      disabled={disabled}
      onChange={event => onCheckedChange(event.target.checked)}
    />
    <span className="rd-checkbox-box" aria-hidden="true">
      {indeterminate ? <span className="rd-checkbox-dash" /> : <CheckIcon size={12} />}
    </span>
  </label>;
}
