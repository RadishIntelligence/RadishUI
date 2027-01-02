import { useState } from 'react';
import {
  Avatar, Button, Conversation, Message, MessageActions, PlanCard, PromptInput, ReasoningSteps,
  Tag, ToolCall, ToolCallGroup, type MessageFeedbackValue, type PlanCardStatus, type PlanTask,
  type PromptCommand, type ToolCallStatus,
} from '@radishintelligence/radish-ui-react';
import { Sparkles } from 'lucide-react';
import type { PilotExample } from '../component-pilot-examples';

const demoCommands: readonly PromptCommand[] = [
  { id: '/find', label: '/find', description: '检索共享组件', shortcut: '1', insertText: '/find 表格' },
  { id: '/theme', label: '/theme', description: '生成主题切换计划', shortcut: '2', insertText: '/theme dark cobalt' },
  { id: '/diff', label: '/diff', description: '查看代码重构 Diff', shortcut: '3', insertText: '/diff button' },
];

function PromptInputPillExample() {
  const [value, setValue] = useState('');
  const [lastSubmitted, setLastSubmitted] = useState('');
  return <div className="doc-example-stack">
    <PromptInput
      variant="pill"
      value={value}
      onValueChange={setValue}
      onSubmit={text => { setLastSubmitted(text); setValue(''); }}
      commands={demoCommands}
      badge={<><Sparkles size={13} aria-hidden="true" /><span>组件助手</span></>}
      placeholder="输入指令或按 / 唤出快捷命令…"
    />
    {lastSubmitted && <span className="doc-example-note">最近提交：{lastSubmitted}</span>}
  </div>;
}

function PromptInputPanelExample() {
  const [value, setValue] = useState('');
  return <PromptInput
    variant="panel"
    value={value}
    onValueChange={setValue}
    onSubmit={() => setValue('')}
    commands={demoCommands}
    trailing={<><Tag>React 19</Tag><Tag>零外部依赖</Tag></>}
    placeholder="输入多行任务说明，Enter 提交、Shift+Enter 换行…"
  />;
}

function PromptInputStreamingExample() {
  const [streaming, setStreaming] = useState(true);
  return <div className="doc-example-stack">
    <PromptInput
      variant="pill"
      streaming={streaming}
      onStop={() => setStreaming(false)}
      badge={<span>执行中</span>}
      placeholder={streaming ? '正在生成响应，点击右侧停止…' : '已停止生成，可继续输入…'}
    />
    {!streaming && <div className="doc-example-row">
      <Button size="sm" variant="secondary" onClick={() => setStreaming(true)}>恢复生成态</Button>
    </div>}
  </div>;
}

function ConversationBasicExample() {
  return <Conversation style={{ height: 220 }} label="基础对话示例">
    <Message role="system">已连接本地组件目录（80 项）</Message>
    <Message role="user" timestamp="19:10"><p>推荐一个带筛选和分页的资源列表组合。</p></Message>
    <Message role="assistant" author="Radish 助手" avatar={<Avatar size="sm" name="R" />} timestamp="19:10">
      <p>建议组合 DataTable、Input、Select、Pagination 与 Drawer，窄屏自动切为卡片与抽屉详情。</p>
    </Message>
  </Conversation>;
}

function ConversationStreamingExample() {
  const [messages, setMessages] = useState<readonly string[]>(['已读取 tokens.json 与 224 组 WCAG 对比度。']);
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <Button size="sm" variant="secondary" onClick={() => setMessages(prev => [...prev, `新增第 ${prev.length + 1} 条流式进度记录，保持智能贴底。`])}>
        追加消息
      </Button>
    </div>
    <Conversation style={{ height: 180 }} label="流式对话示例">
      {messages.map((text, index) => <Message
        key={index}
        role="assistant"
        author="Radish 助手"
        streaming={index === messages.length - 1}>
        <p>{text}</p>
      </Message>)}
    </Conversation>
  </div>;
}

