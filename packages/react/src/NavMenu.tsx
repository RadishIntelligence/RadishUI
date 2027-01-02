import { useRef, useState, type ReactNode } from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import { ChevronRightIcon } from './Icons';
import { useHoverPlate } from './useHoverPlate';
import { useSlidingIndicator } from './useSlidingIndicator';

export interface NavMenuItem {
  /** 导航项唯一键。 */
  key: string;
  /** 展示文案。 */
  label: string;
  /** 可选前置图标。 */
  icon?: ReactNode;
  /** 可选链接地址；提供时渲染为原生 a 标签。 */
  href?: string;
  /** 可选右侧角标或补充文本。 */
  badge?: ReactNode;
  /** 子菜单列表；存在时渲染可展开分组或在收起态弹出悬浮子菜单。 */
  children?: readonly NavMenuItem[];
  /** 禁用该导航项。 */
  disabled?: boolean;
}

export interface NavMenuProps {
  /** 导航菜单树数据。 */
  items: readonly NavMenuItem[];
  /** 受控当前选中项键。 */
  selectedKey?: string;
  /** 非受控初始选中项键。 */
  defaultSelectedKey?: string;
  /** 选中叶节点导航项时回调。 */
  onSelect?: (key: string, item: NavMenuItem) => void;
  /** 受控已展开子菜单键列表。 */
  openKeys?: readonly string[];
  /** 非受控初始展开子菜单键列表。 */
  defaultOpenKeys?: readonly string[];
  /** 子菜单展开变化回调。 */
  onOpenKeysChange?: (keys: string[]) => void;
  /** 收起侧栏为窄图标模式，子菜单点击时在右侧浮层弹出。 */
  collapsed?: boolean;
  /** 导航区域的可访问名称。 */
  label?: string;
  /** 附加类名。 */
  className?: string;
}

function containsKey(items: readonly NavMenuItem[] | undefined, target?: string): boolean {
  if (!items || !target) return false;
  return items.some(item => item.key === target || containsKey(item.children, target));
}

