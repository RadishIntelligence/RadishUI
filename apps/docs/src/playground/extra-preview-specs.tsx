import { useState } from 'react';
import {
  Accordion,
  Button,
  Calendar,
  CodeBlock,
  ContextMenu,
  HoverCard,
  InputOTP,
  Kbd,
  Resizable,
  Skeleton,
  Sparkline,
  StatusBadge,
  type AccordionItem,
  type KbdSize,
  type MenuItem,
  type ResizableOrientation,
  type SparklineTone,
  type SparklineVariant,
} from '@radishintelligence/radish-ui-react';
import type { Locale } from '../model';
import { propsToJsx, type PlaygroundSpec, type PlaygroundState } from './types';

function CalendarStage({ state, locale }: { state: PlaygroundState; locale: Locale }) {
  const [value, setValue] = useState<string | null>('2026-12-30');
  const weekStartsOn = Number(state.weekStartsOn) === 0 ? 0 : 1;
  return <div style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
    <Calendar
      value={value}
      onValueChange={setValue}
      weekStartsOn={weekStartsOn}
      showToday={Boolean(state.showToday)}
      minDate={Boolean(state.restrictRange) ? '2026-12-05' : undefined}
      maxDate={Boolean(state.restrictRange) ? '2026-12-28' : undefined}
      label={locale === 'en' ? 'Release calendar' : '发布日历'}
    />
    <span className="doc-example-note">{locale === 'en' ? `Selected: ${value ?? 'None'}` : `当前日期：${value ?? '未选'}`}</span>
  </div>;
}

function InputOTPStage({ state, locale }: { state: PlaygroundState; locale: Locale }) {
  const length = Number(state.length);
  const [value, setValue] = useState('2408');
  return <div style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
    <InputOTP
      value={value.slice(0, length)}
      onValueChange={setValue}
      length={length}
      label={locale === 'en' ? 'Verification code' : '一次性验证码'}
      required={Boolean(state.required)}
      disabled={Boolean(state.disabled)}
      error={Boolean(state.hasError) ? (locale === 'en' ? 'Code has expired.' : '验证码已失效，请重新获取。') : undefined}
    />
  </div>;
}

function AccordionStage({ state, locale }: { state: PlaygroundState; locale: Locale }) {
  const isMultiple = state.type === 'multiple';
  const items: readonly AccordionItem[] = [
    {
      value: 'tokens',
      label: locale === 'en' ? 'Semantic token layer' : '语义 Token 与级联层',
      content: locale === 'en'
        ? 'All component styles live inside @layer radish so consumer overrides remain predictable.'
        : '全部组件样式收敛在 @layer radish 内，避免压过消费方自定义规则。',
    },
    {
      value: 'ssr',
      label: locale === 'en' ? 'SSR & module boundaries' : '按模块 ESM 与 SSR 边界',
      content: locale === 'en'
        ? 'Client modules emit per-module use client directives while pure display primitives stay server-safe.'
        : '客户端模块按文件输出 use client 指令，纯展示原语保持服务端安全。',
    },
    {
      value: 'disabled',
      label: locale === 'en' ? 'Locked archive item' : '只读归档条目',
      content: locale === 'en' ? 'Disabled section content.' : '禁用项说明内容。',
      disabled: Boolean(state.disableLast),
    },
  ];

  return <div style={{ width: '100%', maxWidth: 420 }}>
    {isMultiple ? (
      <Accordion key="multiple" type="multiple" defaultValue={['tokens']} items={items} />
    ) : (
      <Accordion
        key={`single-${String(state.collapsible)}`}
        type="single"
        collapsible={Boolean(state.collapsible)}
        defaultValue="tokens"
        items={items}
      />
    )}
  </div>;
}

function ContextMenuStage({ state, locale }: { state: PlaygroundState; locale: Locale }) {
  const [lastAction, setLastAction] = useState<string>(locale === 'en' ? 'None' : '尚未触发');
  const items: readonly MenuItem[] = [
    { id: 'copy', label: locale === 'en' ? 'Copy link' : '复制链接', onSelect: () => setLastAction(locale === 'en' ? 'Copied link' : '已复制链接') },
    { id: 'rename', label: locale === 'en' ? 'Rename item' : '重命名', onSelect: () => setLastAction(locale === 'en' ? 'Renamed' : '触发重命名') },
    { id: 'delete', label: locale === 'en' ? 'Delete' : '删除条目', danger: true, separatorBefore: true, onSelect: () => setLastAction(locale === 'en' ? 'Deleted' : '触发删除') },
  ];

  return <div style={{ display: 'grid', gap: 8, width: '100%', maxWidth: 360 }}>
    <ContextMenu
      items={items}
      label={Boolean(state.showLabel) ? (locale === 'en' ? 'Item actions' : '条目操作') : undefined}
      disabled={Boolean(state.disabled)}>
      <div style={{
        padding: '24px 16px',
        textAlign: 'center',
        borderRadius: 'var(--rd-radius-control)',
        border: '1px dashed var(--rd-border-control)',
        background: 'var(--rd-bg-surface)',
        fontSize: 'var(--rd-font-size-sm)',
      }}>
        {locale === 'en' ? 'Right-click this surface' : '在此区域右键打开菜单'}
      </div>
    </ContextMenu>
    <span className="doc-example-note">{locale === 'en' ? `Last action: ${lastAction}` : `最近触发：${lastAction}`}</span>
  </div>;
}

