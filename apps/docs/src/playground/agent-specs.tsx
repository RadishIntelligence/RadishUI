import { useState } from 'react';
import {
  Avatar,
  Button,
  Conversation,
  Message,
  MessageActions,
  PlanCard,
  PromptInput,
  ReasoningSteps,
  Tag,
  ToolCall,
  type MessageFeedbackValue,
  type MessageStatus,
  type PlanCardRisk,
  type PlanCardStatus,
  type PromptCommand,
  type PromptInputVariant,
  type PromptMenuPlacement,
  type ToolCallStatus,
} from '@radishintelligence/radish-ui-react';
import type { Locale } from '../model';
import { propsToJsx, type PlaygroundSpec, type PlaygroundState } from './types';

const playgroundCommands: readonly PromptCommand[] = [
  { id: '/find', label: '/find', description: '检索共享组件', insertText: '/find 表格' },
  { id: '/theme', label: '/theme', description: '切换主题主色', insertText: '/theme dark cobalt' },
  { id: '/diff', label: '/diff', description: '查看代码变更', insertText: '/diff button' },
];

function PromptInputStage({ state, locale }: { state: PlaygroundState; locale: Locale }) {
  const [value, setValue] = useState('');
  return <div style={{ width: '100%', maxWidth: 460 }}>
    <PromptInput
      variant={state.variant as PromptInputVariant}
      menuPlacement={state.menuPlacement as PromptMenuPlacement}
      streaming={Boolean(state.streaming)}
      disabled={Boolean(state.disabled)}
      commands={Boolean(state.withCommands) ? playgroundCommands : undefined}
      attachments={Boolean(state.showAttachments) ? <Tag>tokens.json</Tag> : undefined}
      badge={Boolean(state.showBadge) ? <span>{locale === 'en' ? 'Assistant' : '组件助手'}</span> : undefined}
      value={value}
      onValueChange={setValue}
      onSubmit={() => setValue('')}
      placeholder={locale === 'en' ? 'Type / for commands…' : '输入 / 体验快捷命令…'}
    />
  </div>;
}

function MessageActionsStage({ state, locale }: { state: PlaygroundState; locale: Locale }) {
  const [version, setVersion] = useState(2);
  const [feedback, setFeedback] = useState<MessageFeedbackValue>(null);
  return <MessageActions
    copyText={locale === 'en' ? 'Sample assistant reply' : '示例助手回复文本'}
    regenerating={Boolean(state.regenerating)}
    onRegenerate={() => {}}
    quiet={Boolean(state.quiet)}
    version={Boolean(state.showVersions) ? version : undefined}
    versionCount={Boolean(state.showVersions) ? 3 : undefined}
    onVersionChange={setVersion}
    feedback={feedback}
    onFeedback={val => setFeedback(val)}
    feedbackReasons={Boolean(state.withReasons)
      ? (locale === 'en' ? ['Inaccurate', 'Too verbose', 'Off-topic'] : ['内容不准确', '篇幅过长', '偏离指令'])
      : undefined}
  />;
}

