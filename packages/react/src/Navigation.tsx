import { useEffect, useId, useState, type ComponentPropsWithoutRef, type FormEvent, type MouseEvent, type ReactNode } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons';
import { Button, IconButton } from './Button';
import { Input, Select } from './Fields';
import { paginationRange, validatePage } from './pagination';
import { useRadishConfig } from './ConfigProvider';

export interface PaginationLabels {
  nav: string;
  summary: (total: number) => string;
  pageSize: string;
  pageSizeOption: (size: number) => string;
  previous: string;
  next: string;
  page: (page: number) => string;
  position: (page: number, total: number) => string;
  jump: string;
  jumpUnit: string;
  jumpAction: string;
  jumpError: (total: number) => string;
}

export const defaultPaginationLabels: PaginationLabels = {
  nav: '分页',
  summary: total => `共 ${total} 项`,
  pageSize: '每页条数',
  pageSizeOption: size => `${size} 条/页`,
  previous: '上一页',
  next: '下一页',
  page: page => `第 ${page} 页`,
  position: (page, total) => `第 ${page} 页，共 ${total} 页`,
  jump: '前往',
  jumpUnit: '页',
  jumpAction: '跳转',
  jumpError: total => `请输入 1–${total} 之间的整数。`,
};

export interface PaginationProps {
  /** 当前页，从 1 开始。 */
  page: number;
  /** 总页数；为 1 时渐进披露为单页。 */
  pageCount: number;
  /** 每页条数。 */
  pageSize: number;
  /** 总条数，用于摘要。 */
  totalItems: number;
  /** 页码变化回调。 */
  onPageChange(page: number): void;
  /** 每页条数变化回调。 */
  onPageSizeChange(size: number): void;
  /** 页大小选项。 */
  pageSizeOptions?: readonly number[];
  /** 覆盖导航、摘要、跳页等文案。 */
  labels?: Partial<PaginationLabels>;
  /** 附加类名。 */
  className?: string;
}

export function Pagination({ page, pageCount, pageSize, totalItems, onPageChange, onPageSizeChange, pageSizeOptions = [5, 10, 20, 50], labels: labelOverrides, className = '' }: PaginationProps) {
  const { locale } = useRadishConfig();
  const labels = { ...locale.pagination, ...labelOverrides };
  const jumpId = useId();
  const errorId = useId();
  const [jump, setJump] = useState(String(page));
  const [invalid, setInvalid] = useState(false);
  // The page prop can change from outside (page size, filters); keep the input in sync.
  useEffect(() => { setJump(String(page)); setInvalid(false); }, [page]);
  function submit(event: FormEvent) {
    event.preventDefault();
    const value = validatePage(jump, pageCount);
    if (value === undefined) { setInvalid(true); return; }
    setInvalid(false);
    if (value !== page) onPageChange(value);
  }
  const position = <span className="rd-pagination__position" aria-label={labels.position(page, pageCount)}>{page} / {pageCount}</span>;
  const single = <span className="rd-pagination__single" aria-label={labels.position(page, pageCount)}>{page} / {pageCount}</span>;
  return <>
    <nav className={`rd-pagination ${className}`.trim()} aria-label={labels.nav}>
      <div className="rd-pagination__bar">
        <span className="rd-pagination__summary" role="status">{labels.summary(totalItems)}</span>
        <Select label={labels.pageSize} className="rd-pagination__size" size="sm" value={String(pageSize)}
          onValueChange={value => onPageSizeChange(Number(value))}
          options={pageSizeOptions.map(size => ({ value: String(size), label: labels.pageSizeOption(size) }))} />
        {pageCount > 1 ? <>
          <div className="rd-pagination__buttons">
            <IconButton label={labels.previous} disabled={page <= 1} onClick={() => onPageChange(page - 1)}><ChevronLeftIcon /></IconButton>
            {paginationRange(page, pageCount).map((item, index) => item === 'gap'
              ? <span className="rd-pagination__gap" key={`gap-${index}`}>…</span>
              : <Button key={item} className="rd-pagination__number" variant={item === page ? 'primary' : 'ghost'}
                aria-current={item === page ? 'page' : undefined} aria-label={labels.page(item)} onClick={() => onPageChange(item)}>{item}</Button>)}
            {position}
            <IconButton label={labels.next} disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}><ChevronRightIcon /></IconButton>
          </div>
          <form className="rd-pagination__jump" onSubmit={submit} noValidate>
            <label htmlFor={jumpId}>{labels.jump}</label>
            <Input id={jumpId} inputMode="numeric" value={jump}
              onChange={event => { setJump(event.target.value); setInvalid(false); }}
              aria-invalid={invalid || undefined} aria-describedby={invalid ? errorId : undefined} />
            <span>{labels.jumpUnit}</span>
            <Button variant="secondary" type="submit">{labels.jumpAction}</Button>
          </form>
        </> : single}
      </div>
    </nav>
    {invalid && pageCount > 1 && <p id={errorId} className="rd-pagination__error" role="alert">{labels.jumpError(pageCount)}</p>}
  </>;
}

