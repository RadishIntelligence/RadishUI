import { useRef, type ReactElement, type ReactNode, type RefObject } from 'react';
import { ContextMenu as ContextMenuPrimitive, Dialog as DialogPrimitive, DropdownMenu, HoverCard as HoverCardPrimitive, Popover as PopoverPrimitive, Tooltip as TooltipPrimitive } from 'radix-ui';
import { XIcon } from './Icons';
import { IconButton } from './Button';

export interface DialogProps {
  /** 受控打开状态。 */
  open: boolean;
  /** Escape、遮罩与关闭按钮的关闭请求。 */
  onOpenChange(open: boolean): void;
  /** 标题，作为对话框 / 抽屉的可访问名称。 */
  title: ReactNode;
  /** 补充说明，关联到 aria-describedby。 */
  description?: ReactNode;
  /** 正文内容。 */
  children: ReactNode;
  /** 底部操作区；按钮顺序由调用方决定。 */
  footer?: ReactNode;
  /** 头部关闭按钮的可访问名称。 */
  closeLabel?: string;
  /** 禁用头部关闭按钮但保留在 DOM。 */
  closeDisabled?: boolean;
  /** 打开时的初始焦点；关闭后回到打开它的入口。 */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** 语义角色；确认类使用 alertdialog。 */
  role?: 'dialog' | 'alertdialog';
  /** 附加类名。 */
  className?: string;
}

export type DrawerSide = 'right' | 'left' | 'top' | 'bottom';
export type DrawerSize = 'sm' | 'md' | 'lg';

function DialogSurface({ open, onOpenChange, title, description, children, footer, initialFocusRef, closeDisabled = false, role = 'dialog', closeLabel = '关闭', className = '', drawer = false, side = 'right', drawerSize = 'md' }: DialogProps & { drawer?: boolean; side?: DrawerSide; drawerSize?: DrawerSize }) {
  const previousFocus = useRef<HTMLElement | null>(null);
  // A menu item is removed when its menu closes. Remember the menu trigger too, so a
  // dialog opened from that item can return focus somewhere stable on close.
  const menuTriggerFocus = useRef<HTMLElement | null>(null);
  const drawerSideCls = drawer && side !== 'right' ? `rd-drawer--${side}` : '';
  return <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="rd-dialog-overlay" />
      <DialogPrimitive.Content role={role} data-drawer-size={drawer ? drawerSize : undefined} className={`rd-dialog ${drawer ? 'rd-drawer' : ''} ${drawerSideCls} ${className}`.trim()}
        onOpenAutoFocus={event => {
          previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
          menuTriggerFocus.current = document.querySelector<HTMLElement>('[aria-haspopup="menu"][aria-expanded="true"]');
          if (initialFocusRef?.current) { event.preventDefault(); initialFocusRef.current.focus(); }
        }}
        onCloseAutoFocus={event => {
          const target = menuTriggerFocus.current?.isConnected ? menuTriggerFocus.current : previousFocus.current;
          if (target?.isConnected) { event.preventDefault(); target.focus({ preventScroll: true }); }
        }}>
        <header className="rd-dialog-header">
          <div><DialogPrimitive.Title className="rd-dialog-title">{title}</DialogPrimitive.Title>
            {description && <DialogPrimitive.Description className="rd-dialog-description">{description}</DialogPrimitive.Description>}
          </div>
          <DialogPrimitive.Close asChild><IconButton className="rd-dialog-close" label={closeLabel} disabled={closeDisabled}><XIcon /></IconButton></DialogPrimitive.Close>
        </header>
        <div className="rd-dialog-body">{children}</div>
        {footer && <footer className="rd-dialog-footer">{footer}</footer>}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>;
}

export function Dialog(props: DialogProps) { return <DialogSurface {...props} />; }

export interface DrawerProps extends DialogProps {
  /** 出现方位：right 右侧（默认）、left 左侧、top 顶部、bottom 底部。 */
  side?: DrawerSide;
  /** 抽屉尺寸档位：sm 320px、md 400px（默认）、lg 560px。 */
  size?: DrawerSize;
}
export function Drawer({ side = 'right', size = 'md', ...props }: DrawerProps) { return <DialogSurface {...props} drawer side={side} drawerSize={size} />; }

