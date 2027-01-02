import type { PlanCardStatus, PlanTask, PromptCommand, ReasoningStep } from '@radishintelligence/radish-ui-react';
import { componentCatalog, filterComponents, findComponent, type ComponentEntry } from './component-catalog';
import type { Locale } from './model';
import type { AccentPreset } from './ThemeStudio';

export interface AssistantActionSpec {
  type: 'theme' | 'navigate' | 'copy';
  theme?: 'light' | 'dark';
  accent?: AccentPreset;
  href?: string;
  code?: string;
}

export interface AssistantToolCallSpec {
  name: string;
  summary: string;
  duration: string;
  args: Record<string, unknown>;
  result: Record<string, unknown>;
}

export interface AssistantTurn {
  id: string;
  prompt: string;
  timestamp: string;
  reply: string;
  duration: string;
  reasoning: readonly ReasoningStep[];
  toolCall: AssistantToolCallSpec;
  matched: readonly ComponentEntry[];
  codeTitle: string;
  codeLanguage: string;
  code: string;
  isDiff?: boolean;
  plan?: {
    title: string;
    summary: string;
    status: PlanCardStatus;
    tasks: readonly PlanTask[];
    details: string;
    action?: AssistantActionSpec;
  };
}

export function buildPromptCommands(locale: Locale): readonly PromptCommand[] {
  const en = locale === 'en';
  return [
    {
      id: '/find',
      label: '/find',
      description: en ? 'Search shared components by keyword' : '按关键词检索并推荐共享组件',
      shortcut: '1',
      insertText: en ? '/find table' : '/find 表格',
    },
    {
      id: '/theme',
      label: '/theme',
      description: en ? 'Draft a theme & accent switch plan' : '生成明暗外观与主题主色切换计划',
      shortcut: '2',
      insertText: '/theme dark cobalt',
    },
    {
      id: '/diff',
      label: '/diff',
      description: en ? 'Preview a component refactor diff' : '查看组件微交互重构 Diff 变更',
      shortcut: '3',
      insertText: '/diff button',
    },
    {
      id: '/plan',
      label: '/plan',
      description: en ? 'Compose an approval workflow recipe' : '规划审批流与表单工作台组合方案',
      shortcut: '4',
      insertText: en ? '/plan approval dialog' : '/plan 搭建审批流',
    },
  ];
}

export function buildQuickPrompts(locale: Locale): readonly string[] {
  return locale === 'en'
    ? ['/find table filter', '/theme dark cobalt', '/diff button', '/plan approval workflow']
    : ['/find 表格与筛选', '/theme dark cobalt', '/diff button', '/plan 搭建审批流'];
}

