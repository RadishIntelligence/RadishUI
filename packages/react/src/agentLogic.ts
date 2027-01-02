export interface PromptCommandItem {
  /** 命令唯一标识（如 '/find'）。 */
  id: string;
  /** 展示名称或触发命令。 */
  label: string;
  /** 可选命令说明文案。 */
  description?: string;
  /** 可选右侧快捷键提示。 */
  shortcut?: string;
  /** 选中后自动填入输入框的文本；未传时默认填入 label + 空格。 */
  insertText?: string;
}

export type PlanTaskState = 'todo' | 'running' | 'done' | 'error';

export function filterPromptCommands<T extends PromptCommandItem>(
  commands: readonly T[] | undefined,
  value: string,
): { active: boolean; query: string; items: readonly T[] } {
  if (!commands || commands.length === 0) return { active: false, query: '', items: [] };
  const trimmedStart = value.trimStart();
  if (!trimmedStart.startsWith('/') || /\s/.test(trimmedStart)) {
    return { active: false, query: '', items: [] };
  }
  const query = trimmedStart.slice(1).toLocaleLowerCase();
  const items = commands.filter(item => {
    if (!query) return true;
    const hay = `${item.id} ${item.label} ${item.description ?? ''}`.toLocaleLowerCase();
    return hay.includes(query);
  });
  return { active: true, query, items };
}

export function isNearScrollBottom(
  scrollTop: number,
  clientHeight: number,
  scrollHeight: number,
  threshold = 32,
): boolean {
  if (!Number.isFinite(scrollHeight) || !Number.isFinite(clientHeight)) return true;
  if (scrollHeight <= clientHeight + 1) return true;
  return scrollHeight - (scrollTop + clientHeight) <= Math.max(0, threshold);
}

export function summarizePlanTasks(tasks: readonly { status?: PlanTaskState }[]): {
  total: number;
  done: number;
  running: number;
  error: number;
} {
  let done = 0;
  let running = 0;
  let error = 0;
  for (const task of tasks) {
    if (task.status === 'done') done += 1;
    else if (task.status === 'running') running += 1;
    else if (task.status === 'error') error += 1;
  }
  return { total: tasks.length, done, running, error };
}

export function resolveVisiblePlanTasks<T>(
  tasks: readonly T[],
  maxVisible?: number,
  expanded = false,
): { visible: readonly T[]; collapsible: boolean; hiddenCount: number } {
  const limit = maxVisible !== undefined && Number.isFinite(maxVisible) ? Math.max(1, Math.floor(maxVisible)) : undefined;
  if (limit === undefined || tasks.length <= limit) {
    return { visible: tasks, collapsible: false, hiddenCount: 0 };
  }
  return {
    visible: expanded ? tasks : tasks.slice(0, limit),
    collapsible: true,
    hiddenCount: tasks.length - limit,
  };
}

export function stepPromptCommandIndex(
  current: number,
  total: number,
  key: string,
): number | null {
  if (total <= 0) return null;
  const safe = Math.min(Math.max(0, Math.floor(current)), total - 1);
  if (key === 'ArrowDown') return (safe + 1) % total;
  if (key === 'ArrowUp') return (safe - 1 + total) % total;
  if (key === 'Home') return 0;
  if (key === 'End') return total - 1;
  return null;
}

export function computeAutoTextareaHeight(
  scrollHeight: number,
  minHeight: number,
  maxHeight: number,
): { height: number; overflow: boolean } {
  const safeMin = Number.isFinite(minHeight) && minHeight > 0 ? minHeight : 28;
  const safeMax = Number.isFinite(maxHeight) && maxHeight >= safeMin ? maxHeight : safeMin;
  if (!Number.isFinite(scrollHeight) || scrollHeight <= 0) {
    return { height: safeMin, overflow: false };
  }
  const height = Math.min(Math.max(scrollHeight, safeMin), safeMax);
  return { height, overflow: scrollHeight > safeMax + 1 };
}

export interface ReasoningAutoOpenInput {
  prevStatus: 'thinking' | 'done';
  nextStatus: 'thinking' | 'done';
  prevHasError: boolean;
  hasError: boolean;
  userInteracted: boolean;
  controlled: boolean;
  collapseOnDone?: boolean;
  openOnError?: boolean;
}

export function resolveReasoningAutoOpen({
  prevStatus,
  nextStatus,
  prevHasError,
  hasError,
  userInteracted,
  controlled,
  collapseOnDone = true,
  openOnError = true,
}: ReasoningAutoOpenInput): boolean | null {
  if (controlled || userInteracted) return null;
  if (openOnError && !prevHasError && hasError) return true;
  if (collapseOnDone && prevStatus === 'thinking' && nextStatus === 'done' && !hasError) return false;
  if (prevStatus === 'done' && nextStatus === 'thinking') return true;
  return null;
}

export function formatElapsedDuration(elapsedMs: number): string {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return '0s';
  const totalSeconds = Math.floor(elapsedMs / 1000);
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes < 60) return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
  const hours = Math.floor(minutes / 60);
  const remMinutes = minutes % 60;
  return `${hours}h ${String(remMinutes).padStart(2, '0')}m`;
}