export const agentPlaygrounds: Record<string, PlaygroundSpec> = {
  'prompt-input': {
    defaults: { variant: 'pill', menuPlacement: 'top', showBadge: true, showAttachments: false, withCommands: true, streaming: false, disabled: false },
    controls: [
      {
        key: 'variant', kind: 'select', zh: '形态', en: 'Variant',
        options: [{ value: 'pill', label: 'pill' }, { value: 'panel', label: 'panel' }],
      },
      {
        key: 'menuPlacement', kind: 'select', zh: '命令菜单方向', en: 'Menu placement',
        options: [{ value: 'top', label: 'top' }, { value: 'bottom', label: 'bottom' }],
      },
      { key: 'showBadge', kind: 'boolean', zh: '前置助手徽章', en: 'Leading badge' },
      { key: 'showAttachments', kind: 'boolean', zh: '上下文附件槽', en: 'Attachments' },
      { key: 'withCommands', kind: 'boolean', zh: '启用 / 命令', en: 'Slash commands' },
      { key: 'streaming', kind: 'boolean', zh: '流式生成态', en: 'Streaming' },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
    ],
    render: (state, _setState, locale) => <PromptInputStage state={state} locale={locale} />,
    formatCode: state => {
      const attrs = propsToJsx([
        ['variant', String(state.variant), 'pill'],
        ['menuPlacement', String(state.menuPlacement), 'top'],
        ['streaming', Boolean(state.streaming), false],
        ['disabled', Boolean(state.disabled), false],
      ]);
      const badgeAttr = Boolean(state.showBadge) ? ' badge={<span>组件助手</span>}' : '';
      const attAttr = Boolean(state.showAttachments) ? ' attachments={<Tag>tokens.json</Tag>}' : '';
      const cmdAttr = Boolean(state.withCommands) ? ' commands={commands}' : '';
      return `<PromptInput${attrs}${badgeAttr}${attAttr}${cmdAttr} onSubmit={handleSubmit} />`;
    },
  },
  conversation: {
    defaults: { autoFollow: true, streaming: false, status: 'default', quietActions: false, showSystem: true },
    controls: [
      { key: 'autoFollow', kind: 'boolean', zh: '智能贴底', en: 'Auto follow' },
      { key: 'streaming', kind: 'boolean', zh: '末条流式态', en: 'Streaming tail' },
      {
        key: 'status', kind: 'select', zh: '消息状态', en: 'Message status',
        options: [{ value: 'default', label: 'default' }, { value: 'error', label: 'error' }],
      },
      { key: 'quietActions', kind: 'boolean', zh: '静默操作区', en: 'Quiet actions' },
      { key: 'showSystem', kind: 'boolean', zh: '显示系统消息', en: 'System notice' },
    ],
    render: (state, _setState, locale) => <div style={{ width: '100%', maxWidth: 460 }}>
      <Conversation autoFollow={Boolean(state.autoFollow)} style={{ height: 196 }}>
        {Boolean(state.showSystem) && <Message role="system">{locale === 'en' ? 'Connected to local catalog' : '已连接站内目录'}</Message>}
        <Message role="user" timestamp="19:15"><p>{locale === 'en' ? 'Suggest a filterable table recipe.' : '推荐带筛选的表格组合。'}</p></Message>
        <Message
          role="assistant"
          author={locale === 'en' ? 'Radish Assistant' : 'Radish 助手'}
          avatar={<Avatar size="sm" name="R" />}
          status={state.status as MessageStatus}
          quietActions={Boolean(state.quietActions)}
          actions={<Button size="sm" variant="ghost">{locale === 'en' ? 'Retry' : '重新生成'}</Button>}
          streaming={Boolean(state.streaming)}>
          <p>{state.status === 'error'
            ? (locale === 'en' ? 'Catalog query timed out. Retry to resume.' : '目录检索超时，请点击重试继续。')
            : (locale === 'en' ? 'Combine DataTable, Input, Select, Pagination, and Drawer.' : '建议组合 DataTable、Input、Select、Pagination 与 Drawer。')}</p>
        </Message>
      </Conversation>
    </div>,
    formatCode: state => {
      const convAttrs = propsToJsx([['autoFollow', Boolean(state.autoFollow), true]]);
      const msgAttrs = propsToJsx([
        ['status', String(state.status), 'default'],
        ['quietActions', Boolean(state.quietActions), false],
        ['streaming', Boolean(state.streaming), false],
      ]);
      return `<Conversation${convAttrs}>\n  <Message role="assistant"${msgAttrs}>建议组合 DataTable 与 Drawer。</Message>\n</Conversation>`;
    },
  },
  'reasoning-steps': {
    defaults: { status: 'done', showDuration: true, showMeta: true, open: true },
    controls: [
      {
        key: 'status', kind: 'select', zh: '阶段状态', en: 'Status',
        options: [{ value: 'done', label: 'done' }, { value: 'thinking', label: 'thinking' }],
      },
      { key: 'showDuration', kind: 'boolean', zh: '显示耗时', en: 'Show duration' },
      { key: 'showMeta', kind: 'boolean', zh: '显示工具标签', en: 'Step tool meta' },
      { key: 'open', kind: 'boolean', zh: '展开步骤', en: 'Expanded' },
    ],
    render: (state, setState, locale) => <div style={{ width: '100%', maxWidth: 440 }}>
      <ReasoningSteps
        status={state.status as 'thinking' | 'done'}
        open={Boolean(state.open)}
        onOpenChange={next => setState({ open: next })}
        summary={state.status === 'thinking'
          ? (locale === 'en' ? 'Analyzing catalog tokens…' : '正在分析目录与语义 Token…')
          : (locale === 'en' ? 'Thought process' : '已完成思考')}
        duration={Boolean(state.showDuration) ? '0.8s' : undefined}
        steps={[
          {
            id: '1',
            title: locale === 'en' ? 'Query component catalog' : '检索组件目录',
            meta: Boolean(state.showMeta) ? 'catalog.search' : undefined,
            duration: Boolean(state.showDuration) ? '0.3s' : undefined,
            status: 'done',
          },
          {
            id: '2',
            title: locale === 'en' ? 'Verify WCAG contrast' : '核对 WCAG 对比度',
            meta: Boolean(state.showMeta) ? 'tokens.audit' : undefined,
            duration: Boolean(state.showDuration) ? '0.5s' : undefined,
            status: state.status === 'thinking' ? 'running' : 'done',
          },
        ]}
      />
    </div>,
    formatCode: state => {
      const attrs = propsToJsx([
        ['status', String(state.status), 'done'],
        ['duration', Boolean(state.showDuration) ? '0.8s' : undefined],
      ]);
      return `<ReasoningSteps${attrs} steps={steps} />`;
    },
  },
  'plan-card': {
    defaults: { status: 'pending', risk: 'none', showDetails: true, loading: false },
    controls: [
      {
        key: 'status', kind: 'select', zh: '计划状态', en: 'Status',
        options: ['pending', 'running', 'done', 'rejected'].map(v => ({ value: v, label: v })),
      },
      {
        key: 'risk', kind: 'select', zh: '风险等级', en: 'Risk level',
        options: ['none', 'low', 'medium', 'high'].map(v => ({ value: v, label: v })),
      },
      { key: 'showDetails', kind: 'boolean', zh: '包含详情区', en: 'Include details' },
      { key: 'loading', kind: 'boolean', zh: '审批加载态', en: 'Approve loading' },
    ],
    render: (state, setState, locale) => {
      const risk = state.risk === 'none' ? undefined : (state.risk as PlanCardRisk);
      return <div style={{ width: '100%', maxWidth: 460 }}>
        <PlanCard
          title={locale === 'en' ? 'Switch theme to dark · cobalt' : '切换工作区至暗色 · cobalt'}
          summary={locale === 'en' ? 'Applies via semantic CSS variables.' : '通过语义 Token 实时生效。'}
          status={state.status as PlanCardStatus}
          risk={risk}
          loading={Boolean(state.loading)}
          details={Boolean(state.showDetails) ? (locale === 'en' ? 'Only updates appearance tokens without touching local data.' : '仅切换外观与主题色变量，不影响本地草稿。') : undefined}
          tasks={[
            { id: '1', label: locale === 'en' ? 'Check WCAG contrast pairs' : '核对 224 组明暗对比度', status: 'done' },
            { id: '2', label: locale === 'en' ? 'Apply cobalt accent' : '应用钴蓝主题主轴', status: state.status === 'done' ? 'done' : 'todo' },
          ]}
          onApprove={() => setState({ status: 'done' })}
          onReject={() => setState({ status: 'rejected' })}
        />
      </div>;
    },
    formatCode: state => {
      const attrs = propsToJsx([
        ['title', '切换工作区至暗色 · cobalt'],
        ['status', String(state.status), 'pending'],
        ['risk', state.risk === 'none' ? undefined : String(state.risk)],
        ['loading', Boolean(state.loading), false],
      ]);
      return `<PlanCard${attrs} tasks={tasks} onApprove={handleApprove} />`;
    },
  },
  'tool-call': {
    defaults: { status: 'success', open: true, showResult: true, maxLines: 6 },
    controls: [
      {
        key: 'status', kind: 'select', zh: '调用状态', en: 'Status',
        options: ['running', 'success', 'error'].map(v => ({ value: v, label: v })),
      },
      { key: 'open', kind: 'boolean', zh: '展开详情', en: 'Expanded' },
      { key: 'showResult', kind: 'boolean', zh: '包含返回结果', en: 'Include result' },
      { key: 'maxLines', kind: 'number', zh: '最大折叠行数', en: 'Max lines', min: 3, max: 12, step: 1 },
    ],
    render: (state, setState, locale) => <div style={{ width: '100%', maxWidth: 460 }}>
      <ToolCall
        name="catalog.search"
        summary={locale === 'en' ? 'table + filter' : '表格与筛选'}
        status={state.status as ToolCallStatus}
        duration={state.status === 'running' ? undefined : '0.3s'}
        open={Boolean(state.open)}
        onOpenChange={next => setState({ open: next })}
        maxLines={Number(state.maxLines)}
        args={{ query: 'table filter', limit: 4, includePreview: false }}
        result={Boolean(state.showResult) && state.status !== 'running'
          ? { indexed: 80, matches: ['data-table', 'input', 'select', 'pagination'], rules: ['DR-15', 'DR-17'] }
          : undefined}
        error={state.status === 'error'
          ? (locale === 'en' ? 'Catalog query timed out.' : '目录检索超时，请点击重试。')
          : undefined}
        onRetry={() => setState({ status: 'success' })}
      />
    </div>,
    formatCode: state => {
      const attrs = propsToJsx([
        ['name', 'catalog.search'],
        ['status', String(state.status), 'success'],
        ['maxLines', Number(state.maxLines), 8],
      ]);
      return `<ToolCall${attrs} args={args}${Boolean(state.showResult) ? ' result={result}' : ''} />`;
    },
  },
  'message-actions': {
    defaults: { quiet: false, regenerating: false, showVersions: true, withReasons: true },
    controls: [
      { key: 'quiet', kind: 'boolean', zh: '桌面静默态', en: 'Quiet mode' },
      { key: 'regenerating', kind: 'boolean', zh: '重新生成中', en: 'Regenerating' },
      { key: 'showVersions', kind: 'boolean', zh: '显示版本切换', en: 'Version switcher' },
      { key: 'withReasons', kind: 'boolean', zh: '点踩原因胶囊', en: 'Feedback reasons' },
    ],
    render: (state, _setState, locale) => <MessageActionsStage state={state} locale={locale} />,
    formatCode: state => {
      const attrs = propsToJsx([
        ['quiet', Boolean(state.quiet), false],
        ['regenerating', Boolean(state.regenerating), false],
      ]);
      const verAttr = Boolean(state.showVersions) ? ' version={2} versionCount={3} onVersionChange={setVersion}' : '';
      const reasonsAttr = Boolean(state.withReasons) ? ' feedbackReasons={reasons}' : '';
      return `<MessageActions copyText={reply}${attrs}${verAttr}${reasonsAttr} onRegenerate={handleRegenerate} onFeedback={handleFeedback} />`;
    },
  },
};
