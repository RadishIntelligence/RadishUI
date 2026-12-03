export type PatternId = 'resource-browser' | 'settings-form' | 'create-resource-dialog' | 'destructive-confirmation';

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
};

export function findPatternTitle(id: string) {
  return id in patternTitles ? patternTitles[id as PatternId] : undefined;
}
