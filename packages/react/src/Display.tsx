import { Children, cloneElement, isValidElement, useState, type ComponentProps, type ComponentPropsWithoutRef, type ReactElement, type ReactNode } from 'react';

function fallbackInitials(name: string) {
  const trimmed = name.trim();
  if (!trimmed) return '?';
  if (/[\u3400-\u9fff]/.test(trimmed)) return trimmed.slice(0, 1);
  const initials = trimmed.split(/\s+/).filter(Boolean).slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '').join('');
  return initials || '?';
}

export interface AvatarProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  /** 可访问名称与首字回退来源。 */
  name: string;
  /** 头像图片；加载失败回退到首字。 */
  src?: string;
  /** 自定义回退内容；未传时取名字首字。 */
  fallback?: ReactNode;
  /** 圆形或圆角方形。 */
  shape?: 'circle' | 'square';
  /** 三档尺寸。 */
  size?: 'sm' | 'md' | 'lg';
  /** 纯装饰：移除 role 与 aria-label 并 aria-hidden。 */
  decorative?: boolean;
}

export function Avatar({ name, src, fallback, shape = 'circle', size = 'md', decorative = false, className = '', ...props }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  if (failedSrc !== undefined && failedSrc !== src) setFailedSrc(undefined);
  const showImage = src && src !== failedSrc;
  return <span {...props} role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : name}
    aria-hidden={decorative ? true : undefined}
    className={`rd-avatar rd-avatar--${size} rd-avatar--${shape} ${className}`.trim()}>
    {showImage ? <img key={src} src={src} alt="" onError={() => setFailedSrc(src)} /> : <span className="rd-avatar__fallback" aria-hidden="true">{fallback ?? fallbackInitials(name)}</span>}
  </span>;
}

export interface AvatarGroupProps extends ComponentPropsWithoutRef<'div'> {
  /** 最多直接显示的头像数；超出部分折叠为 +N 头像。 */
  max?: number;
  /** 统一子头像与溢出胶囊的尺寸。 */
  size?: 'sm' | 'md' | 'lg';
  /** 统一子头像与溢出胶囊的形状。 */
  shape?: 'circle' | 'square';
  /** 组内 Avatar 子元素。 */
  children: ReactNode;
}

export function AvatarGroup({ max, size = 'md', shape = 'circle', className = '', children, ...props }: AvatarGroupProps) {
  const list = Children.toArray(children);
  const visible = max !== undefined && max >= 0 ? list.slice(0, max) : list;
  const hiddenCount = Math.max(0, list.length - visible.length);
  return <div {...props} role="group" className={`rd-avatar-group rd-avatar-group--${size} ${className}`.trim()}>
    {visible.map((child, index) => (
      isValidElement<AvatarProps>(child)
        ? cloneElement(child as ReactElement<AvatarProps>, {
          key: child.key ?? index,
          size: child.props.size ?? size,
          shape: child.props.shape ?? shape,
        })
        : child
    ))}
    {hiddenCount > 0 && (
      <span className={`rd-avatar rd-avatar--${size} rd-avatar--${shape} rd-avatar--overflow`} aria-label={`其余 ${hiddenCount} 位成员`}>
        +{hiddenCount}
      </span>
    )}
  </div>;
}

export type BadgeTone = 'danger' | 'accent' | 'info' | 'success' | 'warning' | 'neutral';

export interface BadgeProps extends ComponentPropsWithoutRef<'span'> {
  /** 数字或短文本角标；超出 overflowCount 自动截断为 N+。 */
  count?: number | ReactNode;
  /** 数字封顶值，超过显示为 overflowCount+。 */
  overflowCount?: number;
  /** 仅展示状态圆点，不展示数字。 */
  dot?: boolean;
  /** count 为 0 时是否仍然展示。 */
  showZero?: boolean;
  /** 语义色阶。 */
  tone?: BadgeTone;
  /** 独立状态点旁的文字说明；传入时渲染为行内状态指示。 */
  text?: ReactNode;
  /** 目标包裹元素；传入时角标定位在其右上角。 */
  children?: ReactNode;
}

export function Badge({
  count,
  overflowCount = 99,
  dot = false,
  showZero = false,
  tone = 'danger',
  text,
  className = '',
  children,
  ...props
}: BadgeProps) {
  if (text !== undefined) {
    return <span {...props} className={`rd-badge-status ${className}`.trim()}>
      <span className={`rd-badge-dot rd-badge-dot--${tone}`} aria-hidden="true" />
      <span className="rd-badge-status__text">{text}</span>
    </span>;
  }

  const isNumeric = typeof count === 'number';
  const hidden = !dot && (count === undefined || count === null || count === '' || (isNumeric && count <= 0 && !showZero));
  const display = dot ? null : isNumeric && count > overflowCount ? `${overflowCount}+` : count;

  const sup = hidden ? null : (
    <sup className={`rd-badge-sup rd-badge-sup--${tone}${dot ? ' rd-badge-sup--dot' : ''}`} data-standalone={children ? undefined : ''}>
      {display}
    </sup>
  );

  if (!children) {
    return sup ? <span {...props} className={`rd-badge-wrap rd-badge-wrap--standalone ${className}`.trim()}>{sup}</span> : null;
  }

  return <span {...props} className={`rd-badge-wrap ${className}`.trim()}>
    {children}
    {sup}
  </span>;
}

export interface TagProps extends ComponentPropsWithoutRef<'span'> {
  /** 中性标签文本；状态语义改用 StatusBadge。 */
  children: ReactNode;
}

export function Tag({ className = '', children, ...props }: TagProps) {
  return <span {...props} className={`rd-tag ${className}`.trim()}>{children}</span>;
}

export interface SkeletonProps extends ComponentProps<'div'> {
  /** 占位宽度；数字按 px 处理。 */
  width?: string | number;
  /** 占位高度；数字按 px 处理。 */
  height?: string | number;
}

export function Skeleton({ width, height, className = '', style, ...props }: SkeletonProps) {
  return <div {...props} aria-hidden="true" className={`rd-skeleton ${className}`.trim()} style={{ width, height, ...style }} />;
}