export interface TableOfContentsItem {
  id: string;
  level?: number;
  text: ReactNode;
}

export interface TableOfContentsProps {
  /** 目录导航的可访问名称。 */
  label: string;
  /** 章节列表；level 控制缩进。 */
  items: readonly TableOfContentsItem[];
  /** 当前章节；对应链接带 aria-current="location"。 */
  currentId?: string;
  /** 自定义链接目标。 */
  hrefFor?(id: string): string;
  /** 点击回调；可拦截默认跳转。 */
  onNavigate?(id: string, event: MouseEvent<HTMLAnchorElement>): void;
  /** 附加类名。 */
  className?: string;
}

export function TableOfContents({ label, items, currentId, hrefFor = id => `#${id}`, onNavigate, className = '' }: TableOfContentsProps) {
  return <nav className={`rd-toc ${className}`.trim()} aria-label={label}>
    <ol>{items.map(item => <li key={item.id} data-level={item.level ?? 2}>
      <a href={hrefFor(item.id)} aria-current={currentId === item.id ? 'location' : undefined}
        onClick={event => onNavigate?.(item.id, event)}>{item.text}</a>
    </li>)}</ol>
  </nav>;
}

export interface BreadcrumbItem {
  /** 路径节点显示文案。 */
  label: ReactNode;
  /** 链接目标；当前页或纯文本节点可省略。 */
  href?: string;
  /** 点击回调；用于按钮式导航或拦截默认跳转。 */
  onClick?: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
  /** 显式标记为当前页；全部省略时默认末项为当前页。 */
  current?: boolean;
}

export interface BreadcrumbProps extends Omit<ComponentPropsWithoutRef<'nav'>, 'children'> {
  /** 路径节点列表，按层级从根到当前排列。 */
  items: readonly BreadcrumbItem[];
  /** 导航区域的可访问名称。 */
  label?: string;
  /** 自定义节点间分隔符，默认使用右尖括号图标。 */
  separator?: ReactNode;
}

export function Breadcrumb({ items, label = '面包屑导航', separator, className = '', ...props }: BreadcrumbProps) {
  const hasExplicitCurrent = items.some(item => item.current);
  return <nav {...props} className={`rd-breadcrumb ${className}`.trim()} aria-label={label}>
    <ol>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const isCurrent = hasExplicitCurrent ? Boolean(item.current) : isLast;
        return <li key={index}>
          {isCurrent
            ? <span className="rd-breadcrumb__current" aria-current="page">{item.label}</span>
            : item.href
              ? <a className="rd-breadcrumb__link" href={item.href} onClick={item.onClick}>{item.label}</a>
              : item.onClick
                ? <button type="button" className="rd-breadcrumb__link" onClick={item.onClick}>{item.label}</button>
                : <span className="rd-breadcrumb__text">{item.label}</span>}
          {!isLast && <span className="rd-breadcrumb__separator" aria-hidden="true">{separator ?? <ChevronRightIcon size={14} />}</span>}
        </li>;
      })}
    </ol>
  </nav>;
}
