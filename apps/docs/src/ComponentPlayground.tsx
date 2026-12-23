import { useMemo, useState, type ReactNode } from 'react';
import {
  Avatar,
  Badge,
  Button,
  InlineAlert,
  Input,
  Progress,
  Rate,
  Result,
  Select,
  Slider,
  Statistic,
  StatusBadge,
  Steps,
  Switch,
  Theme,
  TypographyText,
  type ButtonProps,
  type ProgressTone,
  type ResultStatus,
  type StatusTone,
} from '@radishintelligence/radish-ui-react';
import { RotateCcw } from 'lucide-react';
import type { Locale, Translate } from './model';
import { CopyButton } from './CopyButton';

type ControlValue = string | number | boolean;
type PlaygroundState = Record<string, ControlValue>;

type ControlDef =
  | { key: string; kind: 'select'; zh: string; en: string; options: readonly { value: string; label: string }[] }
  | { key: string; kind: 'boolean'; zh: string; en: string }
  | { key: string; kind: 'text'; zh: string; en: string }
  | { key: string; kind: 'number'; zh: string; en: string; min: number; max: number; step?: number };

interface PlaygroundSpec {
  defaults: PlaygroundState;
  controls: readonly ControlDef[];
  render(state: PlaygroundState, setState: (patch: Partial<PlaygroundState>) => void, locale: Locale): ReactNode;
  formatCode(state: PlaygroundState): string;
}

function propsToJsx(entries: readonly [string, ControlValue | undefined, ControlValue?][]): string {
  const parts: string[] = [];
  for (const [name, value, def] of entries) {
    if (value === undefined || value === def) continue;
    if (typeof value === 'boolean') {
      if (value) parts.push(name);
      else parts.push(`${name}={false}`);
    } else if (typeof value === 'number') {
      parts.push(`${name}={${value}}`);
    } else {
      parts.push(`${name}="${value.replace(/"/g, '&quot;')}"`);
    }
  }
  return parts.length ? ` ${parts.join(' ')}` : '';
}

