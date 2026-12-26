import type { ComponentPropsWithoutRef, ElementType } from 'react';
import { Slot } from 'radix-ui';

export type ThemeMode = 'light' | 'dark';
export type ThemeAccent = 'jade' | 'slate' | 'cobalt' | 'amber';
export type ThemeRadius = 'none' | 'sm' | 'md' | 'lg' | 'full';
export type ThemeDensity = 'compact' | 'standard' | 'spacious';

export interface ThemeProps extends ComponentPropsWithoutRef<'div'> {
  /** 亮暗外观；不传则继承外层主题。 */
  theme?: ThemeMode;
  /** 主题色预设；不传则继承外层设置。 */
  accent?: ThemeAccent;
  /** 全局圆角档位；不传则继承外层设置。 */
  radius?: ThemeRadius;
  /** 控件与表格密度；不传则继承外层设置。 */
  density?: ThemeDensity;
  /** 将主题属性透传到唯一子元素，不额外包裹 div。 */
  asChild?: boolean;
}

export function Theme({ theme, accent, radius, density, asChild = false, className = '', ...props }: ThemeProps) {
  const Component: ElementType = asChild ? Slot.Slot : 'div';
  return <Component
    {...props}
    data-rd-theme={theme}
    data-rd-accent={accent}
    data-rd-radius={radius}
    data-rd-density={density}
    className={`rd-theme ${className}`.trim()}
  />;
}