export function NavMenu({
  items,
  selectedKey,
  defaultSelectedKey = '',
  onSelect,
  openKeys,
  defaultOpenKeys = [],
  onOpenKeysChange,
  collapsed = false,
  label = '侧栏导航',
  className = '',
}: NavMenuProps) {
  const [internalSelected, setInternalSelected] = useState(defaultSelectedKey);
  const [internalOpen, setInternalOpen] = useState<string[]>(() => [...defaultOpenKeys]);
  const [openPopoverKey, setOpenPopoverKey] = useState<string | null>(null);
  const groupTriggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const { containerRef: navRef, thumbRef } = useSlidingIndicator<HTMLElement>(
    '.rd-nav-menu__item',
    '.rd-nav-menu__item.is-selected, .rd-nav-menu__item.is-branch-active',
    collapsed && items.length > 1,
    'vertical',
  );
  const { plateRef, onPointerMove, onPointerLeave } = useHoverPlate<HTMLElement>(navRef, {
    itemSelector: '.rd-nav-menu__item',
  });

  const currentSelected = selectedKey !== undefined ? selectedKey : internalSelected;
  const currentOpen = openKeys !== undefined ? openKeys : internalOpen;

  function selectItem(item: NavMenuItem, closePopover = false) {
    if (item.disabled) return;
    if (selectedKey === undefined) setInternalSelected(item.key);
    onSelect?.(item.key, item);
    if (closePopover) setOpenPopoverKey(null);
  }

  function toggleSubmenu(key: string) {
    const exists = currentOpen.includes(key);
    const next = exists ? currentOpen.filter(k => k !== key) : [...currentOpen, key];
    if (openKeys === undefined) setInternalOpen(next);
    onOpenKeysChange?.(next);
  }

  function renderLeaf(item: NavMenuItem, level: number, inPopover = false) {
    const isSelected = currentSelected === item.key;
    const cls = `rd-nav-menu__item ${isSelected ? 'is-selected' : ''}`.trim();
    const style = !collapsed && !inPopover && level > 0 ? { paddingLeft: `${level * 16 + 12}px` } : undefined;
    const inner = <>
      {item.icon && <span className="rd-nav-menu__icon" aria-hidden="true">{item.icon}</span>}
      {(!collapsed || inPopover) && <span className="rd-nav-menu__label">{item.label}</span>}
      {(!collapsed || inPopover) && item.badge && <span className="rd-nav-menu__badge">{item.badge}</span>}
    </>;

    if (item.href && !item.disabled) {
      return <a
        key={item.key}
        href={item.href}
        className={cls}
        style={style}
        aria-current={isSelected ? 'page' : undefined}
        title={collapsed && !inPopover ? item.label : undefined}
        aria-label={collapsed && !inPopover ? item.label : undefined}
        onClick={() => selectItem(item, inPopover)}>
        {inner}
      </a>;
    }

    return <button
      key={item.key}
      type="button"
      disabled={item.disabled}
      className={cls}
      style={style}
      aria-current={isSelected ? 'page' : undefined}
      title={collapsed && !inPopover ? item.label : undefined}
      aria-label={collapsed && !inPopover ? item.label : undefined}
      onClick={() => selectItem(item, inPopover)}>
      {inner}
    </button>;
  }

  function renderNode(item: NavMenuItem, level: number): ReactNode {
    const hasChildren = Boolean(item.children && item.children.length > 0);
    if (!hasChildren) return <li key={item.key}>{renderLeaf(item, level)}</li>;

    const childSelected = containsKey(item.children, currentSelected);

    if (collapsed && level === 0) {
      const popoverOpen = openPopoverKey === item.key;
      return <li key={item.key}>
        <PopoverPrimitive.Root
          open={item.disabled ? false : popoverOpen}
          onOpenChange={next => setOpenPopoverKey(next ? item.key : null)}>
          <PopoverPrimitive.Trigger asChild>
            <button
              ref={el => { groupTriggerRefs.current[item.key] = el; }}
              type="button"
              disabled={item.disabled}
              className={`rd-nav-menu__item ${childSelected ? 'is-branch-active' : ''}`.trim()}
              aria-label={item.label}
              title={item.label}>
              {item.icon ? <span className="rd-nav-menu__icon" aria-hidden="true">{item.icon}</span> : <span className="rd-nav-menu__abbr">{item.label.slice(0, 1)}</span>}
            </button>
          </PopoverPrimitive.Trigger>
          <PopoverPrimitive.Portal>
            <PopoverPrimitive.Content
              className="rd-popover rd-nav-menu__popover"
              side="right"
              align="start"
              sideOffset={8}
              collisionPadding={12}
              onCloseAutoFocus={event => {
                const trigger = groupTriggerRefs.current[item.key];
                if (trigger?.isConnected) {
                  event.preventDefault();
                  trigger.focus({ preventScroll: true });
                }
              }}>
              <div className="rd-nav-menu__popover-title">{item.label}</div>
              <ul className="rd-nav-menu__sublist">
                {item.children!.map(child => <li key={child.key}>{renderLeaf(child, 0, true)}</li>)}
              </ul>
            </PopoverPrimitive.Content>
          </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>
      </li>;
    }

    const isOpen = currentOpen.includes(item.key);
    const style = level > 0 ? { paddingLeft: `${level * 16 + 12}px` } : undefined;
    return <li key={item.key} className="rd-nav-menu__submenu">
      <button
        type="button"
        disabled={item.disabled}
        aria-expanded={isOpen}
        className={`rd-nav-menu__item rd-nav-menu__group-trigger ${childSelected ? 'is-branch-active' : ''}`.trim()}
        style={style}
        onClick={() => toggleSubmenu(item.key)}>
        {item.icon && <span className="rd-nav-menu__icon" aria-hidden="true">{item.icon}</span>}
        <span className="rd-nav-menu__label">{item.label}</span>
        <span className="rd-nav-menu__caret" aria-hidden="true">
          <ChevronRightIcon size={14} />
        </span>
      </button>
      {isOpen && (
        <ul className="rd-nav-menu__sublist">
          {item.children!.map(child => renderNode(child, level + 1))}
        </ul>
      )}
    </li>;
  }

  return <nav
    ref={navRef}
    aria-label={label}
    data-collapsed={collapsed ? '' : undefined}
    className={`rd-nav-menu ${className}`.trim()}
    onPointerMove={onPointerMove}
    onPointerLeave={onPointerLeave}>
    <span ref={plateRef} className="rd-hover-plate rd-nav-menu__plate" aria-hidden="true" />
    <span ref={thumbRef} className="rd-segmented-thumb rd-nav-menu__thumb" aria-hidden="true" />
    <ul className="rd-nav-menu__list">
      {items.map(item => renderNode(item, 0))}
    </ul>
  </nav>;
}