export interface MenuItem {
  /** 稳定标识。 */
  id: string;
  /** 菜单项文案。 */
  label: ReactNode;
  /** 前置图标。 */
  icon?: ReactNode;
  /** 选择回调；链接项由 href 导航。 */
  onSelect?: () => void;
  /** 提供时渲染为链接项。 */
  href?: string;
  /** 禁用；跳过键盘移动。 */
  disabled?: boolean;
  /** 危险操作样式。 */
  danger?: boolean;
  /** 在本项前插入分隔线。 */
  separatorBefore?: boolean;
}
export interface MenuProps {
  /** 菜单触发器；需要可聚焦且可访问名称。 */
  trigger: ReactElement;
  /** 菜单项定义；支持分隔、禁用、危险与链接。 */
  items: readonly MenuItem[];
  /** 菜单分组标题。 */
  label?: string;
  /** 相对触发器的对齐方式。 */
  align?: 'start' | 'center' | 'end';
}
export function Menu({ trigger, items, label, align = 'end' }: MenuProps) {
  return <DropdownMenu.Root><DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
    <DropdownMenu.Portal><DropdownMenu.Content className="rd-menu" align={align} sideOffset={6} collisionPadding={12}>
      {label && <DropdownMenu.Label className="rd-menu-label">{label}</DropdownMenu.Label>}
      {items.map(item => <div key={item.id}>
        {item.separatorBefore && <DropdownMenu.Separator className="rd-menu-separator" />}
        <DropdownMenu.Item className={`rd-menu-item ${item.danger ? 'rd-menu-item--danger' : ''}`} disabled={item.disabled}
          onSelect={item.onSelect} asChild={Boolean(item.href && !item.disabled)}>
          {item.href && !item.disabled ? <a href={item.href}>{item.icon}{item.label}</a> : <>{item.icon}{item.label}</>}
        </DropdownMenu.Item>
      </div>)}
    </DropdownMenu.Content></DropdownMenu.Portal>
  </DropdownMenu.Root>;
}

export interface TooltipProps {
  /** 提示文案；不能承载必要说明或错误。 */
  content: string;
  /** 单个触发器；需可聚焦。 */
  children: ReactElement;
}
export function Tooltip({ content, children }: TooltipProps) {
  return <TooltipPrimitive.Provider delayDuration={400}><TooltipPrimitive.Root>
    <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
    <TooltipPrimitive.Portal><TooltipPrimitive.Content className="rd-tooltip" sideOffset={7} collisionPadding={12}>
      {content}<TooltipPrimitive.Arrow className="rd-tooltip-arrow" />
    </TooltipPrimitive.Content></TooltipPrimitive.Portal>
  </TooltipPrimitive.Root></TooltipPrimitive.Provider>;
}

export interface PopoverProps {
  /** 触发器元素；需可聚焦并具备可访问名称。 */
  trigger: ReactElement;
  /** 浮层内容。 */
  children: ReactNode;
  /** 受控打开状态。 */
  open?: boolean;
  /** 非受控默认打开状态。 */
  defaultOpen?: boolean;
  /** 打开状态变化回调。 */
  onOpenChange?(open: boolean): void;
  /** 相对触发器的弹出方位。 */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** 相对触发器的对齐方式。 */
  align?: 'start' | 'center' | 'end';
  /** 与触发器的间距（像素）。 */
  sideOffset?: number;
  /** 是否显示指向触发器的箭头。 */
  arrow?: boolean;
  /** 是否作为模态浮层限制外部指针交互。 */
  modal?: boolean;
  /** 浮层区域的可访问名称。 */
  ariaLabel?: string;
  /** 附加类名。 */
  className?: string;
}
export function Popover({
  trigger,
  children,
  open,
  defaultOpen,
  onOpenChange,
  side = 'bottom',
  align = 'center',
  sideOffset = 8,
  arrow = false,
  modal = false,
  ariaLabel,
  className = '',
}: PopoverProps) {
  const triggerRef = useRef<HTMLElement | null>(null);
  return <PopoverPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} modal={modal}>
    <PopoverPrimitive.Trigger asChild>{trigger}</PopoverPrimitive.Trigger>
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        className={`rd-popover ${className}`.trim()}
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={12}
        aria-label={ariaLabel}
        onOpenAutoFocus={() => {
          triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        }}
        onCloseAutoFocus={event => {
          const target = triggerRef.current;
          if (target?.isConnected) {
            event.preventDefault();
            target.focus({ preventScroll: true });
          }
        }}>
        {children}
        {arrow && <PopoverPrimitive.Arrow className="rd-popover-arrow" width={12} height={6} />}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  </PopoverPrimitive.Root>;
}

