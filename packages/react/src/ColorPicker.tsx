import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import {
  DEFAULT_COLOR_HEX,
  clampNumber,
  hexToHsv,
  hsvToHex,
  normalizeHex,
  stepHue,
  stepSaturationValue,
  syncHsvPreservingHue,
  type HsvColor,
} from './colorLogic';
import { useRadishConfig } from './ConfigProvider';
import { useFieldContext, useFormContext, type FieldSurface } from './Fields';
import { resolveSelectionDisabled } from './formControlLogic';
import { ChevronDownIcon } from './Icons';

export interface ColorPickerProps {
  /** 受控 HEX 颜色值（如 '#16A34A'）；与 defaultValue 二选一。 */
  value?: string;
  /** 非受控初始 HEX 颜色值。 */
  defaultValue?: string;
  /** 颜色变更回调（输出规范化大写 6 位 HEX）。 */
  onValueChange?: (color: string) => void;
  /** 可选预设色卡列表（HEX 字符串）；未传时提供内置 8 色卡，传空数组隐藏。 */
  presets?: readonly string[];
  /** 在触发器中同步显示当前 HEX 色值。 */
  showText?: boolean;
  /** 独立使用时的可访问名称；FormField 内自动关联。 */
  label?: string;
  /** 禁用颜色选择器。 */
  disabled?: boolean;
  /** 触发器表面样式。 */
  surface?: FieldSurface;
  /** 触发器自定义 id；FormField 内自动继承。 */
  id?: string;
  /** 附加类名。 */
  className?: string;
}

const defaultPresets = [
  DEFAULT_COLOR_HEX, '#2563EB', '#7C3AED', '#DC2626',
  '#EA580C', '#CA8A04', '#0D9488', '#334155',
];

