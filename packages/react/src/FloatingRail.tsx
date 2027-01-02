import { Fragment, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { enUS, useRadishConfig, zhCN } from './ConfigProvider';
import { resolvePodTransitionPhase, type PodTransitionPhase } from './canvasLogic';
import { useHoverPlate } from './useHoverPlate';
import { useSlidingIndicator } from './useSlidingIndicator';

export type FloatingRailDotTone = 'accent' | 'warning' | 'danger' | 'success';
export type FloatingRailPodTone = 'default' | 'accent' | 'warning' | 'danger';

export interface FloatingRailItem {
  /** 工具项唯一键。 */
  key: string;
  /** 展示标签（折叠态作为 title 与可访问名称，展开态直接展示）。 */
  label: string;
  /** 图标元素（推荐 16px 线性单色 SVG）。 */
  icon: ReactNode;
  /** 可选右侧角标或计数（展开态展示）。 */
  badge?: ReactNode;
  /** 可选右上角微型状态指示点。 */
  dotTone?: FloatingRailDotTone;
  /** 在该项上方绘制 1px 细分隔线。 */
  dividerBefore?: boolean;
  /** 禁用该工具项。 */
  disabled?: boolean;
}

export interface FloatingRailPod {
  /** 上下文胶囊稳定键（切换不同键触发 rebind 弹性回弹，无→有触发 split 分离）。 */
  key: string;
  /** 顶部微型分类眉标（如 EQUIP / STR / FAIL）。 */
  eyebrow?: string;
  /** 主值标签（如 R101 / 16，采用等宽数字）。 */
  label: string;
  /** 语义色调：default / accent / warning / danger。 */
  tone?: FloatingRailPodTone;
  /** 点击上下文胶囊回调。 */
  onClick?: () => void;
  /** 可访问名称；未传时由眉标与主值拼接。 */
  ariaLabel?: string;
}

export interface FloatingRailProps {
  /** 工具轨条目列表。 */
  items: readonly FloatingRailItem[];
  /** 受控当前选中项键。 */
  activeKey?: string;
  /** 非受控初始选中项键。 */
  defaultActiveKey?: string;
  /** 点击工具项回调。 */
  onSelect?: (key: string, item: FloatingRailItem) => void;
  /** 受控抽屉展开状态（展开时原位 morph 为 272px 磨砂抽屉）。 */
  expanded?: boolean;
  /** 非受控初始展开状态。 */
  defaultExpanded?: boolean;
  /** 展开 / 收起变化回调。 */
  onExpandedChange?: (expanded: boolean) => void;
  /** 展开态抽屉顶部标题、返回或搜索栏槽。 */
  drawerHeader?: ReactNode;
  /** 展开态抽屉自定义内容区；未传时展示完整图文条目列表。 */
  drawerContent?: ReactNode;
  /** 挂接在主轨下方的可分离上下文胶囊（支持 split / rebind 物理微编舞）。 */
  pod?: FloatingRailPod | null;
  /** 工具轨可访问名称。 */
  label?: string;
  /** 附加类名。 */
  className?: string;
}

export function FloatingRail({
  items,
  activeKey,
  defaultActiveKey = '',
  onSelect,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  drawerHeader,
  drawerContent,
  pod = null,
  label,
  className = '',
}: FloatingRailProps) {
  const { locale } = useRadishConfig();
  const canvasLocale = locale.canvas ?? (locale.code === 'en' ? enUS.canvas : zhCN.canvas);
  const [uncontrolledActive, setUncontrolledActive] = useState(defaultActiveKey);
  const [uncontrolledExpanded, setUncontrolledExpanded] = useState(defaultExpanded);
  const [podPhase, setPodPhase] = useState<PodTransitionPhase>('idle');
  const prevPodKeyRef = useRef<string | null>(pod?.key ?? null);
  const phaseTimerRef = useRef<number | null>(null);

  const currentActive = activeKey !== undefined ? activeKey : uncontrolledActive;
  const isExpanded = expanded !== undefined ? expanded : uncontrolledExpanded;

  const { containerRef: surfaceRef, thumbRef } = useSlidingIndicator<HTMLDivElement>(
    '.rd-floating-rail__item',
    '.rd-floating-rail__item[data-active]',
    !isExpanded && items.length > 1,
    'auto',
  );
  const { plateRef, onPointerMove, onPointerLeave } = useHoverPlate<HTMLDivElement>(surfaceRef, {
    itemSelector: '.rd-floating-rail__item',
    enabled: items.length > 0 && !(isExpanded && Boolean(drawerContent)),
  });

  const podKey = pod?.key ?? null;
  useEffect(() => {
    const phase = resolvePodTransitionPhase(prevPodKeyRef.current, podKey);
    prevPodKeyRef.current = podKey;
    if (phase === 'idle') return;
    setPodPhase(phase);
    if (phaseTimerRef.current !== null) window.clearTimeout(phaseTimerRef.current);
    phaseTimerRef.current = window.setTimeout(() => {
      phaseTimerRef.current = null;
      setPodPhase('idle');
    }, 460);
  }, [podKey]);

  useEffect(() => () => {
    if (phaseTimerRef.current !== null) window.clearTimeout(phaseTimerRef.current);
  }, []);

  function setExpandedState(next: boolean) {
    if (expanded === undefined) setUncontrolledExpanded(next);
    onExpandedChange?.(next);
  }

  function handleItemClick(item: FloatingRailItem) {
    if (item.disabled) return;
    if (activeKey === undefined) setUncontrolledActive(item.key);
    onSelect?.(item.key, item);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape' && isExpanded) {
      event.preventDefault();
      setExpandedState(false);
    }
  }

  const resolvedPodLabel = pod ? (pod.ariaLabel ?? (pod.eyebrow ? `${pod.eyebrow} ${pod.label}` : pod.label)) : undefined;

  return <nav
    aria-label={label ?? canvasLocale.railLabel}
    data-expanded={isExpanded ? '' : undefined}
    data-pod-phase={podPhase !== 'idle' ? podPhase : undefined}
    className={`rd-floating-rail ${className}`.trim()}
    onKeyDown={handleKeyDown}>
    <div
      ref={surfaceRef}
      className="rd-floating-rail__surface"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}>
      <span ref={plateRef} className="rd-hover-plate rd-floating-rail__plate" aria-hidden="true" />
      <span ref={thumbRef} className="rd-segmented-thumb rd-floating-rail__thumb" aria-hidden="true" />
      {isExpanded && drawerHeader && <div className="rd-floating-rail__header">{drawerHeader}</div>}
      {isExpanded && drawerContent ? (
        <div className="rd-floating-rail__custom">{drawerContent}</div>
      ) : (
        <ul className="rd-floating-rail__list">
          {items.map(item => {
            const isActive = currentActive === item.key;
            return <Fragment key={item.key}>
              {item.dividerBefore && <li className="rd-floating-rail__divider" role="separator" />}
              <li className="rd-floating-rail__li">
                <button
                  type="button"
                  disabled={item.disabled}
                  data-active={isActive ? '' : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={!isExpanded ? item.label : undefined}
                  title={!isExpanded ? item.label : undefined}
                  className="rd-floating-rail__item"
                  onClick={() => handleItemClick(item)}>
                  <span className="rd-floating-rail__icon" aria-hidden="true">
                    {item.icon}
                    {item.dotTone && <span className={`rd-floating-rail__dot rd-floating-rail__dot--${item.dotTone}`} />}
                  </span>
                  {isExpanded && <span className="rd-floating-rail__label">{item.label}</span>}
                  {isExpanded && item.badge && <span className="rd-floating-rail__badge">{item.badge}</span>}
                </button>
              </li>
            </Fragment>;
          })}
        </ul>
      )}
    </div>
    {pod && <div className="rd-floating-rail__pod-slot" data-phase={podPhase !== 'idle' ? podPhase : undefined}>
      <span className="rd-floating-rail__neck" aria-hidden="true" />
      <button
        type="button"
        className="rd-floating-rail__pod"
        data-tone={pod.tone ?? 'default'}
        aria-label={resolvedPodLabel}
        onClick={pod.onClick}>
        {pod.eyebrow && <span className="rd-floating-rail__pod-eyebrow">{pod.eyebrow}</span>}
        <span className="rd-floating-rail__pod-label">{pod.label}</span>
      </button>
    </div>}
  </nav>;
}
