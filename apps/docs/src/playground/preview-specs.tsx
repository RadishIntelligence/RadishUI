import { useState } from 'react';
import {
  Badge,
  Cascader,
  CheckboxGroup,
  ColorPicker,
  DateRangePicker,
  Image,
  MultiSelect,
  NavMenu,
  TimePicker,
  Transfer,
  TreeSelect,
  type CascaderOption,
  type DateRange,
  type DateRangePreset,
  type MultiSelectOption,
  type NavMenuItem,
  type TransferItem,
  type TreeNode,
} from '@radishintelligence/radish-ui-react';
import { FileText, Layers, ListChecks, PanelsTopLeft } from 'lucide-react';
import type { Locale } from '../model';
import { propsToJsx, type PlaygroundSpec, type PlaygroundState } from './types';

const multiOptions: readonly MultiSelectOption[] = [
  { value: 'tokens', label: 'Tokens', group: 'Core' },
  { value: 'forms', label: 'Forms', group: 'Core' },
  { value: 'table', label: 'DataTable', group: 'Data' },
  { value: 'tree', label: 'Tree', group: 'Data' },
  { value: 'picker', label: 'DatePicker', group: 'Date' },
];

const cascaderOptions: readonly CascaderOption[] = [
  {
    value: 'east',
    label: '华东',
    children: [
      { value: 'sh', label: '上海', children: [{ value: 'pudong', label: '浦东节点' }, { value: 'xuhui', label: '徐汇节点' }] },
      { value: 'hz', label: '杭州', children: [{ value: 'binjiang', label: '滨江节点' }] },
    ],
  },
  {
    value: 'north',
    label: '华北',
    children: [
      { value: 'bj', label: '北京', children: [{ value: 'chaoyang', label: '朝阳节点' }] },
    ],
  },
];

const rangePresetsZh: readonly DateRangePreset[] = [
  { label: '近 7 天', value: ['2026-12-20', '2026-12-26'] },
  { label: '整个 12 月', value: ['2026-12-01', '2026-12-31'] },
];

const rangePresetsEn: readonly DateRangePreset[] = [
  { label: 'Last 7 days', value: ['2026-12-20', '2026-12-26'] },
  { label: 'Full Dec', value: ['2026-12-01', '2026-12-31'] },
];

const treeSelectNodes: readonly TreeNode[] = [
  {
    key: 'packages',
    label: 'packages',
    children: [
      { key: 'tokens', label: 'tokens' },
      { key: 'react', label: 'react' },
    ],
  },
  {
    key: 'apps',
    label: 'apps',
    children: [
      { key: 'docs', label: 'docs' },
    ],
  },
];

const transferItems: readonly TransferItem[] = [
  { key: 'tokens', label: 'tokens', description: 'CSS variables' },
  { key: 'forms', label: 'forms', description: 'Fields & selects' },
  { key: 'dates', label: 'dates', description: 'Native Intl' },
  { key: 'data', label: 'data', description: 'Tree & DataTable' },
];

const previewArtwork = [
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'%3E",
  "%3Cdefs%3E%3ClinearGradient id='pg' x1='0' y1='0' x2='1' y2='1'%3E",
  "%3Cstop offset='0%25' stop-color='%230F766E'/%3E%3Cstop offset='100%25' stop-color='%2316A34A'/%3E",
  "%3C/linearGradient%3E%3C/defs%3E%3Crect width='640' height='360' fill='url(%23pg)'/%3E",
  "%3Ccircle cx='500' cy='96' r='64' fill='rgba(255,255,255,0.18)'/%3E",
  "%3Crect x='48' y='210' width='220' height='22' rx='11' fill='rgba(255,255,255,0.88)'/%3E",
  "%3Crect x='48' y='248' width='156' height='14' rx='7' fill='rgba(255,255,255,0.52)'/%3E%3C/svg%3E",
].join('');

