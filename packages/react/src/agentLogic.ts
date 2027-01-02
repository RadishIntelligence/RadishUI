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
