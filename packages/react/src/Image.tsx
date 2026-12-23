import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { useRadishConfig } from './ConfigProvider';
import { EyeIcon, RotateCcwIcon, RotateCwIcon, XIcon, ZoomInIcon, ZoomOutIcon } from './Icons';

export interface ImageProps {
  /** 图片地址。 */
  src: string;
  /** 替代文本（必填以保证无障碍）。 */
  alt: string;
  /** 宽度（像素或 CSS 长度）。 */
  width?: number | string;
  /** 高度（像素或 CSS 长度）。 */
  height?: number | string;
  /** 对象裁剪填充模式。 */
  fit?: 'cover' | 'contain' | 'fill' | 'none';
  /** 圆角样式。 */
  rounded?: boolean;
  /** 允许点击打开全屏预览灯箱（支持缩放与旋转）。 */
  preview?: boolean;
  /** 预览灯箱大图地址；未传时使用 src。 */
  previewSrc?: string;
  /** 图片加载失败时的降级占位内容。 */
  fallback?: ReactNode;
  /** 附加类名。 */
  className?: string;
}

export function Image({
  src,
  alt,
  width,
  height,
  fit = 'cover',
  rounded = true,
  preview = true,
  previewSrc,
  fallback,
  className = '',
}: ImageProps) {
  const { locale } = useRadishConfig();
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [scale, setScale] = useState(1);
  const [rotate, setRotate] = useState(0);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const boxStyle: CSSProperties = {
    width: width !== undefined ? (typeof width === 'number' ? `${width}px` : width) : undefined,
    height: height !== undefined ? (typeof height === 'number' ? `${height}px` : height) : undefined,
  };

  function openPreview() {
    if (!preview || failed) return;
    setScale(1);
    setRotate(0);
    setOpen(true);
  }

  if (failed) {
    return <div
      className={`rd-image rd-image--fallback ${rounded ? 'rd-image--rounded' : ''} ${className}`.trim()}
      style={boxStyle}
      role="img"
      aria-label={alt}>
      {fallback ?? <span className="rd-image__fallback-text">{alt}</span>}
    </div>;
  }

  const imgEl = <img
    src={src}
    alt={alt}
    className="rd-image__img"
    style={{ objectFit: fit }}
    onError={() => setFailed(true)}
  />;

  if (!preview) {
    return <span className={`rd-image ${rounded ? 'rd-image--rounded' : ''} ${className}`.trim()} style={boxStyle}>
      {imgEl}
    </span>;
  }

  return <>
    <button
      ref={triggerRef}
      type="button"
      className={`rd-image rd-image--previewable ${rounded ? 'rd-image--rounded' : ''} ${className}`.trim()}
      style={boxStyle}
      aria-label={`${locale.image.preview}：${alt}`}
      onClick={openPreview}>
      {imgEl}
      <span className="rd-image__mask" aria-hidden="true">
        <EyeIcon size={18} />
        <span>{locale.image.preview}</span>
      </span>
    </button>
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="rd-dialog-overlay rd-image-lightbox__overlay" />
        <DialogPrimitive.Content
          className="rd-image-lightbox"
          aria-describedby={undefined}
          onCloseAutoFocus={event => {
            if (triggerRef.current?.isConnected) {
              event.preventDefault();
              triggerRef.current.focus({ preventScroll: true });
            }
          }}>
          <DialogPrimitive.Title className="rd-sr-only">{alt}</DialogPrimitive.Title>
          <div className="rd-image-lightbox__stage" onClick={() => setOpen(false)}>
            <img
              src={previewSrc ?? src}
              alt={alt}
              className="rd-image-lightbox__img"
              style={{ transform: `scale(${scale}) rotate(${rotate}deg)` }}
              onClick={event => event.stopPropagation()}
            />
          </div>
          <div className="rd-image-lightbox__toolbar" role="toolbar" aria-label={locale.image.preview}>
            <button type="button" className="rd-image-lightbox__btn" aria-label={locale.image.zoomOut} disabled={scale <= 0.5}
              onClick={() => setScale(s => Math.max(0.5, Number((s - 0.25).toFixed(2))))}>
              <ZoomOutIcon size={16} />
            </button>
            <span className="rd-image-lightbox__scale">{Math.round(scale * 100)}%</span>
            <button type="button" className="rd-image-lightbox__btn" aria-label={locale.image.zoomIn} disabled={scale >= 3}
              onClick={() => setScale(s => Math.min(3, Number((s + 0.25).toFixed(2))))}>
              <ZoomInIcon size={16} />
            </button>
            <button type="button" className="rd-image-lightbox__btn" aria-label={locale.image.rotateLeft}
              onClick={() => setRotate(r => r - 90)}>
              <RotateCcwIcon size={16} />
            </button>
            <button type="button" className="rd-image-lightbox__btn" aria-label={locale.image.rotateRight}
              onClick={() => setRotate(r => r + 90)}>
              <RotateCwIcon size={16} />
            </button>
            <DialogPrimitive.Close asChild>
              <button type="button" className="rd-image-lightbox__btn" aria-label={locale.image.close}>
                <XIcon size={16} />
              </button>
            </DialogPrimitive.Close>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  </>;
}
