import { useState } from 'react';
import {
  Button,
  DataTable,
  DatePicker,
  Drawer,
  Popconfirm,
  Spin,
  StatusBadge,
  Tabs,
  TabsContent,
  TabsList,
  Timeline,
  Tree,
  type DataTableColumn,
  type DrawerSide,
  type DrawerSize,
  type PopconfirmTone,
  type SpinSize,
  type StatusTone,
  type TableDensity,
  type TreeNode,
} from '@radishintelligence/radish-ui-react';
import type { Locale } from '../model';
import { propsToJsx, type PlaygroundSpec, type PlaygroundState } from './types';

interface TaskRow {
  id: string;
  name: string;
  status: 'ready' | 'review' | 'failed';
  latency: number;
}

const sampleTasks: readonly TaskRow[] = [
  { id: 'job-1', name: 'token-sync', status: 'ready', latency: 42 },
  { id: 'job-2', name: 'docs-build', status: 'review', latency: 118 },
  { id: 'job-3', name: 'visual-diff', status: 'failed', latency: 265 },
];

const statusToneMap: Record<TaskRow['status'], StatusTone> = {
  ready: 'success',
  review: 'warning',
  failed: 'danger',
};

const sampleTreeNodes: readonly TreeNode[] = [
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

function PopconfirmStage({ state, locale }: { state: PlaygroundState; locale: Locale }) {
  const [confirmed, setConfirmed] = useState(0);
  const tone = state.tone as PopconfirmTone;
  const zh = locale !== 'en';
  const triggerVariant = tone === 'danger' ? 'danger-soft' : 'secondary';

  return <div className="doc-example-stack" style={{ alignItems: 'center' }}>
    <Popconfirm
      tone={tone}
      side={state.side as 'top' | 'right' | 'bottom' | 'left'}
      disabled={Boolean(state.disabled)}
      title={String(state.title || (zh ? '确认清理构建缓存？' : 'Clear build cache?'))}
      description={zh ? '操作后下次构建会重新生成产物。' : 'Next build will regenerate artifacts.'}
      onConfirm={() => setConfirmed(count => count + 1)}
      trigger={
        <Button size="sm" variant={triggerVariant} disabled={Boolean(state.disabled)}>
          {zh ? '触发气泡确认' : 'Open popconfirm'}
        </Button>
      }
    />
    <span className="doc-example-note">
      {confirmed > 0
        ? (zh ? `已确认 ${confirmed} 次` : `Confirmed ${confirmed} time(s)`)
        : (zh ? '点击按钮预览气泡方位与语义' : 'Click to inspect placement and tone')}
    </span>
  </div>;
}

function DataTableStage({ state, locale }: { state: PlaygroundState; locale: Locale }) {
  const [selected, setSelected] = useState<string[]>(['job-1']);
  const zh = locale !== 'en';
  const statusLabel: Record<TaskRow['status'], string> = zh
    ? { ready: '通过', review: '待核对', failed: '异常' }
    : { ready: 'Ready', review: 'Review', failed: 'Failed' };

  const columns: readonly DataTableColumn<TaskRow>[] = [
    { key: 'name', title: zh ? '任务' : 'Task', dataIndex: 'name', sortable: true, hideable: false },
    {
      key: 'status',
      title: zh ? '状态' : 'Status',
      dataIndex: 'status',
      filters: [
        { label: statusLabel.ready, value: 'ready' },
        { label: statusLabel.review, value: 'review' },
        { label: statusLabel.failed, value: 'failed' },
      ],
      render: value => {
        const key = value as TaskRow['status'];
        return <StatusBadge tone={statusToneMap[key]}>{statusLabel[key]}</StatusBadge>;
      },
    },
    {
      key: 'latency',
      title: zh ? '耗时 (ms)' : 'Latency (ms)',
      dataIndex: 'latency',
      align: 'right',
      sortable: true,
    },
  ];

  return <div style={{ width: '100%', minWidth: 0, overflowX: 'auto' }}>
    <DataTable<TaskRow>
      label={zh ? '演练任务数据表' : 'Playground task table'}
      columns={columns}
      data={state.empty ? [] : sampleTasks}
      rowKey="id"
      density={state.density as TableDensity}
      loading={Boolean(state.loading)}
      columnVisibility={Boolean(state.columnVisibility)}
      emptyText={zh ? '暂无匹配任务记录' : 'No matching task records'}
      rowSelection={state.selectable ? {
        selectedRowKeys: selected,
        onChange: keys => setSelected(keys),
      } : undefined}
    />
  </div>;
}

function TreeStage({ state, locale }: { state: PlaygroundState; locale: Locale }) {
  const [checked, setChecked] = useState<string[]>(['tokens']);
  const zh = locale !== 'en';

  return <div style={{ width: 'min(100%, 300px)', display: 'grid', gap: 8 }}>
    <Tree
      key={String(state.defaultExpandAll)}
      label={zh ? '演练模块树' : 'Playground module tree'}
      nodes={sampleTreeNodes}
      defaultExpandAll={Boolean(state.defaultExpandAll)}
      checkable={Boolean(state.checkable)}
      checkStrictly={Boolean(state.checkStrictly)}
      searchable={Boolean(state.searchable)}
      checkedKeys={state.checkable ? checked : undefined}
      onCheckedKeysChange={keys => setChecked(keys)}
    />
    {Boolean(state.checkable) && (
      <span className="doc-example-note">
        {zh ? `已勾选 ${checked.length} 项` : `${checked.length} selected`}
      </span>
    )}
  </div>;
}

function TabsStage({ state, locale }: { state: PlaygroundState; locale: Locale }) {
  const zh = locale !== 'en';
  const [tabs, setTabs] = useState([
    { value: 'overview', zh: '概览', en: 'Overview', closable: false },
    { value: 'tokens', zh: '令牌', en: 'Tokens', closable: true },
    { value: 'audit', zh: '审计', en: 'Audit', closable: true },
  ]);
  const [active, setActive] = useState('overview');
  const [seq, setSeq] = useState(1);

  const items = tabs.map(item => ({
    value: item.value,
    label: zh ? item.zh : item.en,
    closable: item.closable,
  }));

  function handleAdd() {
    const id = `tab-${seq}`;
    setTabs(prev => [...prev, { value: id, zh: `新视图 ${seq}`, en: `View ${seq}`, closable: true }]);
    setActive(id);
    setSeq(n => n + 1);
  }

  function handleRemove(target: string) {
    setTabs(prev => {
      const next = prev.filter(item => item.value !== target);
      if (active === target && next.length > 0) setActive(next[0].value);
      return next;
    });
  }

  return <div style={{ width: 'min(100%, 360px)' }}>
    <Tabs
      value={active}
      onValueChange={setActive}
      orientation={state.orientation as 'horizontal' | 'vertical'}>
      <TabsList
        label={zh ? '演练标签页' : 'Playground tabs'}
        size={state.size as 'sm' | 'md' | 'lg'}
        editable={Boolean(state.editable)}
        onAdd={state.editable ? handleAdd : undefined}
        onRemove={state.editable ? handleRemove : undefined}
        items={items}
      />
      {tabs.map(item => (
        <TabsContent key={item.value} value={item.value}>
          <div className="doc-example-note" style={{ paddingTop: 10 }}>
            {zh ? `当前面板：${item.zh}` : `Active panel: ${item.en}`}
          </div>
        </TabsContent>
      ))}
    </Tabs>
  </div>;
}

function DrawerStage({ state, locale }: { state: PlaygroundState; locale: Locale }) {
  const [open, setOpen] = useState(false);
  const zh = locale !== 'en';
  const side = state.side as DrawerSide;
  const size = state.size as DrawerSize;

  return <div className="doc-example-stack" style={{ alignItems: 'center' }}>
    <Button size="sm" variant="primary" onClick={() => setOpen(true)}>
      {zh ? '打开演练抽屉' : 'Open playground drawer'}
    </Button>
    <span className="doc-example-note">
      {`${side} / ${size}`}
    </span>
    <Drawer
      open={open}
      onOpenChange={setOpen}
      side={side}
      size={size}
      closeDisabled={Boolean(state.closeDisabled)}
      closeLabel={zh ? '关闭抽屉' : 'Close drawer'}
      title={String(state.title || (zh ? '节点详情抽屉' : 'Node details drawer'))}
      footer={
        <Button size="sm" variant="primary" onClick={() => setOpen(false)}>
          {zh ? '完成并关闭' : 'Done'}
        </Button>
      }>
      <p className="doc-example-note">
        {zh
          ? `方位 ${side}、尺寸档位 ${size}；关闭后焦点将自动回到触发按钮。`
          : `Placement ${side}, size ${size}; focus returns to the trigger on close.`}
      </p>
    </Drawer>
  </div>;
}

export const enterprisePlaygrounds: Record<string, PlaygroundSpec> = {
  popconfirm: {
    defaults: { tone: 'warning', side: 'top', disabled: false, title: '确认清理构建缓存？' },
    controls: [
      {
        key: 'tone', kind: 'select', zh: '语义色', en: 'Tone',
        options: ['warning', 'danger', 'info'].map(v => ({ value: v, label: v })),
      },
      {
        key: 'side', kind: 'select', zh: '弹出方位', en: 'Side',
        options: ['top', 'right', 'bottom', 'left'].map(v => ({ value: v, label: v })),
      },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
      { key: 'title', kind: 'text', zh: '确认问题', en: 'Title' },
    ],
    render: (state, _setState, locale) => <PopconfirmStage state={state} locale={locale} />,
    formatCode: s => `<Popconfirm${propsToJsx([
      ['tone', s.tone, 'warning'],
      ['side', s.side, 'top'],
      ['disabled', s.disabled, false],
      ['title', s.title],
    ])} trigger={<Button variant="secondary">触发确认</Button>} onConfirm={handleConfirm} />`,
  },

  spin: {
    defaults: { spinning: true, size: 'md', wrapped: true, tip: '正在同步配置…' },
    controls: [
      { key: 'spinning', kind: 'boolean', zh: '加载中', en: 'Spinning' },
      {
        key: 'size', kind: 'select', zh: '尺寸', en: 'Size',
        options: ['sm', 'md', 'lg'].map(v => ({ value: v, label: v })),
      },
      { key: 'wrapped', kind: 'boolean', zh: '容器遮罩', en: 'Wrap container' },
      { key: 'tip', kind: 'text', zh: '提示文案', en: 'Tip' },
    ],
    render: (state, _setState, locale) => {
      const zh = locale !== 'en';
      const tip = String(state.tip || '').trim() || undefined;
      if (!state.wrapped) {
        return <Spin
          spinning={Boolean(state.spinning)}
          size={state.size as SpinSize}
          tip={tip}
        />;
      }
      return <div style={{ width: 'min(100%, 320px)' }}>
        <Spin
          spinning={Boolean(state.spinning)}
          size={state.size as SpinSize}
          tip={tip}>
          <div style={{
            padding: 16,
            borderRadius: 'var(--rd-radius-md)',
            border: '1px solid var(--rd-color-border)',
            background: 'var(--rd-color-bg-elevated)',
          }}>
            <strong>{zh ? '同步任务面板' : 'Sync status panel'}</strong>
            <p className="doc-example-note" style={{ marginTop: 6 }}>
              {zh ? '关闭 spinning 查看容器底层内容。' : 'Toggle spinning off to inspect content.'}
            </p>
          </div>
        </Spin>
      </div>;
    },
    formatCode: s => {
      const attrs = propsToJsx([
        ['spinning', s.spinning, true],
        ['size', s.size, 'md'],
        ['tip', String(s.tip || '').trim() || undefined],
      ]);
      return s.wrapped
        ? `<Spin${attrs}>\n  <PanelContent />\n</Spin>`
        : `<Spin${attrs} />`;
    },
  },

  timeline: {
    defaults: { reverse: false, showPending: true, pendingText: '等待视觉回归确认…' },
    controls: [
      { key: 'reverse', kind: 'boolean', zh: '倒序排列', en: 'Reverse' },
      { key: 'showPending', kind: 'boolean', zh: '进行中节点', en: 'Show pending' },
      { key: 'pendingText', kind: 'text', zh: '进行中文案', en: 'Pending text' },
    ],
    render: (state, _setState, locale) => {
      const zh = locale !== 'en';
      return <div style={{ width: 'min(100%, 340px)' }}>
        <Timeline
          label={zh ? '发布演练时间轴' : 'Release playground timeline'}
          reverse={Boolean(state.reverse)}
          pending={state.showPending ? String(state.pendingText || 'Pending…') : undefined}
          items={zh ? [
            { time: '10:00', title: '生成设计令牌', tone: 'success' },
            { time: '10:15', title: '运行单测与构建', tone: 'accent' },
            { time: '10:30', title: '核对窄屏截图', tone: 'warning' },
          ] : [
            { time: '10:00', title: 'Generate design tokens', tone: 'success' },
            { time: '10:15', title: 'Run unit tests & build', tone: 'accent' },
            { time: '10:30', title: 'Verify narrow viewports', tone: 'warning' },
          ]}
        />
      </div>;
    },
    formatCode: s => `<Timeline${propsToJsx([
      ['reverse', s.reverse, false],
      ['pending', s.showPending ? s.pendingText : undefined],
      ['label', '发布进度'],
    ])} items={events} />`,
  },

  'data-table': {
    defaults: { density: 'standard', loading: false, selectable: true, columnVisibility: true, empty: false },
    controls: [
      {
        key: 'density', kind: 'select', zh: '行高密度', en: 'Density',
        options: ['compact', 'standard', 'spacious'].map(v => ({ value: v, label: v })),
      },
      { key: 'loading', kind: 'boolean', zh: '加载遮罩', en: 'Loading' },
      { key: 'selectable', kind: 'boolean', zh: '行多选', en: 'Row selection' },
      { key: 'columnVisibility', kind: 'boolean', zh: '列显隐工具栏', en: 'Column visibility' },
      { key: 'empty', kind: 'boolean', zh: '空数据态', en: 'Empty data' },
    ],
    render: (state, _setState, locale) => <DataTableStage state={state} locale={locale} />,
    formatCode: s => `<DataTable${propsToJsx([
      ['label', '任务列表'],
      ['density', s.density, 'standard'],
      ['loading', s.loading, false],
      ['columnVisibility', s.columnVisibility, false],
    ])} columns={columns} data={${s.empty ? '[]' : 'rows'}} rowKey="id"${
      s.selectable ? ' rowSelection={{ selectedRowKeys, onChange }}' : ''
    } />`,
  },

  'date-picker': {
    defaults: {
      value: '2026-12-25',
      surface: 'outline',
      weekStartsOn: '1',
      allowInput: false,
      showToday: true,
      clearable: true,
      readOnly: false,
      disabled: false,
    },
    controls: [
      {
        key: 'surface', kind: 'select', zh: '表面', en: 'Surface',
        options: [{ value: 'outline', label: 'outline' }, { value: 'filled', label: 'filled' }],
      },
      {
        key: 'weekStartsOn', kind: 'select', zh: '周起始日', en: 'Week starts on',
        options: [{ value: '1', label: '1 (Mon)' }, { value: '0', label: '0 (Sun)' }],
      },
      { key: 'allowInput', kind: 'boolean', zh: '允许手输', en: 'Allow input' },
      { key: 'showToday', kind: 'boolean', zh: '今天快捷项', en: 'Show today' },
      { key: 'clearable', kind: 'boolean', zh: '可清除', en: 'Clearable' },
      { key: 'readOnly', kind: 'boolean', zh: '只读', en: 'Read-only' },
      { key: 'disabled', kind: 'boolean', zh: '禁用', en: 'Disabled' },
    ],
    render: (state, setState, locale) => <div style={{ width: 'min(100%, 260px)' }}>
      <DatePicker
        label={locale !== 'en' ? '演练日期选择' : 'Playground date picker'}
        value={String(state.value) || null}
        onValueChange={next => setState({ value: next ?? '' })}
        surface={state.surface as 'outline' | 'filled'}
        weekStartsOn={Number(state.weekStartsOn) as 0 | 1}
        allowInput={Boolean(state.allowInput)}
        showToday={Boolean(state.showToday)}
        clearable={Boolean(state.clearable)}
        readOnly={Boolean(state.readOnly)}
        disabled={Boolean(state.disabled)}
      />
    </div>,
    formatCode: s => `<DatePicker${propsToJsx([
      ['value', String(s.value) || undefined],
      ['surface', s.surface, 'outline'],
      ['weekStartsOn', Number(s.weekStartsOn), 1],
      ['allowInput', s.allowInput, false],
      ['showToday', s.showToday, true],
      ['clearable', s.clearable, true],
      ['readOnly', s.readOnly, false],
      ['disabled', s.disabled, false],
    ])} onValueChange={setDate} />`,
  },

  tree: {
    defaults: { checkable: true, checkStrictly: false, searchable: true, defaultExpandAll: true },
    controls: [
      { key: 'checkable', kind: 'boolean', zh: '显示复选框', en: 'Checkable' },
      { key: 'checkStrictly', kind: 'boolean', zh: '父子独立勾选', en: 'Check strictly' },
      { key: 'searchable', kind: 'boolean', zh: '内置搜索', en: 'Searchable' },
      { key: 'defaultExpandAll', kind: 'boolean', zh: '默认全展开', en: 'Expand all' },
    ],
    render: (state, _setState, locale) => <TreeStage state={state} locale={locale} />,
    formatCode: s => `<Tree${propsToJsx([
      ['checkable', s.checkable, false],
      ['checkStrictly', s.checkable ? s.checkStrictly : undefined, false],
      ['searchable', s.searchable, false],
      ['defaultExpandAll', s.defaultExpandAll, false],
    ])} nodes={nodes} />`,
  },

  tabs: {
    defaults: { size: 'md', orientation: 'horizontal', editable: false },
    controls: [
      {
        key: 'size', kind: 'select', zh: '尺寸', en: 'Size',
        options: ['sm', 'md', 'lg'].map(v => ({ value: v, label: v })),
      },
      {
        key: 'orientation', kind: 'select', zh: '方向', en: 'Orientation',
        options: [{ value: 'horizontal', label: 'horizontal' }, { value: 'vertical', label: 'vertical' }],
      },
      { key: 'editable', kind: 'boolean', zh: '可增删标签', en: 'Editable' },
    ],
    render: (state, _setState, locale) => <TabsStage state={state} locale={locale} />,
    formatCode: s => `<Tabs${propsToJsx([
      ['orientation', s.orientation, 'horizontal'],
    ])} value={tab} onValueChange={setTab}>\n  <TabsList${propsToJsx([
      ['label', '视图切换'],
      ['size', s.size, 'md'],
      ['editable', s.editable, false],
    ])} items={items} />\n</Tabs>`,
  },

  drawer: {
    defaults: { side: 'right', size: 'md', closeDisabled: false, title: '节点详情抽屉' },
    controls: [
      {
        key: 'side', kind: 'select', zh: '弹出方位', en: 'Side',
        options: ['right', 'left', 'top', 'bottom'].map(v => ({ value: v, label: v })),
      },
      {
        key: 'size', kind: 'select', zh: '尺寸档位', en: 'Size',
        options: ['sm', 'md', 'lg'].map(v => ({ value: v, label: v })),
      },
      { key: 'closeDisabled', kind: 'boolean', zh: '禁用关闭按钮', en: 'Close disabled' },
      { key: 'title', kind: 'text', zh: '标题', en: 'Title' },
    ],
    render: (state, _setState, locale) => <DrawerStage state={state} locale={locale} />,
    formatCode: s => `<Drawer${propsToJsx([
      ['side', s.side, 'right'],
      ['size', s.size, 'md'],
      ['closeDisabled', s.closeDisabled, false],
      ['title', s.title],
    ])} open={open} onOpenChange={setOpen}>\n  <DrawerBody />\n</Drawer>`,
  },
};