function nowTime(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function pickComponents(ids: readonly string[]): ComponentEntry[] {
  return ids.map(id => findComponent(id)).filter((item): item is ComponentEntry => Boolean(item));
}

export function resolveAssistantTurn(rawPrompt: string, locale: Locale, id: string): AssistantTurn {
  const en = locale === 'en';
  const prompt = rawPrompt.trim();
  const lower = prompt.toLocaleLowerCase();
  const timestamp = nowTime();

  if (lower.startsWith('/theme') || /(暗色|深色|浅色|亮色|主题|cobalt|amber|slate|jade|dark|light)/.test(lower)) {
    const targetTheme: 'light' | 'dark' = /(light|浅色|亮色)/.test(lower) ? 'light' : 'dark';
    const targetAccent: AccentPreset = lower.includes('amber') || lower.includes('琥珀')
      ? 'amber'
      : lower.includes('slate') || lower.includes('石墨')
        ? 'slate'
        : lower.includes('jade') || lower.includes('翠绿')
          ? 'jade'
          : 'cobalt';
    const matched = pickComponents(['theme', 'config-provider', 'toggle-group', 'toast']);
    return {
      id,
      prompt,
      timestamp,
      duration: '0.4s',
      reply: en
        ? `Prepared a theme switch plan to ${targetTheme} / ${targetAccent}. Approve below to apply it live to this workspace.`
        : `已生成「${targetTheme === 'dark' ? '暗色' : '浅色'} · ${targetAccent}」主题切换计划，点击下方「批准执行」或按 ⌘↵ 即可实时生效。`,
      reasoning: [
        { id: 'r1', title: en ? 'Parse target appearance & accent tokens' : '解析目标外观与主题主轴 Token', detail: `theme=${targetTheme}, accent=${targetAccent}`, status: 'done' },
        { id: 'r2', title: en ? 'Verify WCAG 2.1 contrast pairs' : '核对 224 组 WCAG 2.1 明暗对比度', detail: en ? 'All semantic foreground/background tokens pass AA.' : '语义前背景色均已通过 AA 对比度校验。', status: 'done' },
      ],
      toolCall: {
        name: 'tokens.verify_contrast',
        summary: `${targetTheme} · ${targetAccent}`,
        duration: '0.2s',
        args: { theme: targetTheme, accent: targetAccent, level: 'WCAG-AA' },
        result: { checkedPairs: 224, passed: 224, failed: 0 },
      },
      matched,
      codeTitle: 'src/ThemeSetup.tsx',
      codeLanguage: 'tsx',
      code: `import { Theme, Button } from '@radishintelligence/radish-ui-react';

export function WorkspaceShell() {
  return (
    <Theme theme="${targetTheme}" accent="${targetAccent}" radius="md">
      <Button variant="primary">确认应用主题</Button>
    </Theme>
  );
}`,
      plan: {
        title: en ? `Switch workspace to ${targetTheme} · ${targetAccent}` : `切换工作区外观至 ${targetTheme === 'dark' ? '暗色' : '浅色'} · ${targetAccent}`,
        summary: en ? 'Applies immediately via <Theme> CSS variables with zero reload.' : '直接通过语义 Token 实时切换，无需刷新页面。',
        status: 'pending',
        tasks: [
          { id: 't1', label: en ? `Set data-rd-theme="${targetTheme}"` : `更新外观模式为 ${targetTheme}`, status: 'todo' },
          { id: 't2', label: en ? `Switch accent axis to ${targetAccent}` : `切换主题主轴为 ${targetAccent}`, status: 'todo' },
          { id: 't3', label: en ? 'Emit confirmation toast' : '弹出状态确认通知', status: 'todo' },
        ],
        details: en
          ? 'Updates document theme preference and accent token axis while keeping user resources intact.'
          : '仅更新当前会话的外观与主题色变量，不会影响已保存的本地资源与文档草稿。',
        action: { type: 'theme', theme: targetTheme, accent: targetAccent },
      },
    };
  }

  if (lower.startsWith('/diff') || /(diff|差异|重构|补丁|微交互)/.test(lower)) {
    const matched = pickComponents(['code-block', 'button', 'toast', 'plan-card']);
    return {
      id,
      prompt,
      timestamp,
      duration: '0.7s',
      reply: en
        ? 'Here is a proposed micro-interaction diff rendered with CodeBlock diff mode. Review additions/deletions on the canvas.'
        : '已生成组件微交互变更 Diff，右侧画布使用 CodeBlock 的 diff 模式直观标出增删行与统计。',
      reasoning: [
        { id: 'r1', title: en ? 'Inspect Button active press curve' : '检查 Button 按压阻尼与圆角规则', detail: 'packages/react/src/styles/base-forms.css', status: 'done' },
        { id: 'r2', title: en ? 'Build minimal diff patch' : '生成最小增量 Diff 补丁', detail: '+3 / -1 lines', status: 'done' },
      ],
      toolCall: {
        name: 'patch.preview_diff',
        summary: 'base-forms.css',
        duration: '0.3s',
        args: { file: 'packages/react/src/styles/base-forms.css', target: 'active-scale' },
        result: { additions: 3, deletions: 1, reducedMotionGuard: true },
      },
      matched,
      codeTitle: 'packages/react/src/styles/base-forms.css',
      codeLanguage: 'diff',
      isDiff: true,
      code: `--- a/packages/react/src/styles/base-forms.css
+++ b/packages/react/src/styles/base-forms.css
 .rd-button {
   border-radius: var(--rd-radius-button);
 }
-.rd-button:active:not(:disabled) { transform: scale(.975); }
+.rd-button:active:not(:disabled) { transform: scale(.985); }
+.rd-icon-button:active:not(:disabled) { transform: scale(.96); }
+.rd-card--interactive:active { transform: scale(.992); }`,
      plan: {
        title: en ? 'Inspect CodeBlock component docs' : '前往 CodeBlock 组件文档核对契约',
        summary: en ? 'Jump directly to the CodeBlock documentation page and interactive examples.' : '批准后将直接跳转至 CodeBlock 详情页查看完整 API 与演练场。',
        status: 'pending',
        tasks: [
          { id: 't1', label: en ? 'Review +3 / -1 diff hunk' : '核对 +3 / -1 变更行', status: 'done' },
          { id: 't2', label: en ? 'Open #/components/code-block' : '打开 #/components/code-block 详情页', status: 'todo' },
        ],
        details: en
          ? 'CodeBlock ships with zero highlighter dependencies and supports line numbers, folding, and copy feedback.'
          : 'CodeBlock 核心包零高亮器依赖，原生支持行号、折叠渐隐、Diff 统计与双层图标复制。',
        action: { type: 'navigate', href: '#/components/code-block' },
      },
    };
  }

  if (lower.startsWith('/plan') || /(审批|工作流|搭建|计划|向导|plan|workflow)/.test(lower)) {
    const matched = pickComponents(['plan-card', 'reasoning-steps', 'resizable', 'prompt-input', 'confirm-dialog']);
    return {
      id,
      prompt,
      timestamp,
      duration: '0.9s',
      reply: en
        ? 'Drafted a 5-step approval workflow recipe combining Resizable, Conversation, PlanCard, and ConfirmDialog.'
        : '已为你拆解出 5 步「人机协同审批工作台」组合方案，可直接展开待办步骤或复制右侧骨架代码。',
      reasoning: [
        { id: 'r1', title: en ? 'Select layout & AI primitives' : '匹配布局与 AI 交互原语', detail: 'Resizable + Conversation + PlanCard + PromptInput', status: 'done' },
        { id: 'r2', title: en ? 'Check DR-12 & single-primary-action rules' : '校验 DR-12 层级与单主操作约束', detail: en ? 'Keep one primary Approve CTA per card footer.' : '每张计划卡底栏仅保留 1 个主操作按钮。', status: 'done' },
        { id: 'r3', title: en ? 'Generate zero-runtime React snippet' : '生成零模型运行时耦合的组合代码', status: 'done' },
      ],
      toolCall: {
        name: 'catalog.compose_workflow',
        summary: 'ai-agent-workspace',
        duration: '0.4s',
        args: { pattern: 'ai-agent-workspace', rules: ['DR-02', 'DR-12'] },
        result: { primitives: ['Resizable', 'Conversation', 'ReasoningSteps', 'ToolCall', 'PlanCard', 'MessageActions'], steps: 5 },
      },
      matched,
      codeTitle: 'src/ApprovalWorkspace.tsx',
      codeLanguage: 'tsx',
      code: `import { Conversation, Message, PlanCard, PromptInput, Resizable } from '@radishintelligence/radish-ui-react';

export function ApprovalWorkspace() {
  return (
    <Resizable
      defaultSize={56}
      primary={
        <Conversation>
          <Message role="assistant" author="Radish 助手">
            <PlanCard title="发布前检查" status="pending" tasks={tasks} onApprove={handleApprove} />
          </Message>
        </Conversation>
      }
      secondary={<PreviewCanvas />}
    />
  );
}`,
      plan: {
        title: en ? 'Scaffold AI approval workflow' : '落地人机协同审批工作台',
        summary: en ? 'Includes 5 verifiable checkpoints across layout, accessibility, and keyboard flow.' : '覆盖分栏布局、思考折叠、键盘快捷键与状态通知 5 个检查点。',
        status: 'pending',
        tasks: [
          { id: 't1', label: en ? 'Split workspace with Resizable (56 / 44)' : '使用 Resizable 搭建 56 / 44 双栏画布', status: 'done' },
          { id: 't2', label: en ? 'Mount Conversation with smart auto-follow' : '挂载智能贴底滚动的 Conversation 容器', status: 'done' },
          { id: 't3', label: en ? 'Attach ReasoningSteps collapsible trace' : '接入可折叠的 ReasoningSteps 思考记录', status: 'todo' },
          { id: 't4', label: en ? 'Wire PlanCard ⌘↵ keyboard approval' : '绑定 PlanCard 的 ⌘↵ 快捷审批与加载态', status: 'todo' },
          { id: 't5', label: en ? 'Connect PromptInput / command menu' : '接入 PromptInput 的 / 快捷指令弹层', status: 'todo' },
        ],
        details: en
          ? 'All components stay strictly UI-only (props + callbacks) so any family Agent backend can plug in cleanly.'
          : '全部组件坚持纯 UI 协议（Props + Callback），未来 RadishFlow 等家族产品可直接接各自流式后端。',
        action: { type: 'copy' },
      },
    };
  }

  const query = prompt.replace(/^\/find\s*/i, '').trim();
  const rawMatches = query ? filterComponents(query) : componentCatalog;
  const matched = (rawMatches.length > 0 ? rawMatches : pickComponents(['data-table', 'prompt-input', 'code-block', 'resizable'])).slice(0, 4);
  const importNames = matched.map(item => item.name).join(', ');

  return {
    id,
    prompt,
    timestamp,
    duration: '0.5s',
    reply: en
      ? `Found ${rawMatches.length > 0 ? rawMatches.length : matched.length} relevant shared components for “${query || 'workspace'}”. Click any card on the right to open its full docs.`
      : `在站内 ${componentCatalog.length} 项共享目录中为「${query || '工作台'}」匹配到 ${rawMatches.length > 0 ? rawMatches.length : matched.length} 个相关组件，已在右侧画布列出推荐组合与导入代码。`,
    reasoning: [
      { id: 'r1', title: en ? 'Query local component catalog' : '检索站内共享组件目录', detail: `${componentCatalog.length} entries indexed`, status: 'done' },
      { id: 'r2', title: en ? 'Rank top matches by role & summary' : '按职责分组与中英摘要排序', detail: importNames, status: 'done' },
    ],
    toolCall: {
      name: 'catalog.search',
      summary: query || 'workspace',
      duration: '0.2s',
      args: { query: query || 'workspace', limit: 4 },
      result: { indexed: componentCatalog.length, matches: matched.map(item => item.id) },
    },
    matched,
    codeTitle: 'src/RecommendedImports.tsx',
    codeLanguage: 'tsx',
    code: `import { ${importNames} } from '@radishintelligence/radish-ui-react';
import '@radishintelligence/radish-ui-react/styles.css';

// ${en ? 'All components support light/dark themes, keyboard navigation, and React 19 SSR.' : '所有共享组件均原生支持明暗主题、键盘导航与 React 19 SSR。'}`,
  };
}