function ConversationEmptyExample() {
  return <Conversation
    style={{ height: 160 }}
    empty={<span className="doc-example-note">尚无消息，输入第一条指令开始演示。</span>}>
    {null}
  </Conversation>;
}

function ReasoningDoneExample() {
  return <ReasoningSteps
    status="done"
    summary="已思考并匹配目录"
    duration="0.8s"
    steps={[
      { id: '1', title: '扫描 component-catalog.ts', detail: '命中 DataTable、Pagination、Drawer', status: 'done' },
      { id: '2', title: '校验 DR-15 单屏与窄屏约束', detail: '窄屏将侧栏详情转为 Drawer', status: 'done' },
    ]}
  />;
}

function ReasoningThinkingExample() {
  return <ReasoningSteps
    status="thinking"
    summary="正在分析组件依赖与状态…"
    steps={[
      { id: '1', title: '解析语义 Token 与明暗映射', status: 'done' },
      { id: '2', title: '校验 WCAG 2.1 AA 对比度', detail: '正在核对 224 组配色对', status: 'running' },
      { id: '3', title: '生成最小增量代码补丁', status: 'pending' },
    ]}
  />;
}

function ReasoningControlledExample() {
  const [open, setOpen] = useState(true);
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <Button size="sm" variant="secondary" onClick={() => setOpen(prev => !prev)}>{open ? '收起步骤' : '展开步骤'}</Button>
    </div>
    <ReasoningSteps
      open={open}
      onOpenChange={setOpen}
      status="done"
      summary="工具执行记录"
      duration="1.4s"
      steps={[
        { id: '1', title: '读取包导出清单', status: 'done' },
        { id: '2', title: '检查历史异常边界', detail: '发现 1 条已忽略的旧属性', status: 'error' },
      ]}
    />
  </div>;
}

function PlanCardApprovalExample() {
  const [status, setStatus] = useState<PlanCardStatus>('pending');
  const [tasks, setTasks] = useState<readonly PlanTask[]>([
    { id: '1', label: '核对 224 组语义 Token 对比度', status: 'done' },
    { id: '2', label: '切换工作区外观至暗色钴蓝', status: 'todo' },
    { id: '3', label: '弹出状态确认通知', status: 'todo' },
  ]);
  const approve = () => {
    setStatus('done');
    setTasks(prev => prev.map(item => ({ ...item, status: 'done' })));
  };
  return <div className="doc-example-stack">
    <PlanCard
      title="切换工作区外观至暗色 · cobalt"
      summary="聚焦卡片后按 ⌘↵ 或点击按钮即可批准执行。"
      status={status}
      tasks={tasks}
      details="仅更新当前会话的外观与主题色变量，不改动已保存的本地资源。"
      onApprove={approve}
      onReject={() => setStatus('rejected')}
    />
    {status !== 'pending' && <div className="doc-example-row">
      <Button size="sm" variant="ghost" onClick={() => {
        setStatus('pending');
        setTasks([
          { id: '1', label: '核对 224 组语义 Token 对比度', status: 'done' },
          { id: '2', label: '切换工作区外观至暗色钴蓝', status: 'todo' },
          { id: '3', label: '弹出状态确认通知', status: 'todo' },
        ]);
      }}>重置状态</Button>
    </div>}
  </div>;
}

function PlanCardCollapsibleExample() {
  return <PlanCard
    title="搭建 AI 协同审批工作台"
    status="running"
    maxVisibleTasks={3}
    tasks={[
      { id: '1', label: '配置 Resizable 56 / 44 双栏画布', status: 'done' },
      { id: '2', label: '挂载智能贴底 Conversation', status: 'done' },
      { id: '3', label: '接入 ReasoningSteps 思考过程', status: 'running' },
      { id: '4', label: '绑定 PlanCard 审批快捷键', status: 'todo' },
      { id: '5', label: '补齐 Playwright 交互回归', status: 'todo' },
    ]}
  />;
}