function HoverCardStage({ state, locale }: { state: PlaygroundState; locale: Locale }) {
  return <HoverCard
    side={state.side as 'top' | 'right' | 'bottom' | 'left'}
    align={state.align as 'start' | 'center' | 'end'}
    arrow={Boolean(state.arrow)}
    openDelay={Number(state.openDelay)}
    trigger={<Button size="sm" variant="secondary">{locale === 'en' ? 'Hover or focus preview' : '悬停或聚焦查看摘要'}</Button>}>
    <div style={{ display: 'grid', gap: 6, maxWidth: 240 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <strong>@radishintelligence/radish-ui-react</strong>
        <StatusBadge tone="success">26.12.2</StatusBadge>
      </div>
      <span className="doc-example-note">
        {locale === 'en' ? '70 shared entries with semantic tokens and per-module ESM.' : '70 项共享组件条目、语义 Token 与按模块 ESM 输出。'}
      </span>
    </div>
  </HoverCard>;
}

function SkeletonStage({ state }: { state: PlaygroundState }) {
  const width = Number(state.width);
  const height = Number(state.height);
  const rows = Number(state.rows);
  return <div style={{ display: 'grid', gap: 8, width: '100%', maxWidth: 320 }}>
    {Array.from({ length: rows }, (_, idx) => (
      <Skeleton
        key={idx}
        width={idx === rows - 1 && rows > 1 ? Math.max(80, Math.round(width * 0.72)) : width}
        height={height}
      />
    ))}
  </div>;
}

export const extraPreviewPlaygrounds: Record<string, PlaygroundSpec> = {
  calendar: {
    defaults: { weekStartsOn: '1', showToday: true, restrictRange: false },
    controls: [
      { key: 'weekStartsOn', kind: 'select', zh: '周起始日', en: 'Week starts on', options: [{ value: '1', label: 'Monday (1)' }, { value: '0', label: 'Sunday (0)' }] },
      { key: 'showToday', kind: 'boolean', zh: '显示今天按钮', en: 'Show today' },
      { key: 'restrictRange', kind: 'boolean', zh: '限制可选范围', en: 'Min / max range' },
    ],
    render: (state, _setState, locale) => <CalendarStage state={state} locale={locale} />,
    formatCode: state => {
      const attrs = propsToJsx([
        ['weekStartsOn', Number(state.weekStartsOn), 1],
        ['showToday', Boolean(state.showToday), true],
        ['minDate', Boolean(state.restrictRange) ? '2026-12-05' : undefined],
        ['maxDate', Boolean(state.restrictRange) ? '2026-12-28' : undefined],
      ]);
      return `<Calendar value={date} onValueChange={setDate}${attrs} />`;
    },
  },
  'input-otp': {
    defaults: { length: 6, required: false, disabled: false, hasError: false },
    controls: [
      { key: 'length', kind: 'number', zh: '验证码位数', en: 'Length', min: 4, max: 8, step: 1 },
      { key: 'required', kind: 'boolean', zh: '必填标记', en: 'Required' },
      { key: 'disabled', kind: 'boolean', zh: '禁用态', en: 'Disabled' },
      { key: 'hasError', kind: 'boolean', zh: '校验错误态', en: 'Error state' },
    ],
    render: (state, _setState, locale) => <InputOTPStage state={state} locale={locale} />,
    formatCode: state => {
      const attrs = propsToJsx([
        ['length', Number(state.length), 6],
        ['required', Boolean(state.required), false],
        ['disabled', Boolean(state.disabled), false],
        ['error', Boolean(state.hasError) ? '验证码已失效，请重新获取。' : undefined],
      ]);
      return `<InputOTP label="一次性验证码" value={code} onValueChange={setCode}${attrs} />`;
    },
  },
  accordion: {
    defaults: { type: 'single', collapsible: true, disableLast: false },
    controls: [
      { key: 'type', kind: 'select', zh: '展开模式', en: 'Type', options: [{ value: 'single', label: 'single' }, { value: 'multiple', label: 'multiple' }] },
      { key: 'collapsible', kind: 'boolean', zh: '单选可全部收起', en: 'Collapsible' },
      { key: 'disableLast', kind: 'boolean', zh: '禁用末项', en: 'Disable last item' },
    ],
    render: (state, _setState, locale) => <AccordionStage state={state} locale={locale} />,
    formatCode: state => {
      const isMultiple = state.type === 'multiple';
      const attrs = propsToJsx([
        ['type', String(state.type), 'single'],
        ['collapsible', isMultiple ? undefined : Boolean(state.collapsible), false],
      ]);
      return `<Accordion${attrs} items={items} />`;
    },
  },
  'context-menu': {
    defaults: { showLabel: true, disabled: false },
    controls: [
      { key: 'showLabel', kind: 'boolean', zh: '显示分组标题', en: 'Group label' },
      { key: 'disabled', kind: 'boolean', zh: '禁用菜单', en: 'Disabled' },
    ],
    render: (state, _setState, locale) => <ContextMenuStage state={state} locale={locale} />,
    formatCode: state => {
      const attrs = propsToJsx([
        ['label', Boolean(state.showLabel) ? '条目操作' : undefined],
        ['disabled', Boolean(state.disabled), false],
      ]);
      return `<ContextMenu items={items}${attrs}><div>右键区域</div></ContextMenu>`;
    },
  },
  'hover-card': {
    defaults: { side: 'bottom', align: 'center', arrow: true, openDelay: 200 },
    controls: [
      { key: 'side', kind: 'select', zh: '弹出方位', en: 'Side', options: [{ value: 'top', label: 'top' }, { value: 'right', label: 'right' }, { value: 'bottom', label: 'bottom' }, { value: 'left', label: 'left' }] },
      { key: 'align', kind: 'select', zh: '对齐方式', en: 'Align', options: [{ value: 'start', label: 'start' }, { value: 'center', label: 'center' }, { value: 'end', label: 'end' }] },
      { key: 'arrow', kind: 'boolean', zh: '显示箭头', en: 'Arrow' },
      { key: 'openDelay', kind: 'number', zh: '展开延迟 (ms)', en: 'Open delay (ms)', min: 0, max: 600, step: 50 },
    ],
    render: (state, _setState, locale) => <HoverCardStage state={state} locale={locale} />,
    formatCode: state => {
      const attrs = propsToJsx([
        ['side', String(state.side), 'bottom'],
        ['align', String(state.align), 'center'],
        ['arrow', Boolean(state.arrow), true],
        ['openDelay', Number(state.openDelay), 300],
      ]);
      return `<HoverCard trigger={<Button size="sm">悬停查看</Button>}${attrs}><div>摘要内容</div></HoverCard>`;
    },
  },
  skeleton: {
    defaults: { width: 240, height: 18, rows: 3 },
    controls: [
      { key: 'width', kind: 'number', zh: '宽度 (px)', en: 'Width (px)', min: 100, max: 320, step: 20 },
      { key: 'height', kind: 'number', zh: '高度 (px)', en: 'Height (px)', min: 12, max: 48, step: 4 },
      { key: 'rows', kind: 'number', zh: '占位行数', en: 'Rows', min: 1, max: 5, step: 1 },
    ],
    render: state => <SkeletonStage state={state} />,
    formatCode: state => {
      const attrs = propsToJsx([
        ['width', Number(state.width)],
        ['height', Number(state.height)],
      ]);
      return `<Skeleton${attrs} />`;
    },
  },
  kbd: {
    defaults: { size: 'md', label: '⌘K' },
    controls: [
      {
        key: 'size', kind: 'select', zh: '尺寸', en: 'Size',
        options: [{ value: 'sm', label: 'sm' }, { value: 'md', label: 'md' }],
      },
      { key: 'label', kind: 'text', zh: '按键文案', en: 'Key label' },
    ],
    render: state => <Kbd size={state.size as KbdSize}>{String(state.label || '⌘K')}</Kbd>,
    formatCode: state => `<Kbd${propsToJsx([['size', state.size, 'md']])}>${String(state.label || '⌘K')}</Kbd>`,
  },
  sparkline: {
    defaults: { variant: 'tick', tone: 'accent', highlightFocus: true, showCaption: true },
    controls: [
      {
        key: 'variant', kind: 'select', zh: '形态', en: 'Variant',
        options: [{ value: 'tick', label: 'tick' }, { value: 'dot', label: 'dot' }],
      },
      {
        key: 'tone', kind: 'select', zh: '语义色', en: 'Tone',
        options: ['accent', 'success', 'warning', 'danger', 'info'].map(v => ({ value: v, label: v })),
      },
      { key: 'highlightFocus', kind: 'boolean', zh: '聚焦区间高亮', en: 'Highlight range' },
      { key: 'showCaption', kind: 'boolean', zh: '显示周期标注', en: 'Show caption' },
    ],
    render: (state, _setState, locale) => <div style={{ width: '100%', maxWidth: 280 }}>
      <Sparkline
        data={[12, 16, 14, 21, 19, 28, 26, 33, 30, 38, 42, 39]}
        variant={state.variant as SparklineVariant}
        tone={state.tone as SparklineTone}
        highlightRange={Boolean(state.highlightFocus) ? [7, 11] : undefined}
        caption={Boolean(state.showCaption) ? (locale === 'en' ? 'Last 12 days · focus on recent 5 days' : '近 12 天趋势 · 聚焦近 5 天') : undefined}
        label={locale === 'en' ? '12-day activity sparkline' : '近 12 天趋势图'}
      />
    </div>,
    formatCode: state => {
      const attrs = propsToJsx([
        ['variant', String(state.variant), 'tick'],
        ['tone', String(state.tone), 'accent'],
        ['caption', Boolean(state.showCaption) ? '近 12 天趋势 · 聚焦近 5 天' : undefined],
      ]);
      const rangeAttr = Boolean(state.highlightFocus) ? ' highlightRange={[7, 11]}' : '';
      return `<Sparkline data={series}${attrs}${rangeAttr} label="近 12 天趋势图" />`;
    },
  },
  'code-block': {
    defaults: { diff: false, showLineNumbers: true, wrapLines: false, copyable: true },
    controls: [
      { key: 'diff', kind: 'boolean', zh: 'Diff 模式', en: 'Diff mode' },
      { key: 'showLineNumbers', kind: 'boolean', zh: '显示行号', en: 'Line numbers' },
      { key: 'wrapLines', kind: 'boolean', zh: '自动换行', en: 'Wrap lines' },
      { key: 'copyable', kind: 'boolean', zh: '允许复制', en: 'Copyable' },
    ],
    render: state => {
      const isDiff = Boolean(state.diff);
      const code = isDiff
        ? ' const tone = "jade";\n-const scale = 0.975;\n+const scale = 0.985;\n export { tone, scale };'
        : 'import { Button } from "@radishintelligence/radish-ui-react";\n\nexport const Save = () => <Button>保存</Button>;';
      return <div style={{ width: '100%', maxWidth: 460 }}>
        <CodeBlock
          title={isDiff ? 'packages/react/src/Button.tsx' : 'src/Save.tsx'}
          language={isDiff ? 'diff' : 'tsx'}
          diff={isDiff}
          showLineNumbers={Boolean(state.showLineNumbers)}
          wrapLines={Boolean(state.wrapLines)}
          copyable={Boolean(state.copyable)}
          code={code}
        />
      </div>;
    },
    formatCode: state => {
      const attrs = propsToJsx([
        ['title', Boolean(state.diff) ? 'Button.tsx' : 'Save.tsx'],
        ['language', Boolean(state.diff) ? 'diff' : 'tsx'],
        ['diff', Boolean(state.diff), false],
        ['showLineNumbers', Boolean(state.showLineNumbers), false],
        ['wrapLines', Boolean(state.wrapLines), false],
        ['copyable', Boolean(state.copyable), true],
      ]);
      return `<CodeBlock${attrs} code={snippet} />`;
    },
  },
  resizable: {
    defaults: { orientation: 'horizontal', disabled: false, stackOnNarrow: true },
    controls: [
      {
        key: 'orientation', kind: 'select', zh: '方向', en: 'Orientation',
        options: [{ value: 'horizontal', label: 'horizontal' }, { value: 'vertical', label: 'vertical' }],
      },
      { key: 'disabled', kind: 'boolean', zh: '禁用调节', en: 'Disabled' },
      { key: 'stackOnNarrow', kind: 'boolean', zh: '窄容器堆叠', en: 'Stack on narrow' },
    ],
    render: (state, _setState, locale) => <div style={{ width: '100%', maxWidth: 460 }}>
      <Resizable
        orientation={state.orientation as ResizableOrientation}
        disabled={Boolean(state.disabled)}
        stackOnNarrow={Boolean(state.stackOnNarrow)}
        defaultSize={45}
        style={{ height: 160 }}
        primary={<div style={{ padding: 12 }}>{locale === 'en' ? 'Primary pane' : '主面板'}</div>}
        secondary={<div style={{ padding: 12 }}>{locale === 'en' ? 'Secondary pane' : '次面板'}</div>}
      />
    </div>,
    formatCode: state => {
      const attrs = propsToJsx([
        ['orientation', String(state.orientation), 'horizontal'],
        ['disabled', Boolean(state.disabled), false],
        ['stackOnNarrow', Boolean(state.stackOnNarrow), true],
      ]);
      return `<Resizable${attrs} defaultSize={45} primary={<PaneA />} secondary={<PaneB />} />`;
    },
  },
};