const playgrounds: Record<string, PlaygroundSpec> = {
  button: {
    defaults: { variant: 'primary', size: 'md', loading: false, disabled: false, label: '保存更改' },
    controls: [
      { key: 'variant', kind: 'select', zh: '变体', en: 'Variant', options: ['primary', 'soft', 'secondary', 'outline', 'ghost', 'danger', 'danger-soft'].map(v => ({ value: v, label: v })) },
      { key: 'size', kind: 'select', zh: '尺寸', en: 'Size', options: ['sm', 'md', 'lg'].map(v => ({ value: v, label: v })) },
      { key: 'loading', kind: 'boolean', zh: '加载中', en: 'Loading' },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
      { key: 'label', kind: 'text', zh: '文案', en: 'Label' },
    ],
    render: state => <Button
      variant={state.variant as ButtonProps['variant']}
      size={state.size as 'sm' | 'md' | 'lg'}
      loading={Boolean(state.loading)}
      disabled={Boolean(state.disabled)}>
      {String(state.label || 'Button')}
    </Button>,
    formatCode: s => `<Button${propsToJsx([
      ['variant', s.variant, 'primary'],
      ['size', s.size, 'md'],
      ['loading', s.loading, false],
      ['disabled', s.disabled, false],
    ])}>${String(s.label || 'Button')}</Button>`,
  },

  input: {
    defaults: { surface: 'outline', clearable: true, showCount: true, disabled: false, value: 'RadishUI', placeholder: '请输入内容' },
    controls: [
      { key: 'surface', kind: 'select', zh: '表面', en: 'Surface', options: [{ value: 'outline', label: 'outline' }, { value: 'filled', label: 'filled' }] },
      { key: 'clearable', kind: 'boolean', zh: '可清除', en: 'Clearable' },
      { key: 'showCount', kind: 'boolean', zh: '字数统计', en: 'Show count' },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
      { key: 'placeholder', kind: 'text', zh: '占位符', en: 'Placeholder' },
    ],
    render: (state, setState) => <div style={{ width: 'min(100%, 300px)' }}>
      <Input
        aria-label="Playground input"
        surface={state.surface as 'outline' | 'filled'}
        clearable={Boolean(state.clearable)}
        showCount={Boolean(state.showCount)}
        maxLength={32}
        disabled={Boolean(state.disabled)}
        placeholder={String(state.placeholder)}
        value={String(state.value)}
        onChange={event => setState({ value: event.target.value })}
        onClear={() => setState({ value: '' })}
      />
    </div>,
    formatCode: s => `<Input${propsToJsx([
      ['surface', s.surface, 'outline'],
      ['clearable', s.clearable, false],
      ['showCount', s.showCount, false],
      ['maxLength', 32],
      ['disabled', s.disabled, false],
      ['placeholder', s.placeholder, ''],
    ])} />`,
  },

  'status-badge': {
    defaults: { tone: 'accent', label: '运行正常' },
    controls: [
      { key: 'tone', kind: 'select', zh: '语义色', en: 'Tone', options: ['neutral', 'accent', 'info', 'success', 'warning', 'danger'].map(v => ({ value: v, label: v })) },
      { key: 'label', kind: 'text', zh: '文案', en: 'Label' },
    ],
    render: state => <StatusBadge tone={state.tone as StatusTone}>{String(state.label || 'Status')}</StatusBadge>,
    formatCode: s => `<StatusBadge${propsToJsx([['tone', s.tone, 'neutral']])}>${String(s.label || 'Status')}</StatusBadge>`,
  },

  badge: {
    defaults: { tone: 'danger', count: 12, dot: false, showZero: false },
    controls: [
      { key: 'tone', kind: 'select', zh: '语义色', en: 'Tone', options: ['danger', 'accent', 'info', 'success', 'warning', 'neutral'].map(v => ({ value: v, label: v })) },
      { key: 'count', kind: 'number', zh: '数值', en: 'Count', min: 0, max: 128, step: 1 },
      { key: 'dot', kind: 'boolean', zh: '纯红点', en: 'Dot only' },
      { key: 'showZero', kind: 'boolean', zh: '显示零值', en: 'Show zero' },
    ],
    render: state => <Badge
      tone={state.tone as 'danger' | 'accent' | 'info' | 'success' | 'warning' | 'neutral'}
      count={Number(state.count)}
      dot={Boolean(state.dot)}
      showZero={Boolean(state.showZero)}>
      <Button variant="secondary" size="sm">通知中心</Button>
    </Badge>,
    formatCode: s => `<Badge${propsToJsx([
      ['tone', s.tone, 'danger'],
      ['count', s.dot ? undefined : s.count],
      ['dot', s.dot, false],
      ['showZero', s.showZero, false],
    ])}>\n  <Button variant="secondary" size="sm">通知中心</Button>\n</Badge>`,
  },

  progress: {
    defaults: { type: 'circle', tone: 'accent', value: 72, size: 'md', showInfo: true },
    controls: [
      { key: 'type', kind: 'select', zh: '形态', en: 'Type', options: [{ value: 'line', label: 'line' }, { value: 'circle', label: 'circle' }, { value: 'dashboard', label: 'dashboard' }] },
      { key: 'tone', kind: 'select', zh: '语义色', en: 'Tone', options: ['accent', 'success', 'warning', 'danger', 'info'].map(v => ({ value: v, label: v })) },
      { key: 'value', kind: 'number', zh: '进度值', en: 'Value', min: 0, max: 100, step: 1 },
      { key: 'size', kind: 'select', zh: '条高', en: 'Bar size', options: ['sm', 'md', 'lg'].map(v => ({ value: v, label: v })) },
      { key: 'showInfo', kind: 'boolean', zh: '显示文本', en: 'Show info' },
    ],
    render: state => <div style={{ width: state.type === 'line' ? 'min(100%, 300px)' : 'auto' }}>
      <Progress
        type={state.type as 'line' | 'circle' | 'dashboard'}
        tone={state.tone as ProgressTone}
        value={Number(state.value)}
        size={state.size as 'sm' | 'md' | 'lg'}
        showInfo={Boolean(state.showInfo)}
        label="Playground progress"
      />
    </div>,
    formatCode: s => `<Progress${propsToJsx([
      ['type', s.type, 'line'],
      ['tone', s.tone, 'accent'],
      ['value', s.value],
      ['size', s.type === 'line' ? s.size : undefined, 'md'],
      ['showInfo', s.type === 'line' ? undefined : s.showInfo, true],
      ['label', '任务进度'],
    ])} />`,
  },

  slider: {
    defaults: { value: 60, step: 5, disabled: false },
    controls: [
      { key: 'value', kind: 'number', zh: '当前值', en: 'Value', min: 0, max: 100, step: 5 },
      { key: 'step', kind: 'select', zh: '步长', en: 'Step', options: ['1', '5', '10', '20'].map(v => ({ value: v, label: v })) },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
    ],
    render: (state, setState) => <div style={{ width: 'min(100%, 280px)', display: 'grid', gap: 8 }}>
      <Slider
        label="Playground slider"
        value={[Number(state.value)]}
        step={Number(state.step)}
        disabled={Boolean(state.disabled)}
        onValueChange={next => setState({ value: next[0] ?? 0 })}
      />
      <span className="doc-example-note">{state.value} / 100</span>
    </div>,
    formatCode: s => `<Slider${propsToJsx([
      ['step', Number(s.step), 1],
      ['disabled', s.disabled, false],
      ['label', '调节数值'],
    ])} value={[${s.value}]} onValueChange={setValue} />`,
  },

  switch: {
    defaults: { checked: true, disabled: false, label: '启用自动发布' },
    controls: [
      { key: 'checked', kind: 'boolean', zh: '开启', en: 'Checked' },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
      { key: 'label', kind: 'text', zh: '标签', en: 'Label' },
    ],
    render: (state, setState) => <label className="doc-example-row">
      <Switch
        checked={Boolean(state.checked)}
        disabled={Boolean(state.disabled)}
        aria-label={String(state.label || 'Switch')}
        onCheckedChange={checked => setState({ checked })}
      />
      <span>{String(state.label || 'Switch')}</span>
    </label>,
    formatCode: s => `<Switch${propsToJsx([
      ['checked', s.checked, false],
      ['disabled', s.disabled, false],
      ['aria-label', s.label],
    ])} onCheckedChange={setChecked} />`,
  },

  rate: {
    defaults: { value: 4, count: 5, allowHalf: true, size: 'md', disabled: false },
    controls: [
      { key: 'value', kind: 'number', zh: '分值', en: 'Value', min: 0, max: 5, step: 0.5 },
      { key: 'size', kind: 'select', zh: '尺寸', en: 'Size', options: ['sm', 'md', 'lg'].map(v => ({ value: v, label: v })) },
      { key: 'allowHalf', kind: 'boolean', zh: '半星', en: 'Allow half' },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
    ],
    render: (state, setState) => <Rate
      label="Playground rate"
      value={Number(state.value)}
      count={Number(state.count)}
      allowHalf={Boolean(state.allowHalf)}
      size={state.size as 'sm' | 'md' | 'lg'}
      disabled={Boolean(state.disabled)}
      onValueChange={next => setState({ value: next })}
    />,
    formatCode: s => `<Rate${propsToJsx([
      ['value', s.value],
      ['allowHalf', s.allowHalf, false],
      ['size', s.size, 'md'],
      ['disabled', s.disabled, false],
      ['label', '满意度评分'],
    ])} onValueChange={setValue} />`,
  },

  steps: {
    defaults: { current: 1, orientation: 'horizontal', variant: 'default', status: 'process' },
    controls: [
      { key: 'current', kind: 'select', zh: '当前步', en: 'Current', options: [{ value: '0', label: '0' }, { value: '1', label: '1' }, { value: '2', label: '2' }] },
      { key: 'orientation', kind: 'select', zh: '方向', en: 'Orientation', options: [{ value: 'horizontal', label: 'horizontal' }, { value: 'vertical', label: 'vertical' }] },
      { key: 'variant', kind: 'select', zh: '样式', en: 'Variant', options: [{ value: 'default', label: 'default' }, { value: 'dot', label: 'dot' }] },
      { key: 'status', kind: 'select', zh: '状态', en: 'Status', options: [{ value: 'process', label: 'process' }, { value: 'error', label: 'error' }, { value: 'finish', label: 'finish' }] },
    ],
    render: (state, setState) => <div style={{ width: '100%' }}>
      <Steps
        label="Playground steps"
        current={Number(state.current)}
        orientation={state.orientation as 'horizontal' | 'vertical'}
        variant={state.variant as 'default' | 'dot'}
        status={state.status as 'process' | 'error' | 'finish'}
        onStepClick={index => setState({ current: String(index) })}
        items={[
          { title: '设计契约', description: 'Token 与状态' },
          { title: '构建验证', description: '单测与打包' },
          { title: '发布收口', description: '变更记录同步' },
        ]}
      />
    </div>,
    formatCode: s => `<Steps${propsToJsx([
      ['current', Number(s.current), 0],
      ['orientation', s.orientation, 'horizontal'],
      ['variant', s.variant, 'default'],
      ['status', s.status, 'process'],
      ['label', '发布流程'],
    ])} items={steps} />`,
  },

  statistic: {
    defaults: { value: 98420, precision: 0, trend: 'up', trendValue: '+18.4%', loading: false },
    controls: [
      { key: 'value', kind: 'number', zh: '数值', en: 'Value', min: 0, max: 100000, step: 120 },
      { key: 'precision', kind: 'select', zh: '小数位', en: 'Precision', options: [{ value: '0', label: '0' }, { value: '1', label: '1' }, { value: '2', label: '2' }] },
      { key: 'trend', kind: 'select', zh: '趋势', en: 'Trend', options: [{ value: 'up', label: 'up' }, { value: 'down', label: 'down' }, { value: 'neutral', label: 'neutral' }] },
      { key: 'loading', kind: 'boolean', zh: '加载骨架', en: 'Loading' },
    ],
    render: state => <Statistic
      title="月度活跃请求"
      value={Number(state.value)}
      precision={Number(state.precision)}
      trend={state.trend as 'up' | 'down' | 'neutral'}
      trendValue={String(state.trendValue)}
      loading={Boolean(state.loading)}
    />,
    formatCode: s => `<Statistic${propsToJsx([
      ['title', '月度活跃请求'],
      ['value', s.value],
      ['precision', Number(s.precision), 0],
      ['trend', s.trend],
      ['trendValue', s.trendValue],
      ['loading', s.loading, false],
    ])} />`,
  },

  result: {
    defaults: { status: 'success', title: '操作已顺利完成' },
    controls: [
      { key: 'status', kind: 'select', zh: '状态', en: 'Status', options: ['success', 'info', 'warning', 'error', '404', '403', '500'].map(v => ({ value: v, label: v })) },
      { key: 'title', kind: 'text', zh: '标题', en: 'Title' },
    ],
    render: state => <Result
      status={state.status as ResultStatus}
      title={String(state.title || 'Result')}
      subTitle="通过切换状态快速预览图标、等宽状态码与语义配色。"
      extra={<Button size="sm">继续操作</Button>}
    />,
    formatCode: s => `<Result${propsToJsx([
      ['status', s.status, 'info'],
      ['title', s.title],
    ])} subTitle="..." />`,
  },

  'inline-alert': {
    defaults: { tone: 'info', title: '系统提示' },
    controls: [
      { key: 'tone', kind: 'select', zh: '语义色', en: 'Tone', options: ['info', 'success', 'warning', 'danger'].map(v => ({ value: v, label: v })) },
      { key: 'title', kind: 'text', zh: '标题', en: 'Title' },
    ],
    render: state => <div style={{ width: '100%' }}>
      <InlineAlert tone={state.tone as 'info' | 'success' | 'warning' | 'danger'} title={String(state.title || 'Notice')}>
        语义色与品牌主轴解耦，保证明暗模式下对比度一致。
      </InlineAlert>
    </div>,
    formatCode: s => `<InlineAlert${propsToJsx([
      ['tone', s.tone, 'info'],
      ['title', s.title],
    ])}>语义色与品牌主轴解耦。</InlineAlert>`,
  },

  avatar: {
    defaults: { size: 'lg', shape: 'circle', name: '林杏' },
    controls: [
      { key: 'size', kind: 'select', zh: '尺寸', en: 'Size', options: ['sm', 'md', 'lg'].map(v => ({ value: v, label: v })) },
      { key: 'shape', kind: 'select', zh: '形状', en: 'Shape', options: ['circle', 'square'].map(v => ({ value: v, label: v })) },
      { key: 'name', kind: 'text', zh: '名称', en: 'Name' },
    ],
    render: state => <Avatar
      size={state.size as 'sm' | 'md' | 'lg'}
      shape={state.shape as 'circle' | 'square'}
      name={String(state.name || 'Radish')}
    />,
    formatCode: s => `<Avatar${propsToJsx([
      ['name', s.name],
      ['size', s.size, 'md'],
      ['shape', s.shape, 'circle'],
    ])} />`,
  },

  typography: {
    defaults: { tone: 'default', code: true, strong: false, copyable: true, text: 'npm run check:repo' },
    controls: [
      { key: 'tone', kind: 'select', zh: '语义色', en: 'Tone', options: ['default', 'secondary', 'tertiary', 'accent', 'success', 'warning', 'danger'].map(v => ({ value: v, label: v })) },
      { key: 'code', kind: 'boolean', zh: '行内代码', en: 'Code' },
      { key: 'strong', kind: 'boolean', zh: '加粗', en: 'Strong' },
      { key: 'copyable', kind: 'boolean', zh: '一键复制', en: 'Copyable' },
      { key: 'text', kind: 'text', zh: '文本', en: 'Text' },
    ],
    render: state => <TypographyText
      tone={state.tone as 'default' | 'secondary' | 'tertiary' | 'accent' | 'success' | 'warning' | 'danger'}
      code={Boolean(state.code)}
      strong={Boolean(state.strong)}
      copyable={Boolean(state.copyable)}>
      {String(state.text || 'Typography')}
    </TypographyText>,
    formatCode: s => `<Typography.Text${propsToJsx([
      ['tone', s.tone, 'default'],
      ['code', s.code, false],
      ['strong', s.strong, false],
      ['copyable', s.copyable, false],
    ])}>${String(s.text || 'Typography')}</Typography.Text>`,
  },
};

