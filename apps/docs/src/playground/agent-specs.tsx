import { useState } from 'react';
import {
  Avatar,
  Conversation,
  Message,
  PlanCard,
  PromptInput,
  ReasoningSteps,
  type PlanCardStatus,
  type PromptCommand,
  type PromptInputVariant,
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
      streaming={Boolean(state.streaming)}
      disabled={Boolean(state.disabled)}
      commands={Boolean(state.withCommands) ? playgroundCommands : undefined}
      badge={Boolean(state.showBadge) ? <span>{locale === 'en' ? 'Assistant' : '组件助手'}</span> : undefined}
      value={value}
      onValueChange={setValue}
      onSubmit={() => setValue('')}
      placeholder={locale === 'en' ? 'Type / for commands…' : '输入 / 体验快捷命令…'}
    />
  </div>;
}

export const agentPlaygrounds: Record<string, PlaygroundSpec> = {
  'prompt-input': {
    defaults: { variant: 'pill', showBadge: true, withCommands: true, streaming: false, disabled: false },
    controls: [
      {
        key: 'variant', kind: 'select', zh: '形态', en: 'Variant',
        options: [{ value: 'pill', label: 'pill' }, { value: 'panel', label: 'panel' }],
      },
      { key: 'showBadge', kind: 'boolean', zh: '前置助手徽章', en: 'Leading badge' },
      { key: 'withCommands', kind: 'boolean', zh: '启用 / 命令', en: 'Slash commands' },
      { key: 'streaming', kind: 'boolean', zh: '流式生成态', en: 'Streaming' },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
    ],
    render: (state, _setState, locale) => <PromptInputStage state={state} locale={locale} />,
    formatCode: state => {
      const attrs = propsToJsx([
        ['variant', String(state.variant), 'pill'],
        ['streaming', Boolean(state.streaming), false],
        ['disabled', Boolean(state.disabled), false],
      ]);
      const badgeAttr = Boolean(state.showBadge) ? ' badge={<span>组件助手</span>}' : '';
      const cmdAttr = Boolean(state.withCommands) ? ' commands={commands}' : '';
      return `<PromptInput${attrs}${badgeAttr}${cmdAttr} onSubmit={handleSubmit} />`;
    },
  },
  conversation: {
    defaults: { autoFollow: true, streaming: false, showSystem: true },
    controls: [
      { key: 'autoFollow', kind: 'boolean', zh: '智能贴底', en: 'Auto follow' },
      { key: 'streaming', kind: 'boolean', zh: '末条流式态', en: 'Streaming tail' },
      { key: 'showSystem', kind: 'boolean', zh: '显示系统消息', en: 'System notice' },
    ],
    render: (state, _setState, locale) => <div style={{ width: '100%', maxWidth: 460 }}>
      <Conversation autoFollow={Boolean(state.autoFollow)} style={{ height: 180 }}>
        {Boolean(state.showSystem) && <Message role="system">{locale === 'en' ? 'Connected to local catalog' : '已连接站内目录'}</Message>}
        <Message role="user" timestamp="19:15"><p>{locale === 'en' ? 'Suggest a filterable table recipe.' : '推荐带筛选的表格组合。'}</p></Message>
        <Message
          role="assistant"
          author={locale === 'en' ? 'Radish Assistant' : 'Radish 助手'}
          avatar={<Avatar size="sm" name="R" />}
          streaming={Boolean(state.streaming)}>
          <p>{locale === 'en' ? 'Combine DataTable, Input, Select, Pagination, and Drawer.' : '建议组合 DataTable、Input、Select、Pagination 与 Drawer。'}</p>
        </Message>
      </Conversation>
    </div>,
    formatCode: state => {
      const convAttrs = propsToJsx([['autoFollow', Boolean(state.autoFollow), true]]);
      const msgAttrs = propsToJsx([['streaming', Boolean(state.streaming), false]]);
      return `<Conversation${convAttrs}>\n  <Message role="assistant"${msgAttrs}>建议组合 DataTable 与 Drawer。</Message>\n</Conversation>`;
    },
  },
  'reasoning-steps': {
    defaults: { status: 'done', showDuration: true, open: true },
    controls: [
      {
        key: 'status', kind: 'select', zh: '阶段状态', en: 'Status',
        options: [{ value: 'done', label: 'done' }, { value: 'thinking', label: 'thinking' }],
      },
      { key: 'showDuration', kind: 'boolean', zh: '显示耗时', en: 'Show duration' },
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
          { id: '1', title: locale === 'en' ? 'Query component catalog' : '检索组件目录', status: 'done' },
          { id: '2', title: locale === 'en' ? 'Verify WCAG contrast' : '核对 WCAG 对比度', status: state.status === 'thinking' ? 'running' : 'done' },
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
    defaults: { status: 'pending', showDetails: true, loading: false },
    controls: [
      {
        key: 'status', kind: 'select', zh: '计划状态', en: 'Status',
        options: ['pending', 'running', 'done', 'rejected'].map(v => ({ value: v, label: v })),
      },
      { key: 'showDetails', kind: 'boolean', zh: '包含详情区', en: 'Include details' },
      { key: 'loading', kind: 'boolean', zh: '审批加载态', en: 'Approve loading' },
    ],
    render: (state, setState, locale) => <div style={{ width: '100%', maxWidth: 460 }}>
      <PlanCard
        title={locale === 'en' ? 'Switch theme to dark · cobalt' : '切换工作区至暗色 · cobalt'}
        summary={locale === 'en' ? 'Applies via semantic CSS variables.' : '通过语义 Token 实时生效。'}
        status={state.status as PlanCardStatus}
        loading={Boolean(state.loading)}
        details={Boolean(state.showDetails) ? (locale === 'en' ? 'Only updates appearance tokens without touching local data.' : '仅切换外观与主题色变量，不影响本地草稿。') : undefined}
        tasks={[
          { id: '1', label: locale === 'en' ? 'Check WCAG contrast pairs' : '核对 224 组明暗对比度', status: 'done' },
          { id: '2', label: locale === 'en' ? 'Apply cobalt accent' : '应用钴蓝主题主轴', status: state.status === 'done' ? 'done' : 'todo' },
        ]}
        onApprove={() => setState({ status: 'done' })}
        onReject={() => setState({ status: 'rejected' })}
      />
    </div>,
    formatCode: state => {
      const attrs = propsToJsx([
        ['title', '切换工作区至暗色 · cobalt'],
        ['status', String(state.status), 'pending'],
        ['loading', Boolean(state.loading), false],
      ]);
      return `<PlanCard${attrs} tasks={tasks} onApprove={handleApprove} />`;
    },
  },
};
