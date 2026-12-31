import { useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { useFieldContext, useFormContext } from './Fields';
import { resolveFormControlState } from './formControlLogic';
import { StarIcon } from './Icons';

export type RateSize = 'sm' | 'md' | 'lg';

export interface RateProps {
  /** 受控评分值；与 defaultValue 二选一。 */
  value?: number;
  /** 非受控初始评分值。 */
  defaultValue?: number;
  /** 评分变化回调。 */
  onValueChange?: (value: number) => void;
  /** 悬停预览评分变化回调；离开时传回 null。 */
  onHoverChange?: (value: number | null) => void;
  /** 评分总星数，默认 5。 */
  count?: number;
  /** 是否允许 0.5 半星评分。 */
  allowHalf?: boolean;
  /** 再次点击当前分值时允许清空为 0。 */
  allowClear?: boolean;
  /** 只读展示模式，不响应点击与键盘变更。 */
  readOnly?: boolean;
  /** 禁用评分控件。 */
  disabled?: boolean;
  /** 自定义评分图标或字符（默认星形图标）。 */
  character?: ReactNode;
  /** 每档语义提示文案（如 ['很差', '较差', '一般', '满意', '极佳']）。 */
  tooltips?: readonly string[];
  /** 独立使用时的可访问名称；FormField 内自动关联。 */
  label?: string;
  /** 评分图标尺寸档位。 */
  size?: RateSize;
  /** 控件 id；FormField 内自动继承。 */
  id?: string;
  /** 附加类名。 */
  className?: string;
}

export function Rate({
  value,
  defaultValue = 0,
  onValueChange,
  onHoverChange,
  count = 5,
  allowHalf = false,
  allowClear = true,
  readOnly,
  disabled,
  character,
  tooltips,
  label,
  size = 'md',
  id,
  className = '',
}: RateProps) {
  const field = useFieldContext();
  const form = useFormContext();
  const { disabled: resolvedDisabled, readOnly: resolvedReadOnly } = resolveFormControlState({ disabled, readOnly }, form);
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : uncontrolled;
  const displayValue = hoverValue ?? currentValue;
  const interactive = !resolvedReadOnly && !resolvedDisabled;
  const step = allowHalf ? 0.5 : 1;

  function commit(next: number) {
    if (!interactive) return;
    const clamped = Math.max(0, Math.min(count, next));
    if (!isControlled) setUncontrolled(clamped);
    onValueChange?.(clamped);
  }

  function resolvePointerValue(index: number, event: MouseEvent<HTMLSpanElement>): number {
    if (!allowHalf) return index + 1;
    const rect = event.currentTarget.getBoundingClientRect();
    const isLeftHalf = event.clientX - rect.left <= rect.width / 2;
    return isLeftHalf ? index + 0.5 : index + 1;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!interactive) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      commit(currentValue + step);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      commit(currentValue - step);
    } else if (event.key === 'Home') {
      event.preventDefault();
      commit(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      commit(count);
    } else if (/^[0-9]$/.test(event.key)) {
      const numeric = Number(event.key);
      if (numeric <= count) {
        event.preventDefault();
        commit(numeric);
      }
    }
  }

  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 24 : 20;
  const symbol = character ?? <StarIcon size={iconSize} fill="currentColor" />;
  const tooltipIndex = displayValue > 0 ? Math.min(count - 1, Math.ceil(displayValue) - 1) : -1;
  const activeTooltip = tooltips && tooltipIndex >= 0 ? tooltips[tooltipIndex] : undefined;

  return <div className={`rd-rate-wrap ${className}`.trim()}>
    <div
      id={id ?? field?.id}
      role="slider"
      tabIndex={resolvedDisabled ? -1 : 0}
      aria-label={label}
      aria-labelledby={!label ? field?.labelId : undefined}
      aria-describedby={field?.describedBy}
      aria-invalid={field?.invalid || undefined}
      aria-valuemin={0}
      aria-valuemax={count}
      aria-valuenow={currentValue}
      aria-valuetext={activeTooltip ? `${currentValue} / ${count} (${activeTooltip})` : `${currentValue} / ${count}`}
      aria-readonly={resolvedReadOnly || undefined}
      aria-disabled={resolvedDisabled || undefined}
      data-size={size}
      data-disabled={resolvedDisabled || undefined}
      data-readonly={resolvedReadOnly || undefined}
      className="rd-rate"
      onKeyDown={handleKeyDown}
      onMouseLeave={() => {
        if (hoverValue !== null) {
          setHoverValue(null);
          onHoverChange?.(null);
        }
      }}>
      {Array.from({ length: count }, (_, index) => {
        const starNum = index + 1;
        const fillState = displayValue >= starNum
          ? 'full'
          : (allowHalf && displayValue >= starNum - 0.5 ? 'half' : 'empty');
        const itemTitle = tooltips?.[index];
        return <span
          key={starNum}
          className="rd-rate__star"
          data-state={fillState}
          title={itemTitle}
          onMouseMove={event => {
            if (!interactive) return;
            const nextHover = resolvePointerValue(index, event);
            if (nextHover !== hoverValue) {
              setHoverValue(nextHover);
              onHoverChange?.(nextHover);
            }
          }}
          onClick={event => {
            if (!interactive) return;
            const clicked = resolvePointerValue(index, event);
            commit(allowClear && clicked === currentValue ? 0 : clicked);
          }}>
          <span className="rd-rate__bg" aria-hidden="true">{symbol}</span>
          <span className="rd-rate__fg" aria-hidden="true">{symbol}</span>
        </span>;
      })}
    </div>
    {activeTooltip && <span className="rd-rate__tooltip">{activeTooltip}</span>}
  </div>;
}