function highlightJsxSnippet(code: string): ReactNode[] {
  const tokenRegex = /(<\/?[A-Z][A-Za-z0-9.]*)|(\b[a-z][a-zA-Z0-9-]*)(?==|\s|\/?>)|("[^"]*")|(\{(?:[^{}]|\{[^{}]*\})*\})/g;
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = tokenRegex.exec(code)) !== null) {
    if (match.index > lastIndex) nodes.push(code.slice(lastIndex, match.index));
    const [full, tag, attr, str, expr] = match;
    if (tag) {
      nodes.push(<span key={key++}>{tag.startsWith('</') ? '</' : '<'}</span>);
      nodes.push(<span key={key++} className="tok-t">{tag.replace(/^<\/?/, '')}</span>);
    } else if (attr) {
      nodes.push(<span key={key++} className="tok-a">{attr}</span>);
    } else if (str) {
      nodes.push(<span key={key++} className="tok-s">{str}</span>);
    } else if (expr) {
      nodes.push(<span key={key++} className="tok-n">{expr}</span>);
    } else {
      nodes.push(full);
    }
    lastIndex = match.index + full.length;
  }
  if (lastIndex < code.length) nodes.push(code.slice(lastIndex));
  return nodes;
}

export function hasComponentPlayground(id: string): boolean {
  return Object.prototype.hasOwnProperty.call(playgrounds, id);
}

