import {
  Button, Card, Checkbox, Dialog, Empty, InputNumber, RadioGroup, ScrollArea, Select,
  Tag, ToggleGroup, Tooltip, toast,
  type CardPadding, type CardTone, type ScrollAreaType, type ToastTone,
} from '@radishintelligence/radish-ui-react';
import { Inbox } from 'lucide-react';
import { propsToJsx, type PlaygroundSpec } from './types';

const scrollRows = Array.from({ length: 12 }, (_, idx) => ({
  id: idx + 1,
  zh: `事件日志 #${String(idx + 1).padStart(2, '0')} · Token 校验通过`,
  en: `Audit log #${String(idx + 1).padStart(2, '0')} · Token check passed`,
}));

export const corePlaygrounds: Record<string, PlaygroundSpec> = {
  select: {
    defaults: { value: 'jade', surface: 'outline', size: 'md', disabled: false, placeholder: '选择主题色' },
    controls: [
      { key: 'surface', kind: 'select', zh: '表面', en: 'Surface', options: [{ value: 'outline', label: 'outline' }, { value: 'filled', label: 'filled' }] },
      { key: 'size', kind: 'select', zh: '尺寸', en: 'Size', options: [{ value: 'sm', label: 'sm' }, { value: 'md', label: 'md' }] },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
      { key: 'placeholder', kind: 'text', zh: '占位符', en: 'Placeholder' },
    ],
    render: (state, setState, locale) => <div style={{ width: 'min(100%, 260px)' }}>
      <Select
        label={locale === 'en' ? 'Accent preset' : '主题色预设'}
        value={String(state.value)}
        onValueChange={next => setState({ value: next })}
        surface={state.surface as 'outline' | 'filled'}
        size={state.size as 'sm' | 'md'}
        disabled={Boolean(state.disabled)}
        placeholder={String(state.placeholder)}
        options={[
          { value: 'jade', label: locale === 'en' ? 'Jade (default)' : '翡翠绿（默认）' },
          { value: 'slate', label: locale === 'en' ? 'Slate' : '石板灰' },
          { value: 'cobalt', label: locale === 'en' ? 'Cobalt' : '钴蓝' },
          { value: 'amber', label: locale === 'en' ? 'Amber' : '琥珀' },
        ]}
      />
    </div>,
    formatCode: s => `<Select${propsToJsx([
      ['value', s.value],
      ['surface', s.surface, 'outline'],
      ['size', s.size, 'md'],
      ['disabled', s.disabled, false],
      ['placeholder', s.placeholder, ''],
    ])} options={options} onValueChange={setValue} />`,
  },

  tag: {
    defaults: { label: 'React 19', secondLabel: 'Zero-dep' },
    controls: [
      { key: 'label', kind: 'text', zh: '主标签文案', en: 'Primary label' },
      { key: 'secondLabel', kind: 'text', zh: '第二标签文案', en: 'Second label' },
    ],
    render: state => <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <Tag>{String(state.label || 'React 19')}</Tag>
      {String(state.secondLabel || '').trim() && <Tag>{String(state.secondLabel)}</Tag>}
    </div>,
    formatCode: s => `<Tag>${String(s.label || 'React 19')}</Tag>`,
  },

  checkbox: {
    defaults: { checked: true, indeterminate: false, disabled: false, label: '启用键盘焦点保护' },
    controls: [
      { key: 'checked', kind: 'boolean', zh: '选中', en: 'Checked' },
      { key: 'indeterminate', kind: 'boolean', zh: '半选', en: 'Indeterminate' },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
      { key: 'label', kind: 'text', zh: '文案', en: 'Label' },
    ],
    render: (state, setState) => <Checkbox
      checked={Boolean(state.checked)}
      indeterminate={Boolean(state.indeterminate)}
      disabled={Boolean(state.disabled)}
      onChange={event => setState({ checked: event.target.checked, indeterminate: false })}>
      {String(state.label || 'Checkbox')}
    </Checkbox>,
    formatCode: s => `<Checkbox${propsToJsx([
      ['checked', s.checked, false],
      ['indeterminate', s.indeterminate, false],
      ['disabled', s.disabled, false],
    ])} onChange={handleChange}>${String(s.label || 'Checkbox')}</Checkbox>`,
  },

  'radio-group': {
    defaults: { value: 'standard', orientation: 'horizontal', disabled: false },
    controls: [
      { key: 'orientation', kind: 'select', zh: '排布方向', en: 'Orientation', options: [{ value: 'horizontal', label: 'horizontal' }, { value: 'vertical', label: 'vertical' }] },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
    ],
    render: (state, setState, locale) => <RadioGroup
      label={locale === 'en' ? 'Density' : '界面密度'}
      value={String(state.value)}
      onValueChange={next => setState({ value: next })}
      orientation={state.orientation as 'horizontal' | 'vertical'}
      disabled={Boolean(state.disabled)}
      options={[
        { value: 'compact', label: locale === 'en' ? 'Compact' : '紧凑' },
        { value: 'standard', label: locale === 'en' ? 'Standard' : '标准' },
        { value: 'spacious', label: locale === 'en' ? 'Spacious' : '宽松' },
      ]}
    />,
    formatCode: s => `<RadioGroup${propsToJsx([
      ['value', s.value],
      ['orientation', s.orientation, 'vertical'],
      ['disabled', s.disabled, false],
    ])} options={options} onValueChange={setValue} />`,
  },

  'toggle-group': {
    defaults: { value: 'board', size: 'md', shape: 'pill', disabled: false },
    controls: [
      { key: 'size', kind: 'select', zh: '尺寸', en: 'Size', options: ['sm', 'md', 'lg'].map(v => ({ value: v, label: v })) },
      { key: 'shape', kind: 'select', zh: '外观', en: 'Shape', options: [{ value: 'pill', label: 'pill' }, { value: 'rounded', label: 'rounded' }] },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
    ],
    render: (state, setState, locale) => <ToggleGroup
      label={locale === 'en' ? 'View mode' : '视图模式'}
      value={String(state.value)}
      onValueChange={next => setState({ value: next })}
      size={state.size as 'sm' | 'md' | 'lg'}
      shape={state.shape as 'pill' | 'rounded'}
      disabled={Boolean(state.disabled)}
      items={[
        { value: 'list', label: locale === 'en' ? 'List' : '列表' },
        { value: 'board', label: locale === 'en' ? 'Board' : '看板' },
        { value: 'split', label: locale === 'en' ? 'Split' : '分栏' },
      ]}
    />,
    formatCode: s => `<ToggleGroup${propsToJsx([
      ['value', s.value],
      ['size', s.size, 'md'],
      ['shape', s.shape, 'pill'],
      ['disabled', s.disabled, false],
    ])} items={items} onValueChange={setValue} />`,
  },

  card: {
    defaults: { tone: 'surface', padding: 'md', interactive: false },
    controls: [
      { key: 'tone', kind: 'select', zh: '表面角色', en: 'Tone', options: ['surface', 'muted', 'app'].map(v => ({ value: v, label: v })) },
      { key: 'padding', kind: 'select', zh: '内边距', en: 'Padding', options: ['none', 'sm', 'md'].map(v => ({ value: v, label: v })) },
      { key: 'interactive', kind: 'boolean', zh: '交互抬升态', en: 'Interactive' },
    ],
    render: (state, _setState, locale) => <Card
      tone={state.tone as CardTone}
      padding={state.padding as CardPadding}
      interactive={Boolean(state.interactive)}
      style={{ width: 'min(100%, 320px)' }}>
      <div style={{ padding: state.padding === 'none' ? 12 : 0, display: 'grid', gap: 4 }}>
        <strong style={{ fontSize: 'var(--rd-font-size-sm)' }}>
          {locale === 'en' ? 'Workspace summary' : '工作区摘要'}
        </strong>
        <span style={{ fontSize: 'var(--rd-font-size-xs)', color: 'var(--rd-text-secondary)' }}>
          {locale === 'en' ? 'Semantic surface with concentric radius and soft border.' : '遵循语义表面阶梯、同心圆角与柔和描边。'}
        </span>
      </div>
    </Card>,
    formatCode: s => `<Card${propsToJsx([
      ['tone', s.tone, 'surface'],
      ['padding', s.padding, 'md'],
      ['interactive', s.interactive, false],
    ])}>...</Card>`,
  },

  dialog: {
    defaults: { open: false, title: '发布检查清单', description: '确认构建产物与双语契约均已同步。', closeDisabled: false },
    controls: [
      { key: 'title', kind: 'text', zh: '标题', en: 'Title' },
      { key: 'description', kind: 'text', zh: '说明', en: 'Description' },
      { key: 'closeDisabled', kind: 'boolean', zh: '禁用关闭按钮', en: 'Disable close' },
    ],
    render: (state, setState, locale) => <>
      <Button variant="secondary" onClick={() => setState({ open: true })}>
        {locale === 'en' ? 'Open Dialog' : '打开对话框'}
      </Button>
      <Dialog
        open={Boolean(state.open)}
        onOpenChange={next => setState({ open: next })}
        title={String(state.title || 'Dialog')}
        description={String(state.description || '') || undefined}
        closeDisabled={Boolean(state.closeDisabled)}
        footer={<>
          <Button variant="ghost" onClick={() => setState({ open: false })}>
            {locale === 'en' ? 'Cancel' : '取消'}
          </Button>
          <Button onClick={() => setState({ open: false })}>
            {locale === 'en' ? 'Confirm' : '确认'}
          </Button>
        </>}>
        <p style={{ margin: 0, fontSize: 'var(--rd-font-size-sm)', color: 'var(--rd-text-secondary)' }}>
          {locale === 'en' ? 'Focus stays trapped inside until dismissed.' : '焦点在对话框打开期间锁定于内部，关闭后无滚动回焦。'}
        </p>
      </Dialog>
    </>,
    formatCode: s => `<Dialog open={open} onOpenChange={setOpen}${propsToJsx([
      ['title', s.title],
      ['description', s.description, ''],
      ['closeDisabled', s.closeDisabled, false],
    ])} footer={footer}>...</Dialog>`,
  },

  tooltip: {
    defaults: { content: '按 ⌘K 打开全局命令面板' },
    controls: [
      { key: 'content', kind: 'text', zh: '提示文案', en: 'Tooltip content' },
    ],
    render: (state, _setState, locale) => <Tooltip content={String(state.content || 'Tooltip')}>
      <Button variant="secondary">
        {locale === 'en' ? 'Hover or focus me' : '悬停或键盘聚焦'}
      </Button>
    </Tooltip>,
    formatCode: s => `<Tooltip content="${String(s.content || 'Tooltip').replace(/"/g, '&quot;')}">
  <Button variant="secondary">悬停或键盘聚焦</Button>
</Tooltip>`,
  },

  empty: {
    defaults: { align: 'center', title: '暂无匹配条目', description: '尝试调整筛选条件或重置搜索词。', showAction: true },
    controls: [
      { key: 'align', kind: 'select', zh: '对齐方式', en: 'Align', options: [{ value: 'center', label: 'center' }, { value: 'start', label: 'start' }] },
      { key: 'showAction', kind: 'boolean', zh: '展示动作按钮', en: 'Show action' },
      { key: 'title', kind: 'text', zh: '主标题', en: 'Title' },
      { key: 'description', kind: 'text', zh: '补充说明', en: 'Description' },
    ],
    render: (state, _setState, locale) => <div style={{ width: '100%' }}>
      <Empty
        icon={<Inbox size={20} />}
        align={state.align as 'center' | 'start'}
        title={String(state.title || 'Empty')}
        description={String(state.description || '') || undefined}
        action={state.showAction ? <Button size="sm" variant="secondary">{locale === 'en' ? 'Reset filters' : '重置筛选'}</Button> : undefined}
      />
    </div>,
    formatCode: s => `<Empty${propsToJsx([
      ['align', s.align, 'center'],
      ['title', s.title],
      ['description', s.description, ''],
    ])}${s.showAction ? ' action={<Button size="sm" variant="secondary">重置筛选</Button>}' : ''} />`,
  },

  'input-number': {
    defaults: { value: 20, step: 5, surface: 'outline', controls: true, disabled: false },
    controls: [
      { key: 'surface', kind: 'select', zh: '表面', en: 'Surface', options: [{ value: 'outline', label: 'outline' }, { value: 'filled', label: 'filled' }] },
      { key: 'step', kind: 'number', zh: '步长', en: 'Step', min: 1, max: 10, step: 1 },
      { key: 'controls', kind: 'boolean', zh: '步进按钮', en: 'Controls' },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
    ],
    render: (state, setState, locale) => <div style={{ width: 'min(100%, 200px)' }}>
      <InputNumber
        aria-label={locale === 'en' ? 'Page size' : '每页条数'}
        value={Number(state.value)}
        min={5}
        max={50}
        step={Number(state.step)}
        surface={state.surface as 'outline' | 'filled'}
        controls={Boolean(state.controls)}
        disabled={Boolean(state.disabled)}
        onValueChange={next => setState({ value: next ?? 20 })}
      />
    </div>,
    formatCode: s => `<InputNumber${propsToJsx([
      ['value', s.value],
      ['min', 5],
      ['max', 50],
      ['step', s.step, 1],
      ['surface', s.surface, 'outline'],
      ['controls', s.controls, true],
      ['disabled', s.disabled, false],
    ])} onValueChange={setValue} />`,
  },

  'scroll-area': {
    defaults: { fade: true, type: 'hover', maxHeight: 160 },
    controls: [
      { key: 'fade', kind: 'boolean', zh: '边缘渐隐遮罩', en: 'Edge fade mask' },
      { key: 'type', kind: 'select', zh: '滚动条策略', en: 'Scrollbar type', options: ['hover', 'scroll', 'auto', 'always'].map(v => ({ value: v, label: v })) },
      { key: 'maxHeight', kind: 'number', zh: '最大高度 (px)', en: 'Max height', min: 100, max: 240, step: 20 },
    ],
    render: (state, _setState, locale) => <div style={{ width: 'min(100%, 340px)' }}>
      <ScrollArea
        fade={Boolean(state.fade)}
        type={state.type as ScrollAreaType}
        maxHeight={Number(state.maxHeight)}>
        <div style={{ display: 'grid', gap: 6, padding: '2px 10px 2px 2px' }}>
          {scrollRows.map(row => (
            <div key={row.id} style={{ padding: '6px 10px', borderRadius: 'var(--rd-radius-small)', background: 'var(--rd-bg-muted)', fontSize: 'var(--rd-font-size-xs)' }}>
              {locale === 'en' ? row.en : row.zh}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>,
    formatCode: s => `<ScrollArea${propsToJsx([
      ['fade', s.fade, false],
      ['type', s.type, 'hover'],
      ['maxHeight', s.maxHeight],
    ])}>...</ScrollArea>`,
  },

  toast: {
    defaults: { mode: 'promise', tone: 'success', title: '配置已同步到工作区' },
    controls: [
      { key: 'mode', kind: 'select', zh: '调用模式', en: 'Trigger mode', options: [{ value: 'promise', label: 'toast.promise()' }, { value: 'single', label: 'toast()' }] },
      { key: 'tone', kind: 'select', zh: '语义层级', en: 'Tone', options: ['default', 'info', 'success', 'warning', 'danger', 'loading'].map(v => ({ value: v, label: v })) },
      { key: 'title', kind: 'text', zh: '提示文案', en: 'Message' },
    ],
    render: (state, _setState, locale) => <Button
      variant="secondary"
      onClick={() => {
        if (state.mode === 'promise') {
          void toast.promise(
            new Promise<void>(resolve => window.setTimeout(resolve, 700)),
            {
              loading: locale === 'en' ? 'Applying changes…' : '正在同步配置…',
              success: String(state.title || (locale === 'en' ? 'Synced' : '已同步')),
              error: locale === 'en' ? 'Sync failed' : '同步失败',
            },
          );
          return;
        }
        toast({ title: String(state.title || 'Toast'), tone: state.tone as ToastTone });
      }}>
      {state.mode === 'promise'
        ? (locale === 'en' ? 'Run toast.promise()' : '触发 toast.promise()')
        : (locale === 'en' ? 'Trigger toast()' : '触发通知')}
    </Button>,
    formatCode: s => s.mode === 'promise'
      ? `<Button onClick={() => toast.promise(saveTask(), {\n  loading: '正在同步配置…',\n  success: '${String(s.title || '配置已同步').replace(/'/g, "\\'")}',\n  error: '同步失败',\n})}>触发异步通知</Button>`
      : `<Button onClick={() => toast({ title: '${String(s.title || '通知').replace(/'/g, "\\'")}'${s.tone !== 'default' ? `, tone: '${String(s.tone)}'` : ''} })}>触发通知</Button>`,
  },
};
