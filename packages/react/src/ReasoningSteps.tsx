import { useId, useState } from 'react';
import { useRadishConfig } from './ConfigProvider';
import { CheckIcon, ChevronDownIcon, CircleXIcon } from './Icons';

export type ReasoningStepStatus = 'pending' | 'running' | 'done' | 'error';

export interface ReasoningStep {
  /** 步骤稳定标识。 */
  id: string;
  /** 步骤标题。 */
  title: string;
  /** 可选推理摘要或工具执行说明。 */
  detail?: string;
  /** 步骤执行状态。 */
  status?: ReasoningStepStatus;
}

export interface ReasoningStepsProps {
  /** 思考或工具调用步骤列表。 */
  steps: readonly ReasoningStep[];
  /** 整体状态：thinking 进行中（标题带微光扫过）、done 已完成（收敛为可折叠头）。 */
  status?: 'thinking' | 'done';
  /** 折叠头主文案；未传时按状态自动生成。 */
  summary?: string;
  /** 可选总耗时文案（如 '1.2s'），使用等宽数字展示。 */
  duration?: string;
  /** 受控展开状态；与 defaultOpen 二选一。 */
  open?: boolean;
  /** 非受控初始展开状态；未传时 thinking 默认展开、done 默认折叠。 */
  defaultOpen?: boolean;
  /** 展开 / 收起变化回调。 */
  onOpenChange?: (open: boolean) => void;
  /** 附加类名。 */
  className?: string;
}

export function ReasoningSteps({
  steps,
  status = 'done',
  summary,
  duration,
  open,
  defaultOpen,
  onOpenChange,
  className = '',
}: ReasoningStepsProps) {
  const { locale } = useRadishConfig();
  const isEnglish = locale.typography.copy === 'Copy';
  const [uncontrolledOpen, setUncontrolledOpen] = useState(() => defaultOpen ?? status === 'thinking');
  const regionId = useId();
  const isOpen = open !== undefined ? open : uncontrolledOpen;

  function toggle() {
    const next = !isOpen;
    if (open === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  const defaultSummary = status === 'thinking'
    ? (isEnglish ? 'Reasoning…' : '正在分析…')
    : (isEnglish ? 'Thought process' : '已完成思考');

  return <div
    className={`rd-reasoning ${className}`.trim()}
    data-status={status}
    data-open={isOpen ? '' : undefined}>
    <button
      type="button"
      className="rd-reasoning__trigger"
      aria-expanded={isOpen}
      aria-controls={regionId}
      onClick={toggle}>
      <span className="rd-reasoning__indicator" aria-hidden="true" />
      <span className="rd-reasoning__summary">{summary ?? defaultSummary}</span>
      {duration && <span className="rd-reasoning__duration">{duration}</span>}
      <ChevronDownIcon size={14} className="rd-reasoning__caret" aria-hidden="true" />
    </button>
    {isOpen && <div
      id={regionId}
      role="region"
      aria-label={summary ?? defaultSummary}
      className="rd-reasoning__panel">
      <ol className="rd-reasoning__list">
        {steps.map(step => {
          const stepStatus = step.status ?? (status === 'done' ? 'done' : 'pending');
          return <li key={step.id} className="rd-reasoning__item" data-step-status={stepStatus}>
            <span className="rd-reasoning__dot" aria-hidden="true">
              {stepStatus === 'done' && <CheckIcon size={11} />}
              {stepStatus === 'error' && <CircleXIcon size={12} />}
            </span>
            <div className="rd-reasoning__item-body">
              <div className="rd-reasoning__item-title">{step.title}</div>
              {step.detail && <div className="rd-reasoning__item-detail">{step.detail}</div>}
            </div>
          </li>;
        })}
      </ol>
    </div>}
  </div>;
}