function MultiSelectStage({ state, locale }: { state: PlaygroundState; locale: Locale }) {
  const [selected, setSelected] = useState<string[]>(['tokens', 'forms', 'table']);
  const maxTagCount = state.maxTagCount === 'all' ? undefined : Number(state.maxTagCount);
  return <div style={{ width: 'min(100%, 320px)' }}>
    <MultiSelect
      label={locale !== 'en' ? '演练多选下拉' : 'Playground multi-select'}
      options={multiOptions}
      value={selected}
      onValueChange={setSelected}
      surface={state.surface as 'outline' | 'filled'}
      maxTagCount={maxTagCount}
      clearable={Boolean(state.clearable)}
      disabled={Boolean(state.disabled)}
    />
  </div>;
}

function CascaderStage({ state, locale }: { state: PlaygroundState; locale: Locale }) {
  const [path, setPath] = useState<string[]>(['east', 'sh', 'pudong']);
  return <div style={{ width: 'min(100%, 300px)' }}>
    <Cascader
      label={locale !== 'en' ? '演练级联选择' : 'Playground cascader'}
      options={cascaderOptions}
      value={path}
      onValueChange={next => setPath(next)}
      expandTrigger={state.expandTrigger as 'click' | 'hover'}
      changeOnSelect={Boolean(state.changeOnSelect)}
      surface={state.surface as 'outline' | 'filled'}
      clearable={Boolean(state.clearable)}
      disabled={Boolean(state.disabled)}
    />
  </div>;
}

function DateRangeStage({ state, locale }: { state: PlaygroundState; locale: Locale }) {
  const [range, setRange] = useState<DateRange | null>(['2026-12-20', '2026-12-26']);
  const zh = locale !== 'en';
  return <div style={{ width: 'min(100%, 300px)' }}>
    <DateRangePicker
      label={zh ? '演练日期区间' : 'Playground date range'}
      value={range}
      onValueChange={setRange}
      surface={state.surface as 'outline' | 'filled'}
      weekStartsOn={Number(state.weekStartsOn) as 0 | 1}
      presets={state.showPresets ? (zh ? rangePresetsZh : rangePresetsEn) : undefined}
      clearable={Boolean(state.clearable)}
      disabled={Boolean(state.disabled)}
    />
  </div>;
}

function TreeSelectStage({ state, locale }: { state: PlaygroundState; locale: Locale }) {
  const [singleVal, setSingleVal] = useState<string | null>('react');
  const [multiVal, setMultiVal] = useState<string[]>(['tokens', 'docs']);
  const multiple = Boolean(state.multiple);
  return <div style={{ width: 'min(100%, 300px)' }}>
    <TreeSelect
      key={multiple ? 'multi' : 'single'}
      label={locale !== 'en' ? '演练树形选择' : 'Playground tree select'}
      nodes={treeSelectNodes}
      multiple={multiple}
      maxTagCount={2}
      searchable={Boolean(state.searchable)}
      surface={state.surface as 'outline' | 'filled'}
      clearable={Boolean(state.clearable)}
      disabled={Boolean(state.disabled)}
      value={multiple ? multiVal : singleVal}
      onValueChange={next => {
        if (multiple) setMultiVal(Array.isArray(next) ? next : []);
        else setSingleVal(typeof next === 'string' ? next : null);
      }}
    />
  </div>;
}

function TransferStage({ state, locale }: { state: PlaygroundState; locale: Locale }) {
  const [targets, setTargets] = useState<string[]>(['tokens']);
  return <div style={{ width: '100%' }}>
    <Transfer
      label={locale !== 'en' ? '演练穿梭框' : 'Playground transfer'}
      dataSource={transferItems}
      targetKeys={targets}
      onChange={keys => setTargets(keys)}
      searchable={Boolean(state.searchable)}
      disabled={Boolean(state.disabled)}
    />
  </div>;
}

function NavMenuStage({ state, locale }: { state: PlaygroundState; locale: Locale }) {
  const [selected, setSelected] = useState('forms');
  const zh = locale !== 'en';
  const showBadges = Boolean(state.showBadges);
  const items: readonly NavMenuItem[] = [
    { key: 'overview', label: zh ? '概览' : 'Overview', icon: <PanelsTopLeft size={16} /> },
    {
      key: 'components',
      label: zh ? '组件体系' : 'Components',
      icon: <Layers size={16} />,
      children: [
        {
          key: 'forms',
          label: zh ? '表单选择' : 'Forms',
          badge: showBadges ? <Badge count={12} tone="neutral" /> : undefined,
        },
        { key: 'data', label: zh ? '数据引擎' : 'Data' },
      ],
    },
    { key: 'docs', label: zh ? '规范文档' : 'Docs', icon: <FileText size={16} /> },
    { key: 'checks', label: zh ? '验证门禁' : 'Checks', icon: <ListChecks size={16} />, disabled: true },
  ];

  return <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
    <NavMenu
      label={zh ? '演练侧栏导航' : 'Playground nav menu'}
      items={items}
      collapsed={Boolean(state.collapsed)}
      selectedKey={selected}
      defaultOpenKeys={['components']}
      onSelect={key => setSelected(key)}
    />
  </div>;
}