function PlanCardDoneExample() {
  return <PlanCard
    title="发布前静态契约核对"
    status="done"
    tasks={[
      { id: '1', label: '校验组件目录与 llms.txt 同步', status: 'done' },
      { id: '2', label: '通过 Node SSR 烟雾测试', status: 'done' },
    ]}
  />;
}

function ToolCallJsonExample() {
  return <ToolCall
    name="catalog.search"
    summary="table + filter"
    status="success"
    duration="0.2s"
    defaultOpen
    args={{ query: 'table filter', limit: 4, includePreview: false }}
    result={{
      indexed: 80,
      matches: ['data-table', 'input', 'select', 'pagination'],
      rules: ['DR-15', 'DR-17'],
    }}
  />;
}

function ToolCallRetryExample() {
  const [status, setStatus] = useState<ToolCallStatus>('error');
  const retry = () => {
    setStatus('running');
    window.setTimeout(() => setStatus('success'), 600);
  };
  return <div className="doc-example-stack">
    <ToolCall
      name="tokens.verify_contrast"
      summary="dark · cobalt"
      status={status}
      duration={status === 'success' ? '0.6s' : undefined}
      args={{ theme: 'dark', accent: 'cobalt', level: 'WCAG-AA' }}
      result={status === 'success' ? { checkedPairs: 224, passed: 224 } : undefined}
      error={status === 'error' ? '对比度校验超时，请点击重试。' : undefined}
      onRetry={retry}
    />
    {status === 'success' && <div className="doc-example-row">
      <Button size="sm" variant="ghost" onClick={() => setStatus('error')}>重现失败态</Button>
    </div>}
  </div>;
}

function ToolCallGroupExample() {
  return <ToolCallGroup duration="0.7s" defaultOpen>
    <ToolCall
      name="catalog.search"
      summary="approval workflow"
      status="success"
      duration="0.2s"
      args={{ query: 'approval' }}
      result={{ count: 4 }}
    />
    <ToolCall
      name="patch.preview_diff"
      summary="base-forms.css"
      status="success"
      duration="0.5s"
      args={{ file: 'base-forms.css' }}
      result={{ additions: 3, deletions: 1 }}
    />
  </ToolCallGroup>;
}

function MessageActionsBasicExample() {
  const [regenerating, setRegenerating] = useState(false);
  const [feedback, setFeedback] = useState<MessageFeedbackValue>(null);
  return <MessageActions
    copyText="建议组合 DataTable、Input、Select 与 Drawer。"
    regenerating={regenerating}
    onRegenerate={() => {
      setRegenerating(true);
      window.setTimeout(() => setRegenerating(false), 700);
    }}
    feedback={feedback}
    onFeedback={value => setFeedback(value)}
  />;
}

function MessageActionsVersionsExample() {
  const [version, setVersion] = useState(2);
  const [lastReason, setLastReason] = useState('');
  const drafts = [
    '版本 1：直接使用 Table 展示基础列表。',
    '版本 2：组合 DataTable、Input 与 Drawer 兼顾桌面与窄屏。',
    '版本 3：进一步加入 Pagination 与 URL 筛选同步。',
  ];
  return <div className="doc-example-stack">
    <p className="doc-example-note">{drafts[version - 1]}</p>
    <MessageActions
      copyText={drafts[version - 1]}
      version={version}
      versionCount={drafts.length}
      onVersionChange={setVersion}
      onFeedback={(_value, reason) => { if (reason) setLastReason(reason); }}
      feedbackReasons={['内容不准确', '偏离指令', '篇幅过长']}
    />
    {lastReason && <span className="doc-example-note">已记录原因：{lastReason}</span>}
  </div>;
}

