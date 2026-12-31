import { Slider as SliderPrimitive } from 'radix-ui';
import { useFieldContext, useFormContext } from './Fields';
import { resolveSelectionDisabled } from './formControlLogic';

export interface SliderProps {
  /** 受控当前值数组；单值传 [50]，区间传 [20, 80]。 */
  value?: number[];
  /** 非受控初始值数组。 */
  defaultValue?: number[];
  /** 拖动或键盘步进时的变化回调。 */
  onValueChange?(value: number[]): void;
  /** 松手或键盘确认后的提交回调。 */
  onValueCommit?(value: number[]): void;
  /** 最小值。 */
  min?: number;
  /** 最大值。 */
  max?: number;
  /** 步进间隔。 */
  step?: number;
  /** 区间双滑块间的最小步数间隔。 */
  minStepsBetweenThumbs?: number;
  /** 禁用滑块。 */
  disabled?: boolean;
  /** 滑块方向：水平或垂直。 */
  orientation?: 'horizontal' | 'vertical';
  /** 每个滑块的可访问名称；单值传字符串，区间传字符串数组。 */
  label?: string | readonly string[];
  /** 附加类名。 */
  className?: string;
}

export function Slider({
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 100,
  step = 1,
  minStepsBetweenThumbs = 0,
  disabled,
  orientation = 'horizontal',
  label,
  className = '',
}: SliderProps) {
  const field = useFieldContext();
  const form = useFormContext();
  const resolvedDisabled = resolveSelectionDisabled(disabled, form);
  const thumbCount = Math.max(1, value?.length ?? defaultValue?.length ?? 1);
  const thumbLabels = Array.isArray(label) ? label : typeof label === 'string' ? [label] : [];

  return <SliderPrimitive.Root
    className={`rd-slider ${className}`.trim()}
    value={value}
    defaultValue={defaultValue ?? (value === undefined ? [min] : undefined)}
    onValueChange={onValueChange}
    onValueCommit={onValueCommit}
    min={min}
    max={max}
    step={step}
    minStepsBetweenThumbs={minStepsBetweenThumbs}
    disabled={resolvedDisabled}
    orientation={orientation}
    aria-invalid={field?.invalid || undefined}>
    <SliderPrimitive.Track className="rd-slider__track">
      <SliderPrimitive.Range className="rd-slider__range" />
    </SliderPrimitive.Track>
    {Array.from({ length: thumbCount }, (_, index) => {
      const thumbLabel = thumbLabels[index] ?? (thumbCount === 1 ? thumbLabels[0] : undefined);
      return <SliderPrimitive.Thumb
        key={index}
        id={index === 0 ? field?.id : undefined}
        className="rd-slider__thumb"
        aria-label={thumbLabel}
        aria-labelledby={!thumbLabel ? field?.labelId : undefined}
        aria-describedby={field?.describedBy}
      />;
    })}
  </SliderPrimitive.Root>;
}
