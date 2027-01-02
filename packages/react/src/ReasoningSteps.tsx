import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { enUS, useRadishConfig, zhCN } from './ConfigProvider';
import { CheckIcon, ChevronDownIcon, CircleXIcon } from './Icons';
import { formatElapsedDuration, resolveReasoningAutoOpen } from './agentLogic';

export type ReasoningStepStatus = 'pending' | 'running' | 'done' | 'error';

export interface ReasoningStep {
  /** 步骤稳定标识。 */
  id: string;
  /** 步骤标题。 */
  title: string;
  /** 可选推理摘要或工具执行说明。 */
  detail?: string;
  /** 可选工具标识或元信息标签。 */
  meta?: ReactNode;
  /** 可选单步耗时文案（等宽数字）。 */
  duration?: string;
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
  /** 思考开始时间戳（毫秒）；thinking 态未传 duration 时自动按秒节流计时。 */
  startedAt?: number;
  /** 受控展开状态；与 defaultOpen 二选一。 */
  open?: boolean;
  /** 非受控初始展开状态；未传时 thinking 或报错默认展开、done 默认折叠。 */
  defaultOpen?: boolean;
  /** 非受控且未手动切换时，thinking 切至 done 后自动折叠。 */
  collapseOnDone?: boolean;
  /** 非受控且未手动切换时，出现 error 步骤时自动展开。 */
  openOnError?: boolean;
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
  startedAt,
  open,
  defaultOpen,
  collapseOnDone = true,
  openOnError = true,
  onOpenChange,
  className = '',
}: ReasoningStepsProps) {
  const { locale } = useRadishConfig();
  const agentLocale = locale.agent ?? (locale.code === 'en' ? enUS.agent : zhCN.agent);
  const hasError = steps.some(step => step.status === 'error');
  const [uncontrolledOpen, setUncontrolledOpen] = useState(
    () => defaultOpen ?? (status === 'thinking' || (openOnError && hasError)),
  );
  const [elapsedLabel, setElapsedLabel] = useState<string | null>(null);
  const userInteractedRef = useRef(false);
  const wasThinkingRef = useRef(status === 'thinking');
  const prevStatusRef = useRef(status);
  const prevHasErrorRef = useRef(hasError);
  const regionId = useId();
  const isOpen = open !== undefined ? open : uncontrolledOpen;

  useEffect(() => {
    const autoNext = resolveReasoningAutoOpen({
      prevStatus: prevStatusRef.current,
      nextStatus: status,
      prevHasError: prevHasErrorRef.current,
      hasError,
      userInteracted: userInteractedRef.current,
      controlled: open !== undefined,
      collapseOnDone,
      openOnError,
    });
    prevStatusRef.current = status;
    prevHasErrorRef.current = hasError;
    if (autoNext !== null) {
      setUncontrolledOpen(autoNext);
    }
  }, [status, hasError, open, collapseOnDone, openOnError]);

  useEffect(() => {
    if (duration !== undefined || startedAt === undefined) {
      setElapsedLabel(null);
      return;
    }
    if (status === 'thinking') {
      wasThinkingRef.current = true;
      const update = () => setElapsedLabel(formatElapsedDuration(Date.now() - startedAt));
      update();
      const timer = window.setInterval(update, 1000);
      return () => window.clearInterval(timer);
    }
    if (wasThinkingRef.current) {
      setElapsedLabel(formatElapsedDuration(Date.now() - startedAt));
    }
  }, [duration, startedAt, status]);

  function toggle() {
    userInteractedRef.current = true;
    const next = !isOpen;
    if (open === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  const defaultSummary = status === 'thinking'
    ? agentLocale.reasoningThinking
    : agentLocale.reasoningDone;
  const resolvedSummary = summary ?? defaultSummary;
  const resolvedDuration = duration ?? elapsedLabel ?? undefined;

  const activeErrorStep = steps.find(step => step.status === 'error');
  const activeRunningStep = status === 'thinking' ? steps.find(step => step.status === 'running') : undefined;
  const liveAnnouncement = activeErrorStep
    ? agentLocale.reasoningFailed(activeErrorStep.title)
    : activeRunningStep
      ? agentLocale.reasoningRunning(activeRunningStep.title)
      : '';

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
      <span className="rd-reasoning__summary">{resolvedSummary}</span>
      {resolvedDuration && <span className="rd-reasoning__duration">{resolvedDuration}</span>}
      <ChevronDownIcon size={14} className="rd-reasoning__caret" aria-hidden="true" />
    </button>
    <div
      className="rd-reasoning__collapse"
      data-open={isOpen ? '' : undefined}
      aria-hidden={!isOpen || undefined}
      inert={!isOpen || undefined}>
      <div className="rd-reasoning__collapse-inner">
        <div
          id={regionId}
          role="region"
          aria-label={resolvedSummary}
          className="rd-reasoning__panel">
          <ol className="rd-reasoning__list">
            {steps.map(step => {
              const stepStatus = step.status ?? (status === 'done' ? 'done' : 'pending');
              return <li
                key={step.id}
                className="rd-reasoning__item"
                data-step-status={stepStatus}
                aria-current={stepStatus === 'running' ? 'step' : undefined}>
                <span className="rd-reasoning__dot" aria-hidden="true">
                  {stepStatus === 'done' && <CheckIcon size={11} />}
                  {stepStatus === 'error' && <CircleXIcon size={12} />}
                </span>
                <div className="rd-reasoning__item-body">
                  <div className="rd-reasoning__item-head">
                    <span className="rd-reasoning__item-title">{step.title}</span>
                    {step.meta && <span className="rd-reasoning__item-meta">{step.meta}</span>}
                    {step.duration && <span className="rd-reasoning__item-duration">{step.duration}</span>}
                  </div>
                  {step.detail && <div className="rd-reasoning__item-detail">{step.detail}</div>}
                </div>
              </li>;
            })}
          </ol>
        </div>
      </div>
    </div>
    <span className="rd-sr-only" role="status" aria-live="polite" aria-atomic="true">
      {liveAnnouncement}
    </span>
  </div>;
}