function MessageActionsQuietExample() {
  return <Message
    role="assistant"
    author="Radish 助手"
    actions={<MessageActions
      quiet
      copyText="悬停或键盘聚焦此消息时显示完整操作栏。"
      onFeedback={() => {}}
      extra={<Button size="sm" variant="ghost">在画布查看</Button>}
    />}>
    <p>桌面端平时保持克制静默，悬停消息或聚焦进入时显现操作栏；触屏设备始终清晰可见。</p>
  </Message>;
}

export const agentExamples: Record<string, readonly PilotExample[]> = {
  'prompt-input': [
    {
      id: 'pill',
      title: '胶囊底栏与 / 快捷命令',
      titleEn: 'Pill dock and / slash commands',
      description: '呼应工作台底部悬浮胶囊形态，前置柔和助手徽章，输入 / 即可键盘选择快捷命令。',
      descriptionEn: 'Floating pill bar with a leading assistant badge and keyboard-navigable / slash command menu.',
      code: `<PromptInput
  variant="pill"
  value={value}
  onValueChange={setValue}
  onSubmit={handleSubmit}
  commands={commands}
  badge={<span>组件助手</span>}
/>`,
      preview: <PromptInputPillExample />,
    },
    {
      id: 'panel',
      title: '多行面板与底部工具插槽',
      titleEn: 'Multiline panel with footer slots',
      description: 'variant="panel" 提供多行输入区与独立底栏插槽，Enter 提交、Shift+Enter 换行。',
      descriptionEn: 'variant="panel" renders a multiline composer with footer slots; Enter submits and Shift+Enter inserts a newline.',
      code: `<PromptInput
  variant="panel"
  value={value}
  onValueChange={setValue}
  onSubmit={handleSubmit}
  trailing={<Tag>React 19</Tag>}
/>`,
      preview: <PromptInputPanelExample />,
    },
    {
      id: 'streaming',
      title: '流式生成与停止态切换',
      titleEn: 'Streaming and stop state',
      description: 'streaming 为 true 时发送按钮自动切换为停止按钮，点击触发 onStop。',
      descriptionEn: 'Switches the submit action into a stop button while streaming is active.',
      code: `<PromptInput
  variant="pill"
  streaming={streaming}
  onStop={() => setStreaming(false)}
/>`,
      preview: <PromptInputStreamingExample />,
    },
  ],
  conversation: [
    {
      id: 'basic',
      title: '三类角色消息流',
      titleEn: 'User, assistant, and system messages',
      description: '区分用户胶囊、助手通栏与系统轻量提示，支持头像、作者与等宽时间戳。',
      descriptionEn: 'Distinguishes user pills, assistant blocks, and system notices with avatars and tabular timestamps.',
      code: `<Conversation style={{ height: 220 }}>
  <Message role="system">已连接本地目录</Message>
  <Message role="user" timestamp="19:10"><p>推荐筛选列表组合。</p></Message>
  <Message role="assistant" author="Radish 助手"><p>建议使用 DataTable 与 Drawer。</p></Message>
</Conversation>`,
      preview: <ConversationBasicExample />,
    },
    {
      id: 'streaming',
      title: '流式追加与智能贴底',
      titleEn: 'Streaming append and smart follow',
      description: '位于底部附近时新消息自动跟随，用户上翻浏览历史时暂停抢滚并浮现回到底部按钮。',
      descriptionEn: 'Auto-scrolls when pinned near the bottom, and shows a jump button when scrolled up.',
      code: `<Conversation autoFollow style={{ height: 180 }}>
  <Message role="assistant" streaming><p>正在同步目录…</p></Message>
</Conversation>`,
      preview: <ConversationStreamingExample />,
    },
    {
      id: 'empty',
      title: '空会话占位',
      titleEn: 'Empty conversation state',
      description: '尚无消息时通过 empty 插槽呈现清晰引导，不绘制空列表框架。',
      descriptionEn: 'Renders the empty slot cleanly before any messages arrive.',
      code: `<Conversation empty={<span>输入第一条指令开始演示。</span>}>
  {null}
</Conversation>`,
      preview: <ConversationEmptyExample />,
    },
  ],
  'reasoning-steps': [
    {
      id: 'done',
      title: '完成态紧凑折叠头',
      titleEn: 'Collapsed summary when done',
      description: 'status="done" 默认收敛为紧凑耗时胶囊，点击即可展开查看推理与工具步骤明细。',
      descriptionEn: 'Defaults to a compact timed pill when done, expanding on click to inspect step details.',
      code: `<ReasoningSteps
  status="done"
  summary="已思考并匹配目录"
  duration="0.8s"
  steps={steps}
/>`,
      preview: <ReasoningDoneExample />,
    },
    {
      id: 'thinking',
      title: '进行态微光脉冲与步骤追踪',
      titleEn: 'Thinking shimmer and live steps',
      description: 'status="thinking" 默认展开并在标题呈现克制微光扫过（减少动效模式自动静止）。',
      descriptionEn: 'Expands by default while thinking with a restrained title shimmer that respects reduced motion.',
      code: `<ReasoningSteps
  status="thinking"
  summary="正在分析组件依赖与状态…"
  steps={steps}
/>`,
      preview: <ReasoningThinkingExample />,
    },
    {
      id: 'controlled',
      title: '受控展开与异常步骤标记',
      titleEn: 'Controlled open and error step',
      description: '通过 open / onOpenChange 受控管理折叠状态，单个步骤支持 done / running / error 语义。',
      descriptionEn: 'Supports controlled open state and per-step done, running, or error indicators.',
      code: `<ReasoningSteps
  open={open}
  onOpenChange={setOpen}
  summary="工具执行记录"
  steps={steps}
/>`,
      preview: <ReasoningControlledExample />,
    },
  ],
  'plan-card': [
    {
      id: 'approval',
      title: '待审批计划与 ⌘↵ 快捷确认',
      titleEn: 'Pending approval and ⌘↵ shortcut',
      description: '遵循 DR-12 主标题居左 + 状态居右与单主操作约束，聚焦卡片支持 Cmd / Ctrl + Enter 快速批准。',
      descriptionEn: 'Follows DR-12 header hierarchy and single primary action; supports Cmd/Ctrl+Enter approval when focused.',
      code: `<PlanCard
  title="切换工作区外观至暗色 · cobalt"
  status="pending"
  tasks={tasks}
  details="仅更新当前会话主题变量。"
  onApprove={handleApprove}
  onReject={handleReject}
/>`,
      preview: <PlanCardApprovalExample />,
    },
    {
      id: 'collapsible',
      title: '嵌套待办清单与超出折叠',
      titleEn: 'Collapsible task checklist',
      description: '任务超过 maxVisibleTasks 时自动折叠并提示剩余条数，点击原地展开。',
      descriptionEn: 'Folds checklists beyond maxVisibleTasks with an inline expand toggle.',
      code: `<PlanCard
  title="搭建 AI 协同审批工作台"
  status="running"
  maxVisibleTasks={3}
  tasks={fiveTasks}
/>`,
      preview: <PlanCardCollapsibleExample />,
    },
    {
      id: 'done',
      title: '已完成只读摘要态',
      titleEn: 'Completed read-only summary',
      description: 'status="done" 收起审批按钮并保留等宽完成进度计数，便于留在对话历史中回溯。',
      descriptionEn: 'Hides approval buttons once done while preserving tabular progress counts in chat history.',
      code: `<PlanCard
  title="发布前静态契约核对"
  status="done"
  tasks={completedTasks}
/>`,
      preview: <PlanCardDoneExample />,
    },
  ],
  'tool-call': [
    {
      id: 'json',
      title: '格式化参数、结果与一键复制',
      titleEn: 'Formatted JSON args, result, and copy',
      description: '自动美化对象或 JSON 字符串，参数与结果各自配备双层图标复制与超长行数折叠。',
      descriptionEn: 'Pretty-prints object or JSON payloads with per-section copy buttons and automatic line folding.',
      code: `<ToolCall
  name="catalog.search"
  summary="table + filter"
  status="success"
  duration="0.2s"
  args={{ query: 'table filter', limit: 4 }}
  result={{ indexed: 80, matches: ['data-table', 'select'] }}
/>`,
      preview: <ToolCallJsonExample />,
    },
    {
      id: 'retry',
      title: '报错自动展开与原地重试',
      titleEn: 'Error auto-expand and retry',
      description: 'status="error" 默认自动展开露出失败原因与重试按钮，触发重试进入 running 后自动收敛。',
      descriptionEn: 'Automatically expands on error to surface failure details and retry, collapsing back once retrying.',
      code: `<ToolCall
  name="tokens.verify_contrast"
  status={status}
  error="对比度校验超时，请点击重试。"
  onRetry={handleRetry}
/>`,
      preview: <ToolCallRetryExample />,
    },
    {
      id: 'group',
      title: 'ToolCallGroup 多调用聚合',
      titleEn: 'ToolCallGroup multi-call aggregation',
      description: '将同轮多次工具调用收纳为单行摘要胶囊，运行态带微光扫过、完成后显示调用总数。',
      descriptionEn: 'Aggregates multiple tool calls under one timed summary pill with shimmer feedback while running.',
      code: `<ToolCallGroup duration="0.7s">
  <ToolCall name="catalog.search" status="success" duration="0.2s" />
  <ToolCall name="patch.preview_diff" status="success" duration="0.5s" />
</ToolCallGroup>`,
      preview: <ToolCallGroupExample />,
    },
  ],
  'message-actions': [
    {
      id: 'basic',
      title: '复制、重新生成与正负反馈',
      titleEn: 'Copy, regenerate, and feedback',
      description: '复制按钮内置双层图标叠化反馈，重新生成支持旋转加载防重入，赞/踩维护 aria-pressed。',
      descriptionEn: 'Combines icon-swap copy feedback, spinning regenerate guard, and aria-pressed thumbs buttons.',
      code: `<MessageActions
  copyText={reply}
  regenerating={regenerating}
  onRegenerate={handleRegenerate}
  feedback={feedback}
  onFeedback={setFeedback}
/>`,
      preview: <MessageActionsBasicExample />,
    },
    {
      id: 'versions',
      title: '版本切换与点踩原因胶囊',
      titleEn: 'Version switcher and feedback reasons',
      description: '传入 versionCount >= 2 自动呈现等宽版本切换器，点踩后平滑展开原因胶囊且支持 Esc 回焦。',
      descriptionEn: 'Displays a tabular version switcher when versionCount >= 2 and expands reason pills on thumbs down.',
      code: `<MessageActions
  copyText={draft}
  version={version}
  versionCount={3}
  onVersionChange={setVersion}
  onFeedback={handleFeedback}
  feedbackReasons={['内容不准确', '偏离指令', '篇幅过长']}
/>`,
      preview: <MessageActionsVersionsExample />,
    },
    {
      id: 'quiet',
      title: '桌面静默与触屏常显策略',
      titleEn: 'Quiet on desktop, visible on touch',
      description: '搭配 Message 使用 quiet 模式平时保持视觉克制，悬停或聚焦立即全显，触屏设备始终可见。',
      descriptionEn: 'Pairs with Message in quiet mode for calm desktop threads while remaining fully visible on touch.',
      code: `<Message
  role="assistant"
  actions={<MessageActions quiet copyText={reply} extra={<Button size="sm" variant="ghost">在画布查看</Button>} />}
>
  <p>{reply}</p>
</Message>`,
      preview: <MessageActionsQuietExample />,
    },
  ],
};