export function ColorPicker({
  value,
  defaultValue = '#16A34A',
  onValueChange,
  presets,
  showText = true,
  label,
  disabled: disabledProp,
  surface = 'outline',
  id,
  className = '',
}: ColorPickerProps) {
  const resolvedPresets = presets ?? defaultPresets;
  const field = useFieldContext();
  const disabled = resolveSelectionDisabled(disabledProp, useFormContext());
  const { locale } = useRadishConfig();
  const [open, setOpen] = useState(false);
  const [uncontrolled, setUncontrolled] = useState(() => normalizeHex(defaultValue) ?? DEFAULT_COLOR_HEX);
  const currentHex = normalizeHex(value ?? uncontrolled) ?? DEFAULT_COLOR_HEX;
  const [hsv, setHsv] = useState<HsvColor>(() => hexToHsv(currentHex));
  const [draft, setDraft] = useState(currentHex);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const satRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraft(currentHex);
    setHsv(prev => syncHsvPreservingHue(prev, currentHex));
  }, [currentHex]);

  function commitHex(nextHex: string, nextHsv?: HsvColor) {
    if (disabled) return;
    if (nextHsv) setHsv(nextHsv);
    setDraft(nextHex);
    if (value === undefined) setUncontrolled(nextHex);
    onValueChange?.(nextHex);
  }

  function updateFromSaturation(clientX: number, clientY: number) {
    const rect = satRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const s = Math.round(clampNumber((clientX - rect.left) / rect.width, 0, 1) * 100);
    const v = Math.round((1 - clampNumber((clientY - rect.top) / rect.height, 0, 1)) * 100);
    const nextHsv = { ...hsv, s, v };
    commitHex(hsvToHex(nextHsv), nextHsv);
  }

  function updateFromHue(clientX: number) {
    const rect = hueRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const h = Math.round(clampNumber((clientX - rect.left) / rect.width, 0, 1) * 360) % 360;
    const nextHsv = { ...hsv, h };
    commitHex(hsvToHex(nextHsv), nextHsv);
  }

  function handleSatPointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFromSaturation(event.clientX, event.clientY);
  }

  function handleSatPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (event.buttons === 0 && event.pointerType === 'mouse') return;
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    updateFromSaturation(event.clientX, event.clientY);
  }

  function handleHuePointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFromHue(event.clientX);
  }

  function handleHuePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (event.buttons === 0 && event.pointerType === 'mouse') return;
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    updateFromHue(event.clientX);
  }

  function handleSatKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const nextHsv = stepSaturationValue(hsv, event.key, event.shiftKey);
    if (!nextHsv) return;
    event.preventDefault();
    commitHex(hsvToHex(nextHsv), nextHsv);
  }

  function handleHueKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const nextHsv = stepHue(hsv, event.key, event.shiftKey);
    if (!nextHsv) return;
    event.preventDefault();
    commitHex(hsvToHex(nextHsv), nextHsv);
  }

  const pureHueHex = hsvToHex({ h: hsv.h, s: 100, v: 100 });
  const resolvedLabel = label ?? locale.colorPicker.label;

  return <PopoverPrimitive.Root open={disabled ? false : open} onOpenChange={next => { if (!disabled) setOpen(next); }}>
    <PopoverPrimitive.Trigger asChild>
      <button
        ref={triggerRef}
        type="button"
        id={id ?? field?.id}
        disabled={disabled}
        aria-label={label ?? (showText ? undefined : `${resolvedLabel} ${currentHex}`)}
        aria-labelledby={!label && field ? field.labelId : undefined}
        aria-describedby={field?.describedBy}
        aria-invalid={field?.invalid || undefined}
        data-surface={surface}
        className={`rd-color-picker__trigger ${className}`.trim()}>
        <span className="rd-color-picker__swatch" style={{ backgroundColor: currentHex }} aria-hidden="true" />
        {showText && <span className="rd-color-picker__text">{currentHex}</span>}
        <ChevronDownIcon className="rd-color-picker__chevron" size={14} />
      </button>
    </PopoverPrimitive.Trigger>
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        className="rd-popover rd-color-picker__panel"
        align="start"
        sideOffset={6}
        collisionPadding={12}
        aria-label={resolvedLabel}
        onCloseAutoFocus={event => {
          if (triggerRef.current?.isConnected) {
            event.preventDefault();
            triggerRef.current.focus({ preventScroll: true });
          }
        }}>
        <div
          ref={satRef}
          role="slider"
          tabIndex={0}
          aria-label={locale.colorPicker.saturationLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={hsv.s}
          aria-valuetext={`${currentHex} (S ${hsv.s}%, V ${hsv.v}%)`}
          className="rd-color-picker__sat"
          style={{ backgroundColor: pureHueHex }}
          onPointerDown={handleSatPointerDown}
          onPointerMove={handleSatPointerMove}
          onKeyDown={handleSatKeyDown}>
          <span
            className="rd-color-picker__thumb"
            style={{ left: `${hsv.s}%`, top: `${100 - hsv.v}%`, backgroundColor: currentHex }}
            aria-hidden="true"
          />
        </div>
        <div
          ref={hueRef}
          role="slider"
          tabIndex={0}
          aria-label={locale.colorPicker.hueLabel}
          aria-valuemin={0}
          aria-valuemax={359}
          aria-valuenow={hsv.h}
          className="rd-color-picker__hue"
          onPointerDown={handleHuePointerDown}
          onPointerMove={handleHuePointerMove}
          onKeyDown={handleHueKeyDown}>
          <span
            className="rd-color-picker__hue-thumb"
            style={{ left: `${(hsv.h / 360) * 100}%`, backgroundColor: pureHueHex }}
            aria-hidden="true"
          />
        </div>
        <div className="rd-color-picker__input-row">
          <span className="rd-color-picker__preview" style={{ backgroundColor: currentHex }} aria-hidden="true" />
          <input
            type="text"
            className="rd-input rd-color-picker__hex"
            aria-label={locale.colorPicker.hexLabel}
            value={draft}
            spellCheck={false}
            maxLength={7}
            onChange={event => {
              const raw = event.target.value;
              setDraft(raw);
              const valid = normalizeHex(raw);
              if (valid) commitHex(valid, hexToHsv(valid));
            }}
            onBlur={() => {
              const valid = normalizeHex(draft);
              if (valid) commitHex(valid, hexToHsv(valid));
              else setDraft(currentHex);
            }}
          />
        </div>
        {resolvedPresets.length > 0 && (
          <div className="rd-color-picker__presets" role="group" aria-label={locale.colorPicker.presetsLabel}>
            {resolvedPresets.map(preset => {
              const norm = normalizeHex(preset) ?? preset;
              const isSelected = norm === currentHex;
              return <button
                key={norm}
                type="button"
                className="rd-color-picker__preset"
                data-selected={isSelected ? '' : undefined}
                aria-label={norm}
                aria-pressed={isSelected}
                style={{ backgroundColor: norm }}
                onClick={() => commitHex(norm, hexToHsv(norm))}
              />;
            })}
          </div>
        )}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  </PopoverPrimitive.Root>;
}