export interface ContextMenuProps {
  /** 右键触发区域内容。 */
  children: ReactNode;
  /** 菜单项定义；复用 MenuItem 契约（禁用、危险、链接与分隔）。 */
  items: readonly MenuItem[];
  /** 可选菜单分组标题。 */
  label?: string;
  /** 禁用右键菜单。 */
  disabled?: boolean;
  /** 附加类名，作用于菜单浮层。 */
  className?: string;
}
export function ContextMenu({ children, items, label, disabled = false, className = '' }: ContextMenuProps) {
  return <ContextMenuPrimitive.Root>
    <ContextMenuPrimitive.Trigger asChild disabled={disabled}>
      <div className="rd-context-trigger">{children}</div>
    </ContextMenuPrimitive.Trigger>
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Content className={`rd-menu rd-context-menu ${className}`.trim()} collisionPadding={12}>
        {label && <ContextMenuPrimitive.Label className="rd-menu-label">{label}</ContextMenuPrimitive.Label>}
        {items.map(item => <div key={item.id}>
          {item.separatorBefore && <ContextMenuPrimitive.Separator className="rd-menu-separator" />}
          <ContextMenuPrimitive.Item
            className={`rd-menu-item ${item.danger ? 'rd-menu-item--danger' : ''}`}
            disabled={item.disabled}
            onSelect={item.onSelect}
            asChild={Boolean(item.href && !item.disabled)}>
            {item.href && !item.disabled ? <a href={item.href}>{item.icon}{item.label}</a> : <>{item.icon}{item.label}</>}
          </ContextMenuPrimitive.Item>
        </div>)}
      </ContextMenuPrimitive.Content>
    </ContextMenuPrimitive.Portal>
  </ContextMenuPrimitive.Root>;
}

export interface HoverCardProps {
  /** 悬停或聚焦触发元素；应为可聚焦的链接或按钮。 */
  trigger: ReactElement;
  /** 预览卡片内容。 */
  children: ReactNode;
  /** 悬停后展开延迟（毫秒）。 */
  openDelay?: number;
  /** 移出后收起延迟（毫秒）。 */
  closeDelay?: number;
  /** 相对触发器的弹出方位。 */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** 相对触发器的对齐方式。 */
  align?: 'start' | 'center' | 'end';
  /** 与触发器的间距（像素）。 */
  sideOffset?: number;
  /** 是否显示指向触发器的箭头。 */
  arrow?: boolean;
  /** 附加类名。 */
  className?: string;
}
export function HoverCard({
  trigger,
  children,
  openDelay = 300,
  closeDelay = 150,
  side = 'bottom',
  align = 'center',
  sideOffset = 8,
  arrow = true,
  className = '',
}: HoverCardProps) {
  return <HoverCardPrimitive.Root openDelay={openDelay} closeDelay={closeDelay}>
    <HoverCardPrimitive.Trigger asChild>{trigger}</HoverCardPrimitive.Trigger>
    <HoverCardPrimitive.Portal>
      <HoverCardPrimitive.Content
        className={`rd-hover-card ${className}`.trim()}
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={12}>
        {children}
        {arrow && <HoverCardPrimitive.Arrow className="rd-popover-arrow" width={12} height={6} />}
      </HoverCardPrimitive.Content>
    </HoverCardPrimitive.Portal>
  </HoverCardPrimitive.Root>;
}
