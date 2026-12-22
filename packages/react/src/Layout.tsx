import { useId, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from 'react';
import { Separator as SeparatorPrimitive, Slot } from 'radix-ui';

export type CardTone = 'surface' | 'muted' | 'app';
export type CardPadding = 'none' | 'sm' | 'md';

export interface CardProps extends ComponentPropsWithoutRef<'div'> {
  /** 表面角色：内容卡、弱化内嵌或预览画布。 */
  tone?: CardTone;
  /** 内边距：sm 12px、md 16px；none 由内部分区自管。 */
  padding?: CardPadding;
  /** 把表面挂到唯一子元素，例如链接卡片，保留原有语义。 */
  asChild?: boolean;
  /** 启用交互态：统一悬停描边、轻抬升与焦点环，常配合 asChild 用于链接卡片。 */
  interactive?: boolean;
}

export function Card({ tone = 'surface', padding = 'md', asChild = false, interactive = false, className = '', ...props }: CardProps) {
  const Component: ElementType = asChild ? Slot.Slot : 'div';
  return <Component {...props} className={`rd-card rd-card--${tone} rd-card--pad-${padding}${interactive ? ' rd-card--interactive' : ''} ${className}`.trim()} />;
}

export interface CardHeaderProps extends Omit<ComponentPropsWithoutRef<'div'>, 'title'> {
  /** 可选卡片标题。 */
  title?: ReactNode;
  /** 可选简短副说明；产品页面按 DR-18 保持克制。 */
  description?: ReactNode;
  /** 可选右侧操作或状态徽标。 */
  action?: ReactNode;
}

export function CardHeader({ title, description, action, className = '', children, ...props }: CardHeaderProps) {
  return <div {...props} className={`rd-card__header ${className}`.trim()}>
    {children ?? <>
      <div className="rd-card__header-main">
        {title && <div className="rd-card__title">{title}</div>}
        {description && <div className="rd-card__description">{description}</div>}
      </div>
      {action && <div className="rd-card__action">{action}</div>}
    </>}
  </div>;
}

export interface CardBodyProps extends ComponentPropsWithoutRef<'div'> {}

export function CardBody({ className = '', ...props }: CardBodyProps) {
  return <div {...props} className={`rd-card__body ${className}`.trim()} />;
}

export interface CardFooterProps extends ComponentPropsWithoutRef<'div'> {}

export function CardFooter({ className = '', ...props }: CardFooterProps) {
  return <div {...props} className={`rd-card__footer ${className}`.trim()} />;
}

export interface DescriptionListItem {
  /** 条目标签：短名词，用来说明值的含义。 */
  label: ReactNode;
  /** 条目值：文本或组件（StatusBadge、Tag 等）。 */
  value: ReactNode;
}

export interface DescriptionListProps extends Omit<ComponentPropsWithoutRef<'dl'>, 'children'> {
  /** 标签 / 值条目；按数组顺序渲染为原生 dl 的分组。 */
  items: readonly DescriptionListItem[];
}

export function DescriptionList({ items, className = '', ...props }: DescriptionListProps) {
  return <dl {...props} className={`rd-description-list ${className}`.trim()}>
    {items.map((item, index) => <div className="rd-description-list__row" key={index}>
      <dt>{item.label}</dt>
      <dd>{item.value}</dd>
    </div>)}
  </dl>;
}

export interface SectionProps extends Omit<ComponentPropsWithoutRef<'section'>, 'title'> {
  /** 区块标题；默认生成 id 并关联 aria-labelledby。 */
  title: ReactNode;
  /** 标题上方的短标签，用于流程或分组。 */
  eyebrow?: ReactNode;
  /** 文档区块的说明；产品页面按 DR-18 保持克制。 */
  description?: ReactNode;
  /** md 阅读区块；sm 密集参考区。 */
  size?: 'sm' | 'md';
}

export function Section({ title, eyebrow, description, size = 'md', className = '', children, 'aria-labelledby': labelledBy, ...props }: SectionProps) {
  const titleId = useId();
  return <section {...props} aria-labelledby={labelledBy ?? titleId} className={`rd-section rd-section--${size} ${className}`.trim()}>
    <header className="rd-section__header">
      {eyebrow && <span className="rd-section__eyebrow">{eyebrow}</span>}
      <h2 id={titleId}>{title}</h2>
      {description && <p className="rd-section__description">{description}</p>}
    </header>
    {children}
  </section>;
}

export interface SeparatorProps extends ComponentPropsWithoutRef<'div'> {
  /** 分隔线方向：水平或垂直。 */
  orientation?: 'horizontal' | 'vertical';
  /** 仅作视觉分隔时设为 true，不向辅助技术暴露 separator 角色。 */
  decorative?: boolean;
}

export function Separator({ orientation = 'horizontal', decorative = true, className = '', ...props }: SeparatorProps) {
  return <SeparatorPrimitive.Root
    {...props}
    orientation={orientation}
    decorative={decorative}
    className={`rd-separator ${className}`.trim()}
  />;
}
