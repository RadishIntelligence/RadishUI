export type PatternId =
  | 'resource-browser'
  | 'settings-form'
  | 'create-resource-dialog'
  | 'destructive-confirmation'
  | 'async-state-recovery'
  | 'inline-draft-safeguard'
  | 'batch-table-actions'
  | 'multi-step-wizard'
  | 'ai-agent-workspace';

export interface PatternTitle {
  zh: string;
  en: string;
}

/** Kept separate from the full pattern catalog so the app shell can title pattern routes without pulling in every entry. */
export const patternTitles: Record<PatternId, PatternTitle> = {
  'resource-browser': { zh: '资源浏览', en: 'Resource browser' },
  'settings-form': { zh: '设置表单', en: 'Settings form' },
  'create-resource-dialog': { zh: '新建资源对话框', en: 'Create-resource dialog' },
  'destructive-confirmation': { zh: '破坏性确认', en: 'Destructive confirmation' },
  'async-state-recovery': { zh: '异步加载与异常恢复', en: 'Async loading & recovery' },
  'inline-draft-safeguard': { zh: '轻量确认与草稿保护', en: 'Inline safeguard & draft reset' },
  'batch-table-actions': { zh: '批量勾选与筛选操作栏', en: 'Batch table actions' },
  'multi-step-wizard': { zh: '多步表单向导', en: 'Multi-step wizard' },
  'ai-agent-workspace': { zh: 'AI 协同与审批工作台', en: 'AI agent workspace' },
};

export function findPatternTitle(id: string) {
  return id in patternTitles ? patternTitles[id as PatternId] : undefined;
}
