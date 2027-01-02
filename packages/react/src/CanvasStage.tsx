import type { CSSProperties, ReactNode } from 'react';
import { enUS, useRadishConfig, zhCN } from './ConfigProvider';
import { clampStageInset, resolveStageIdentityHidden } from './canvasLogic';

export type CanvasStageVariant = 'framed' | 'flush';
export type CanvasInspectorSide = 'left' | 'right';

export interface CanvasStageProps {
  /** 画布主体内容（可挂载任意 2D SVG / Canvas / React Flow / WebGL 视口）。 */
  children: ReactNode;
  /** 左上角浮动身份胶囊槽；左轨展开或左侧检视面板打开时自动上飘淡出避让。 */
  identity?: ReactNode;
  /** 左侧垂直居中浮动工具轨槽（推荐搭配 FloatingRail）。 */
  rail?: ReactNode;
  /** 浮动检视面板槽（推荐搭配 FloatingPanel）。 */
  inspector?: ReactNode;
  /** 检视面板停靠侧：left 或 right（默认 right）。 */
  inspectorSide?: CanvasInspectorSide;
  /** 底部居中浮动视图或空间控制条槽。 */
  bottomBar?: ReactNode;
  /** 角落画中画预览或小地图浮窗槽。 */
  pip?: ReactNode;
  /** 舞台外观模式：framed 带圆角嵌框（默认）、flush 铺满容器。 */
  variant?: CanvasStageVariant;
  /** framed 模式下舞台四边外留白像素（0–24，默认 6）。 */
  inset?: number;
  /** 显式隐藏左上角身份胶囊；不传时仍由 CSS 自动避让展开中的左轨与左面板。 */
  hideIdentity?: boolean;
  /** 画布工作台可访问名称。 */
  label?: string;
  /** 附加类名。 */
  className?: string;
  /** 附加内联样式（如显式高度）。 */
  style?: CSSProperties;
}

export function CanvasStage({
  children,
  identity,
  rail,
  inspector,
  inspectorSide = 'right',
  bottomBar,
  pip,
  variant = 'framed',
  inset = 6,
  hideIdentity = false,
  label,
  className = '',
  style,
}: CanvasStageProps) {
  const { locale } = useRadishConfig();
  const canvasLocale = locale.canvas ?? (locale.code === 'en' ? enUS.canvas : zhCN.canvas);
  const resolvedInset = variant === 'framed' ? clampStageInset(inset) : 0;
  const identityHidden = resolveStageIdentityHidden({
    hideIdentity,
    inspectorSide,
    hasInspector: Boolean(inspector),
  });
  const stageStyle = {
    '--rd-stage-inset': `${resolvedInset}px`,
    ...style,
  } as CSSProperties;

  return <div
    role="region"
    aria-label={label ?? canvasLocale.stageLabel}
    data-variant={variant}
    data-inspector-side={inspectorSide}
    data-identity-hidden={identityHidden ? '' : undefined}
    className={`rd-canvas-stage ${className}`.trim()}
    style={stageStyle}>
    <div className="rd-canvas-stage__frame">
      <div className="rd-canvas-stage__viewport">{children}</div>
      {identity && <div className="rd-canvas-stage__identity" aria-hidden={identityHidden || undefined}>
        {identity}
      </div>}
      {rail && <div className="rd-canvas-stage__rail">{rail}</div>}
      {inspector && <div className={`rd-canvas-stage__inspector rd-canvas-stage__inspector--${inspectorSide}`}>
        {inspector}
      </div>}
      {pip && <div className="rd-canvas-stage__pip">{pip}</div>}
      {bottomBar && <div className="rd-canvas-stage__bottom">{bottomBar}</div>}
    </div>
  </div>;
}