export function ComponentPlayground({ id, t, locale }: { id: string; t: Translate; locale: Locale }) {
  const spec = playgrounds[id];
  const [state, setState] = useState<PlaygroundState>(() => ({ ...(spec?.defaults ?? {}) }));
  const code = useMemo(() => (spec ? spec.formatCode(state) : ''), [spec, state]);

  if (!spec) return null;

  const update = (patch: Partial<PlaygroundState>) => {
    setState(prev => ({ ...prev, ...patch } as PlaygroundState));
  };
  const reset = () => setState({ ...spec.defaults });

  return <div className="doc-playground" data-playground={id}>
    <div className="doc-playground__body">
      <div className="doc-playground__stage">
        <div className="doc-playground__stage-bar">
          <span>{t('实时交互画布', 'Live interactive stage')}</span>
          <Button size="sm" variant="ghost" onClick={reset}>
            <RotateCcw size={13} aria-hidden="true" />{t('重置参数', 'Reset props')}
          </Button>
        </div>
        <Theme className="doc-playground__canvas">
          {spec.render(state, update, locale)}
        </Theme>
      </div>
      <div className="doc-playground__controls" aria-label={t('属性调试面板', 'Props inspector')}>
        <div className="doc-playground__controls-head">{t('实时属性', 'Props')}</div>
        <div className="doc-playground__controls-list">
          {spec.controls.map(control => {
            const label = t(control.zh, control.en);
            if (control.kind === 'select') {
              return <div className="doc-playground__field" key={control.key}>
                <span className="doc-playground__field-label">{label}<code>{control.key}</code></span>
                <Select
                  size="sm"
                  surface="filled"
                  label={label}
                  value={String(state[control.key])}
                  options={[...control.options]}
                  onValueChange={next => update({ [control.key]: next })}
                />
              </div>;
            }
            if (control.kind === 'boolean') {
              return <div className="doc-playground__field doc-playground__field--switch" key={control.key}>
                <span className="doc-playground__field-label">{label}<code>{control.key}</code></span>
                <Switch
                  checked={Boolean(state[control.key])}
                  aria-label={label}
                  onCheckedChange={next => update({ [control.key]: next })}
                />
              </div>;
            }
            if (control.kind === 'number') {
              return <div className="doc-playground__field" key={control.key}>
                <span className="doc-playground__field-label">{label}<code>{String(state[control.key])}</code></span>
                <Slider
                  label={label}
                  min={control.min}
                  max={control.max}
                  step={control.step ?? 1}
                  value={[Number(state[control.key])]}
                  onValueChange={next => update({ [control.key]: next[0] ?? control.min })}
                />
              </div>;
            }
            return <div className="doc-playground__field" key={control.key}>
              <span className="doc-playground__field-label">{label}<code>{control.key}</code></span>
              <Input
                aria-label={label}
                surface="filled"
                value={String(state[control.key])}
                onChange={event => update({ [control.key]: event.target.value })}
              />
            </div>;
          })}
        </div>
      </div>
    </div>
    <div className="doc-code doc-playground__code">
      <CopyButton text={code} label={t('复制演练代码', 'Copy playground JSX')} t={t} />
      <pre tabIndex={0}><code>{highlightJsxSnippet(code)}</code></pre>
    </div>
  </div>;
}