function CheckboxGroupStage({ state, locale }: { state: PlaygroundState; locale: Locale }) {
  const [values, setValues] = useState<string[]>(['tokens', 'react']);
  const zh = locale !== 'en';
  return <CheckboxGroup
    label={zh ? '演练多选组' : 'Playground checkbox group'}
    value={values}
    onValueChange={setValues}
    orientation={state.orientation as 'vertical' | 'horizontal'}
    disabled={Boolean(state.disabled)}
    options={[
      { value: 'tokens', label: zh ? '语义令牌' : 'Tokens' },
      { value: 'react', label: zh ? 'React 组件' : 'React components' },
      { value: 'docs', label: zh ? '展示文档' : 'Docs site' },
    ]}
  />;
}

export const previewPlaygrounds: Record<string, PlaygroundSpec> = {
  'multi-select': {
    defaults: { surface: 'outline', maxTagCount: '2', clearable: true, disabled: false },
    controls: [
      {
        key: 'surface', kind: 'select', zh: '表面', en: 'Surface',
        options: [{ value: 'outline', label: 'outline' }, { value: 'filled', label: 'filled' }],
      },
      {
        key: 'maxTagCount', kind: 'select', zh: '标签上限', en: 'Max tags',
        options: [{ value: '1', label: '1' }, { value: '2', label: '2' }, { value: 'all', label: 'all' }],
      },
      { key: 'clearable', kind: 'boolean', zh: '可清除', en: 'Clearable' },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
    ],
    render: (state, _setState, locale) => <MultiSelectStage state={state} locale={locale} />,
    formatCode: s => `<MultiSelect${propsToJsx([
      ['surface', s.surface, 'outline'],
      ['maxTagCount', s.maxTagCount === 'all' ? undefined : Number(s.maxTagCount)],
      ['clearable', s.clearable, true],
      ['disabled', s.disabled, false],
    ])} options={options} value={values} onValueChange={setValues} />`,
  },

  cascader: {
    defaults: {
      expandTrigger: 'click',
      changeOnSelect: false,
      surface: 'outline',
      clearable: true,
      disabled: false,
    },
    controls: [
      {
        key: 'expandTrigger', kind: 'select', zh: '展开方式', en: 'Expand trigger',
        options: [{ value: 'click', label: 'click' }, { value: 'hover', label: 'hover' }],
      },
      { key: 'changeOnSelect', kind: 'boolean', zh: '任意级可选', en: 'Change on select' },
      {
        key: 'surface', kind: 'select', zh: '表面', en: 'Surface',
        options: [{ value: 'outline', label: 'outline' }, { value: 'filled', label: 'filled' }],
      },
      { key: 'clearable', kind: 'boolean', zh: '可清除', en: 'Clearable' },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
    ],
    render: (state, _setState, locale) => <CascaderStage state={state} locale={locale} />,
    formatCode: s => `<Cascader${propsToJsx([
      ['expandTrigger', s.expandTrigger, 'click'],
      ['changeOnSelect', s.changeOnSelect, false],
      ['surface', s.surface, 'outline'],
      ['clearable', s.clearable, true],
      ['disabled', s.disabled, false],
    ])} options={options} value={path} onValueChange={setPath} />`,
  },

  'color-picker': {
    defaults: { value: '#16A34A', surface: 'outline', showText: true, showPresets: true, disabled: false },
    controls: [
      {
        key: 'surface', kind: 'select', zh: '表面', en: 'Surface',
        options: [{ value: 'outline', label: 'outline' }, { value: 'filled', label: 'filled' }],
      },
      { key: 'showText', kind: 'boolean', zh: '显示 HEX', en: 'Show HEX' },
      { key: 'showPresets', kind: 'boolean', zh: '显示预设', en: 'Show presets' },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
    ],
    render: (state, setState, locale) => <ColorPicker
      label={locale !== 'en' ? '演练颜色选择' : 'Playground color picker'}
      value={String(state.value)}
      onValueChange={next => setState({ value: next })}
      surface={state.surface as 'outline' | 'filled'}
      showText={Boolean(state.showText)}
      presets={state.showPresets ? undefined : []}
      disabled={Boolean(state.disabled)}
    />,
    formatCode: s => `<ColorPicker${propsToJsx([
      ['value', s.value],
      ['surface', s.surface, 'outline'],
      ['showText', s.showText, true],
      ['disabled', s.disabled, false],
    ])}${s.showPresets ? '' : ' presets={[]}'} onValueChange={setColor} />`,
  },

  'date-range-picker': {
    defaults: { surface: 'outline', weekStartsOn: '1', showPresets: true, clearable: true, disabled: false },
    controls: [
      {
        key: 'surface', kind: 'select', zh: '表面', en: 'Surface',
        options: [{ value: 'outline', label: 'outline' }, { value: 'filled', label: 'filled' }],
      },
      {
        key: 'weekStartsOn', kind: 'select', zh: '周起始日', en: 'Week starts on',
        options: [{ value: '1', label: '1 (Mon)' }, { value: '0', label: '0 (Sun)' }],
      },
      { key: 'showPresets', kind: 'boolean', zh: '快捷预设', en: 'Presets' },
      { key: 'clearable', kind: 'boolean', zh: '可清除', en: 'Clearable' },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
    ],
    render: (state, _setState, locale) => <DateRangeStage state={state} locale={locale} />,
    formatCode: s => `<DateRangePicker${propsToJsx([
      ['surface', s.surface, 'outline'],
      ['weekStartsOn', Number(s.weekStartsOn), 1],
      ['clearable', s.clearable, true],
      ['disabled', s.disabled, false],
    ])}${s.showPresets ? ' presets={presets}' : ''} value={range} onValueChange={setRange} />`,
  },

  'time-picker': {
    defaults: {
      value: '10:30',
      showSeconds: false,
      minuteStep: '5',
      showNow: true,
      surface: 'outline',
      clearable: true,
      disabled: false,
    },
    controls: [
      { key: 'showSeconds', kind: 'boolean', zh: '显示秒列', en: 'Show seconds' },
      {
        key: 'minuteStep', kind: 'select', zh: '分钟步长', en: 'Minute step',
        options: [{ value: '1', label: '1' }, { value: '5', label: '5' }, { value: '15', label: '15' }],
      },
      { key: 'showNow', kind: 'boolean', zh: '此刻快捷项', en: 'Show now' },
      {
        key: 'surface', kind: 'select', zh: '表面', en: 'Surface',
        options: [{ value: 'outline', label: 'outline' }, { value: 'filled', label: 'filled' }],
      },
      { key: 'clearable', kind: 'boolean', zh: '可清除', en: 'Clearable' },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
    ],
    render: (state, setState, locale) => <div style={{ width: 'min(100%, 240px)' }}>
      <TimePicker
        label={locale !== 'en' ? '演练时间选择' : 'Playground time picker'}
        value={String(state.value) || null}
        onValueChange={next => setState({ value: next ?? '' })}
        showSeconds={Boolean(state.showSeconds)}
        minuteStep={Number(state.minuteStep)}
        showNow={Boolean(state.showNow)}
        surface={state.surface as 'outline' | 'filled'}
        clearable={Boolean(state.clearable)}
        disabled={Boolean(state.disabled)}
      />
    </div>,
    formatCode: s => `<TimePicker${propsToJsx([
      ['value', String(s.value) || undefined],
      ['showSeconds', s.showSeconds, false],
      ['minuteStep', Number(s.minuteStep), 1],
      ['showNow', s.showNow, true],
      ['surface', s.surface, 'outline'],
      ['clearable', s.clearable, true],
      ['disabled', s.disabled, false],
    ])} onValueChange={setTime} />`,
  },

  'tree-select': {
    defaults: { multiple: true, searchable: true, surface: 'outline', clearable: true, disabled: false },
    controls: [
      { key: 'multiple', kind: 'boolean', zh: '多选级联', en: 'Multiple' },
      { key: 'searchable', kind: 'boolean', zh: '内置搜索', en: 'Searchable' },
      {
        key: 'surface', kind: 'select', zh: '表面', en: 'Surface',
        options: [{ value: 'outline', label: 'outline' }, { value: 'filled', label: 'filled' }],
      },
      { key: 'clearable', kind: 'boolean', zh: '可清除', en: 'Clearable' },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
    ],
    render: (state, _setState, locale) => <TreeSelectStage state={state} locale={locale} />,
    formatCode: s => `<TreeSelect${propsToJsx([
      ['multiple', s.multiple, false],
      ['searchable', s.searchable, true],
      ['surface', s.surface, 'outline'],
      ['clearable', s.clearable, true],
      ['disabled', s.disabled, false],
    ])} nodes={nodes} value={value} onValueChange={setValue} />`,
  },

  transfer: {
    defaults: { searchable: true, disabled: false },
    controls: [
      { key: 'searchable', kind: 'boolean', zh: '双栏搜索', en: 'Searchable' },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
    ],
    render: (state, _setState, locale) => <TransferStage state={state} locale={locale} />,
    formatCode: s => `<Transfer${propsToJsx([
      ['searchable', s.searchable, false],
      ['disabled', s.disabled, false],
    ])} dataSource={items} targetKeys={targetKeys} onChange={setTargetKeys} />`,
  },

  'nav-menu': {
    defaults: { collapsed: false, showBadges: true },
    controls: [
      { key: 'collapsed', kind: 'boolean', zh: '收起图标轨', en: 'Collapsed' },
      { key: 'showBadges', kind: 'boolean', zh: '显示角标', en: 'Show badges' },
    ],
    render: (state, _setState, locale) => <NavMenuStage state={state} locale={locale} />,
    formatCode: s => `<NavMenu${propsToJsx([
      ['collapsed', s.collapsed, false],
      ['label', '侧栏导航'],
    ])} items={items} selectedKey={key} onSelect={setKey} />`,
  },

  image: {
    defaults: { fit: 'cover', rounded: true, preview: true, broken: false },
    controls: [
      {
        key: 'fit', kind: 'select', zh: '裁剪模式', en: 'Object fit',
        options: ['cover', 'contain', 'fill', 'none'].map(v => ({ value: v, label: v })),
      },
      { key: 'rounded', kind: 'boolean', zh: '圆角', en: 'Rounded' },
      { key: 'preview', kind: 'boolean', zh: '灯箱预览', en: 'Lightbox preview' },
      { key: 'broken', kind: 'boolean', zh: '模拟失效地址', en: 'Broken src' },
    ],
    render: (state, _setState, locale) => <Image
      src={state.broken ? 'invalid://playground-broken' : previewArtwork}
      alt={locale !== 'en' ? '演练预览图' : 'Playground preview artwork'}
      width={240}
      height={136}
      fit={state.fit as 'cover' | 'contain' | 'fill' | 'none'}
      rounded={Boolean(state.rounded)}
      preview={Boolean(state.preview)}
    />,
    formatCode: s => `<Image${propsToJsx([
      ['src', s.broken ? 'invalid://broken' : '/preview.svg'],
      ['alt', '语义视觉预览'],
      ['width', 240],
      ['height', 136],
      ['fit', s.fit, 'cover'],
      ['rounded', s.rounded, true],
      ['preview', s.preview, true],
    ])} />`,
  },

  'checkbox-group': {
    defaults: { orientation: 'horizontal', disabled: false },
    controls: [
      {
        key: 'orientation', kind: 'select', zh: '排列方向', en: 'Orientation',
        options: [{ value: 'horizontal', label: 'horizontal' }, { value: 'vertical', label: 'vertical' }],
      },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
    ],
    render: (state, _setState, locale) => <CheckboxGroupStage state={state} locale={locale} />,
    formatCode: s => `<CheckboxGroup${propsToJsx([
      ['orientation', s.orientation, 'vertical'],
      ['disabled', s.disabled, false],
    ])} options={options} value={values} onValueChange={setValues} />`,
  },
};
