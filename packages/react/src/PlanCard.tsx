import { useMemo, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button } from './Button';
import { useRadishConfig } from './ConfigProvider';
import { StatusBadge, type StatusBadgeProps } from './Controls';
import { CheckIcon, ChevronDownIcon, CircleXIcon } from './Icons';
import { Kbd } from './Kbd';
import { resolveVisiblePlanTasks, summarizePlanTasks, type PlanTaskState } from './agentLogic';

export type PlanTaskStatus = PlanTaskState;
export type PlanCardStatus = 'pending' | 'approved' | 'rejected' | 'running' | 'done';

export interface PlanTask {
  /** 待办项稳定标识。 */
  id: string;
  /** 待办项文案。 */
  label: string;
  /** 任务执行状态。 */
  status?: PlanTaskStatus;
}

export interface PlanCardProps {
  /** 计划主标题。 */
  title: string;
  /** 可选一句事实摘要。 */
  summary?: string;
  /** 计划当前审批 / 执行状态。 */
  status?: PlanCardStatus;
  /** 嵌套待办步骤清单。 */
  tasks: readonly PlanTask[];
  /** 折叠时最多直接展示的任务条数；超出后显示展开按钮。 */
  maxVisibleTasks?: number;
  /** 可选展开查看的详细计划内容。 */
  details?: ReactNode;
  /** 批准执行回调；提供且处于 pending 时渲染主操作按钮。 */
  onApprove?: () => void;
  /** 取消 / 拒绝回调；提供且处于 pending 时渲染次操作按钮。 */
  onReject?: () => void;
  /** 批准按钮文案。 */
  approveLabel?: string;
  /** 取消 / 拒绝按钮文案。 */
  rejectLabel?: string;
  /** 批准按钮快捷键提示（如 '⌘↵'）；卡片聚焦时支持 Cmd / Ctrl + Enter 触发。 */
  approveShortcut?: string;
  /** 批准按钮加载态。 */
  loading?: boolean;
  /** 顶部右侧可选附加操作槽。 */
  actions?: ReactNode;
  /** 附加类名。 */
  className?: string;
}

const statusToneMap: Record<PlanCardStatus, NonNullable<StatusBadgeProps['tone']>> = {
  pending: 'warning',
  approved: 'accent',
  running: 'info',
  done: 'success',
  rejected: 'neutral',
};

export function PlanCard({
  title,
  summary,
  status = 'pending',
  tasks,
  maxVisibleTasks = 3,
  details,
  onApprove,
  onReject,
  approveLabel,
  rejectLabel,
  approveShortcut = '⌘↵',
  loading = false,
  actions,
  className = '',
}: PlanCardProps) {
  const { locale } = useRadishConfig();
  const isEnglish = locale.typography.copy === 'Copy';
  const [tasksExpanded, setTasksExpanded] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const stats = useMemo(() => summarizePlanTasks(tasks), [tasks]);
  const { visible, collapsible, hiddenCount } = useMemo(
    () => resolveVisiblePlanTasks(tasks, maxVisibleTasks, tasksExpanded),
    [tasks, maxVisibleTasks, tasksExpanded],
  );

  const statusText: Record<PlanCardStatus, string> = isEnglish
    ? { pending: 'Awaiting approval', approved: 'Approved', running: 'Running', done: 'Completed', rejected: 'Dismissed' }
    : { pending: '待确认', approved: '已批准', running: '执行中', done: '已完成', rejected: '已取消' };

  const showActions = status === 'pending' && Boolean(onApprove || onReject);
  const resolvedApprove = approveLabel ?? (isEnglish ? 'Approve' : '批准执行');
  const resolvedReject = rejectLabel ?? (isEnglish ? 'Dismiss' : '取消');

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (status === 'pending' && onApprove && !loading && (event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      onApprove();
    }
  }

  return <section
    className={`rd-plan-card ${className}`.trim()}
    data-status={status}
    tabIndex={showActions ? 0 : undefined}
    aria-label={title}
    onKeyDown={handleKeyDown}>
    <header className="rd-plan-card__header">
      <div className="rd-plan-card__title-wrap">
        <h3 className="rd-plan-card__title">{title}</h3>
        {summary && <p className="rd-plan-card__summary">{summary}</p>}
      </div>
      <div className="rd-plan-card__head-end">
        <StatusBadge tone={statusToneMap[status]}>{statusText[status]}</StatusBadge>
        {actions}
      </div>
    </header>
    {tasks.length > 0 && <div className="rd-plan-card__tasks">
      <div className="rd-plan-card__tasks-head">
        <span>{isEnglish ? 'Execution checklist' : '执行步骤'}</span>
        <span className="rd-plan-card__count">{stats.done} / {stats.total}</span>
      </div>
      <ol className="rd-plan-card__list">
        {visible.map(task => {
          const taskStatus = task.status ?? 'todo';
          return <li key={task.id} className="rd-plan-card__task" data-task-status={taskStatus}>
            <span className="rd-plan-card__task-mark" aria-hidden="true">
              {taskStatus === 'done' && <CheckIcon size={11} />}
              {taskStatus === 'error' && <CircleXIcon size={12} />}
            </span>
            <span className="rd-plan-card__task-label">{task.label}</span>
          </li>;
        })}
      </ol>
      {collapsible && <button
        type="button"
        className="rd-plan-card__more"
        aria-expanded={tasksExpanded}
        onClick={() => setTasksExpanded(prev => !prev)}>
        <ChevronDownIcon size={13} className="rd-plan-card__more-icon" aria-hidden="true" />
        <span>{tasksExpanded
          ? (isEnglish ? 'Show fewer steps' : '收起步骤')
          : (isEnglish ? `${hiddenCount} more steps` : `展开其余 ${hiddenCount} 项`)}</span>
      </button>}
    </div>}
    {details && detailsOpen && <div className="rd-plan-card__details">{details}</div>}
    {(showActions || details) && <footer className="rd-plan-card__footer">
      <div className="rd-plan-card__footer-start">
        {details && <Button size="sm" variant="ghost" onClick={() => setDetailsOpen(prev => !prev)}>
          {detailsOpen ? (isEnglish ? 'Hide details' : '收起详情') : (isEnglish ? 'View details' : '查看详情')}
        </Button>}
      </div>
      {showActions && <div className="rd-plan-card__footer-end">
        {onReject && <Button size="sm" variant="secondary" disabled={loading} onClick={onReject}>{resolvedReject}</Button>}
        {onApprove && <Button size="sm" variant="primary" loading={loading} onClick={onApprove}>
          <span>{resolvedApprove}</span>
          {approveShortcut && <Kbd size="sm" className="rd-plan-card__kbd">{approveShortcut}</Kbd>}
        </Button>}
      </div>}
    </footer>}
  </section>;
}
