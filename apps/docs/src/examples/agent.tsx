import { useState } from 'react';
import {
  Avatar, Button, Conversation, Message, PlanCard, PromptInput, ReasoningSteps,
  Tag, type PlanCardStatus, type PlanTask, type PromptCommand,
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
    <Message role="system">已连接本地组件目录（78 项）</Message>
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
};
