import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export type KbdSize = 'sm' | 'md';

export interface KbdProps extends ComponentPropsWithoutRef<'kbd'> {
  /** 快捷键或组合键内容（如 ⌘K、Ctrl、Enter）。 */
  children: ReactNode;
  /** 键帽尺寸档位：sm 紧凑（常用于菜单、提示与侧栏），md 标准（默认）。 */
  size?: KbdSize;
}

export function Kbd({ size = 'md', className = '', children, ...props }: KbdProps) {
  return <kbd {...props} data-size={size} className={`rd-kbd rd-kbd--${size} ${className}`.trim()}>{children}</kbd>;
}
