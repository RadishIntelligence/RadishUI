import { useState } from 'react';
import { Copy, ListChecks, Pencil } from 'lucide-react';
import {
  Button, Card, DataTable, type DataTableColumn, type DataTableFilterValues, type DataTableSortState,
  IconButton, Image, Sparkline, Statistic, StatusBadge, Table, TableSelectCheckbox, TableSortButton,
  type TableSortDirection, Timeline, type TimelineItem, ToggleGroup, Tree, Typography,
} from '@radishintelligence/radish-ui-react';
import type { PilotExample } from '../component-pilot-examples';
import { repoTreeNodes } from './shared';

const sortableRows = [
  { id: 'r1', name: '设计令牌契约', count: 43, status: '已就绪' },
  { id: 'r2', name: '交互回归套件', count: 44, status: '已就绪' },
  { id: 'r3', name: '跨端复验记录', count: 12, status: '待补跑' },
] as const;

function TableSortSelect() {
  const [sort, setSort] = useState<TableSortDirection>('none');
  const [selected, setSelected] = useState<string[]>(['r1']);
  const [density, setDensity] = useState<'compact' | 'standard'>('compact');

  const rows = [...sortableRows].sort((a, b) => {
    if (sort === 'asc') return a.count - b.count;
    if (sort === 'desc') return b.count - a.count;
    return 0;
  });
  const allSelected = selected.length === rows.length;
  const headerChecked: boolean | 'indeterminate' = allSelected ? true : selected.length > 0 ? 'indeterminate' : false;
  const nextSort = (): TableSortDirection => (sort === 'none' ? 'asc' : sort === 'asc' ? 'desc' : 'none');

  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <ToggleGroup label="表格密度" size="sm" value={density} onValueChange={value => setDensity(value as 'compact' | 'standard')}
        items={[{ value: 'compact', label: '紧凑' }, { value: 'standard', label: '标准' }]} />
      <span className="doc-example-note">已选 {selected.length} / {rows.length} 项</span>
    </div>
    <Table label="可排序多选表格" density={density} stickyHeader={false}>
      <thead>
        <tr>
          <th scope="col" style={{ width: 44 }}>
            <TableSelectCheckbox checked={headerChecked} label="全选行" onCheckedChange={checked => setSelected(checked ? rows.map(r => r.id) : [])} />
          </th>
          <th scope="col">模块</th>
          <th scope="col" aria-sort={sort === 'asc' ? 'ascending' : sort === 'desc' ? 'descending' : 'none'}>
            <TableSortButton direction={sort} onSort={() => setSort(nextSort())}>条目数</TableSortButton>
          </th>
          <th scope="col">状态</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(row => {
          const isSelected = selected.includes(row.id);
          return <tr key={row.id} data-selected={isSelected ? '' : undefined}>
            <td>
              <TableSelectCheckbox checked={isSelected} label={`选择 ${row.name}`}
                onCheckedChange={checked => setSelected(prev => checked ? [...prev, row.id] : prev.filter(id => id !== row.id))} />
            </td>
            <td>{row.name}</td>
            <td>{row.count}</td>
            <td><StatusBadge tone={row.status === '已就绪' ? 'success' : 'warning'}>{row.status}</StatusBadge></td>
          </tr>;
        })}
      </tbody>
    </Table>
  </div>;
}

function TreeBasic() {
  const [selected, setSelected] = useState<string[]>(['data-table']);
  return <div className="doc-example-stack">
    <Tree nodes={repoTreeNodes} defaultExpandAll selectedKeys={selected} onSelectedKeysChange={setSelected} label="仓库目录树" />
    <p className="doc-example-note">当前选中：{selected.join(', ') || '无'}</p>
  </div>;
}

function TreeCheckable() {
  const [checked, setChecked] = useState<string[]>(['tree', 'roadmap']);
  const [half, setHalf] = useState<string[]>(['packages', 'react', 'docs']);
  return <div className="doc-example-stack">
    <Tree
      nodes={repoTreeNodes}
      defaultExpandAll
      checkable
      checkedKeys={checked}
      onCheckedKeysChange={(next, halfNext) => { setChecked(next); setHalf(halfNext); }}
      label="模块权限树"
    />
    <p className="doc-example-note">已勾 {checked.length} 项 · 半选父节点 {half.length} 个</p>
  </div>;
}

function TreeSearchable() {
  return <Tree nodes={repoTreeNodes} defaultExpandAll searchable label="可搜索目录树" />;
}

interface PackageRow {
  id: string;
  name: string;
  layer: '核心' | '数据' | '日期';
  count: number;
  status: '稳定' | '预览';
  note: string;
  children?: PackageRow[];
}

const packageRows: readonly PackageRow[] = [
  { id: 'r1', name: 'Button / Form', layer: '核心', count: 14, status: '稳定', note: '覆盖按钮、输入框、表单校验与动态列表。' },
  { id: 'r2', name: 'Calendar / Picker', layer: '日期', count: 4, status: '预览', note: '纯原生 Intl 零外部日期库依赖实现。' },
  { id: 'r3', name: 'DataTable / Tree', layer: '数据', count: 4, status: '预览', note: '支持声明式排序、筛选、固定列与树形子行。' },
  { id: 'r4', name: 'Overlay / Dialog', layer: '核心', count: 8, status: '稳定', note: '基于 Radix 无障碍原语与对称进出场动效。' },
];

const treeTableRows: readonly PackageRow[] = [
  {
    id: 'g-1', name: '表单与输入体系', layer: '核心', count: 18, status: '稳定', note: '涵盖基础输入与复合选择器。',
    children: [
      { id: 'g-1-1', name: 'Input / PasswordInput', layer: '核心', count: 2, status: '稳定', note: '前后缀、一键清除与字数统计。' },
      { id: 'g-1-2', name: 'MultiSelect / Cascader', layer: '核心', count: 2, status: '预览', note: '分组多选与多级联选。' },
    ],
  },
  {
    id: 'g-2', name: '数据展示引擎', layer: '数据', count: 6, status: '预览', note: '企业级树形与表格组件。',
    children: [
      { id: 'g-2-1', name: 'Tree / TreeSelect', layer: '数据', count: 2, status: '预览', note: '级联半选与搜索高亮。' },
    ],
  },
];

const packageColumns: readonly DataTableColumn<PackageRow>[] = [
  { key: 'name', title: '模块名称', dataIndex: 'name', fixed: 'left', width: 170 },
  {
    key: 'layer',
    title: '层级',
    dataIndex: 'layer',
    filters: [
      { label: '核心', value: '核心' },
      { label: '数据', value: '数据' },
      { label: '日期', value: '日期' },
    ],
  },
  { key: 'count', title: '组件数', dataIndex: 'count', align: 'right', sortable: true },
  {
    key: 'status',
    title: '状态',
    dataIndex: 'status',
    render: value => <StatusBadge tone={value === '稳定' ? 'success' : 'info'}>{String(value)}</StatusBadge>,
    fixed: 'right',
    width: 104,
  },
];

function DataTableEngineDemo() {
  const [selected, setSelected] = useState<string[]>(['r1']);
  return <div className="doc-example-stack">
    <DataTable
      label="组件模块数据表"
      rowKey="id"
      data={packageRows}
      columns={packageColumns}
      scrollX={540}
      rowSelection={{ selectedRowKeys: selected, onChange: keys => setSelected(keys) }}
    />
    <p className="doc-example-note">已选 {selected.length} / {packageRows.length} 行</p>
  </div>;
}

function DataTableExpandTreeDemo() {
  return <div className="doc-example-stack">
    <DataTable
      label="可展开与树形数据表"
      rowKey="id"
      data={treeTableRows}
      density="compact"
      columns={[
        { key: 'name', title: '能力分组', dataIndex: 'name' },
        { key: 'count', title: '数量', dataIndex: 'count', align: 'right', sortable: true },
        { key: 'status', title: '阶段', dataIndex: 'status' },
      ]}
      expandable={{
        defaultExpandedRowKeys: ['g-1'],
        expandedRowRender: row => <span>说明：{row.note}</span>,
      }}
    />
  </div>;
}

function DataTableStatesDemo() {
  const [loading, setLoading] = useState(false);
  const [empty, setEmpty] = useState(true);
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <Button size="sm" variant="secondary" onClick={() => setLoading(v => !v)}>{loading ? '停止加载' : '切换加载态'}</Button>
      <Button size="sm" variant="secondary" onClick={() => setEmpty(v => !v)}>{empty ? '填充数据' : '清空数据'}</Button>
    </div>
    <DataTable
      label="状态演示表格"
      rowKey="id"
      loading={loading}
      data={empty ? [] : packageRows.slice(0, 2)}
      columns={packageColumns.slice(0, 3)}
      emptyText="当前筛选条件下暂无模块记录"
    />
  </div>;
}

function DataTableControlledResponsiveDemo() {
  const [sort, setSort] = useState<DataTableSortState>({ key: '', direction: 'none' });
  const [filters, setFilters] = useState<DataTableFilterValues>({});
  const sortLabel = sort.direction === 'none' ? '默认顺序' : `${sort.key}:${sort.direction}`;
  const filterEntries = Object.entries(filters);
  const filterLabel = filterEntries.length === 0
    ? '无'
    : filterEntries.map(([key, values]) => `${key}=${values.join(',')}`).join(' · ');

  return <div className="doc-example-stack">
    <DataTable
      label="服务端受控与窄容器卡片数据表"
      rowKey="id"
      data={packageRows}
      columns={packageColumns.slice(0, 3)}
      sort={sort}
      onSortChange={setSort}
      filters={filters}
      onFilterChange={setFilters}
      manual
      renderCard={row => (
        <div style={{ display: 'grid', gap: 4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <strong>{row.name}</strong>
            <StatusBadge tone={row.status === '稳定' ? 'success' : 'info'}>{row.status}</StatusBadge>
          </div>
          <span className="doc-example-note">{row.layer} · {row.count} 项 · {row.note}</span>
        </div>
      )}
    />
    <p className="doc-example-note" data-dt-query-summary="">
      远端查询参数：sort={sortLabel} · filters={filterLabel}
    </p>
  </div>;
}

const visibilityColumns: readonly DataTableColumn<PackageRow>[] = [
  { key: 'name', title: '模块', dataIndex: 'name', sortable: true, hideable: false },
  { key: 'layer', title: '分层', dataIndex: 'layer' },
  { key: 'count', title: '条目数', dataIndex: 'count', align: 'right', sortable: true },
  {
    key: 'status',
    title: '状态',
    dataIndex: 'status',
    render: v => <StatusBadge tone={v === '稳定' ? 'success' : 'info'}>{String(v)}</StatusBadge>,
  },
  { key: 'note', title: '备注', dataIndex: 'note', defaultHidden: true },
];

function DataTableColumnVisibilityDemo() {
  const [visibleKeys, setVisibleKeys] = useState<string[]>(['name', 'layer', 'count', 'status']);
  return <div className="doc-example-stack">
    <DataTable
      label="支持列显隐的数据表"
      rowKey="id"
      data={packageRows}
      columns={visibilityColumns}
      columnVisibility
      visibleColumnKeys={visibleKeys}
      onVisibleColumnKeysChange={setVisibleKeys}
      toolbar={<span className="doc-example-note">当前显示 {visibleKeys.length} / {visibilityColumns.length} 列</span>}
    />
  </div>;
}

const sampleGallerySvg = [
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'%3E%3Cdefs%3E%3ClinearGradient id='g' ",
  "x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%230F766E'/%3E%3Cstop offset='100%25' stop-color='%2316A",
  "34A'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='640' height='360' fill='url(%23g)'/%3E%3Ccircle cx='500' cy='96' ",
  "r='68' fill='rgba(255,255,255,0.16)'/%3E%3Crect x='48' y='210' width='240' height='24' rx='12' fill='rgba(255,255,255,0.",
  "88)'/%3E%3Crect x='48' y='250' width='168' height='14' rx='7' fill='rgba(255,255,255,0.55)'/%3E%3C/svg%3E",
].join('');

const timelineEntries: readonly TimelineItem[] = [
  { time: '2026-12-19', title: '框架级底座就绪', description: '交付 Theme、Toaster、Command 与高频组件增强。', tone: 'success' },
  { time: '2026-12-22', title: '全局配置与国际化落地', description: '建立 ConfigProvider 国际化体系与 8 项全局基础组件。', tone: 'accent' },
  { time: '2026-12-23', title: '日期时间与数据引擎完备', description: '零外部依赖完成复合选择、日期时间与企业级数据引擎。', tone: 'info' },
];

function TimelineBasic() {
  return <Timeline items={timelineEntries} label="里程碑时间轴" />;
}

function TimelinePending() {
  const [reverse, setReverse] = useState(false);
  return <div className="doc-example-stack">
    <div><Button size="sm" variant="secondary" onClick={() => setReverse(r => !r)}>{reverse ? '恢复正序' : '切换倒序'}</Button></div>
    <Timeline items={timelineEntries} reverse={reverse} pending="多端视觉巡检进行中…" label="进行中时间轴" />
  </div>;
}

function TimelineCustomDot() {
  return <Timeline items={[
    { time: '10:00', title: '合并代码审查意见', tone: 'success', dot: <ListChecks size={15} /> },
    { time: '14:30', title: '更新双语文档契约', tone: 'info', dot: <Pencil size={15} /> },
    { time: '18:00', title: '待处理视觉微调', tone: 'warning', dot: <Copy size={15} /> },
  ]} label="自定义图标时间轴" />;
}

function StatisticBasic() {
  return <div className="doc-example-row">
    <Card padding="sm"><Statistic title="共享组件条目" value={70} trend="up" trendValue="+20" /></Card>
    <Card padding="sm"><Statistic title="交互回归通过率" value={100} precision={1} suffix="%" trend="up" trendValue="50 / 50" /></Card>
    <Card padding="sm"><Statistic title="运行依赖增量" value={0} suffix="packages" trend="neutral" trendValue="零新增" /></Card>
  </div>;
}

function StatisticAffixes() {
  return <div className="doc-example-row">
    <Card padding="sm"><Statistic title="月度活跃请求" value={1284920} prefix="#" trend="up" trendValue="+14.2%" /></Card>
    <Card padding="sm"><Statistic title="P95 响应耗时" value={42.8} precision={1} suffix="ms" trend="down" trendValue="-8.4%" /></Card>
  </div>;
}

function StatisticLoading() {
  const [loading, setLoading] = useState(true);
  return <div className="doc-example-stack">
    <div><Button size="sm" variant="secondary" onClick={() => setLoading(v => !v)}>{loading ? '显示数值' : '切换骨架态'}</Button></div>
    <Card padding="sm"><Statistic title="已生成双语 API 行" value={880} loading={loading} /></Card>
  </div>;
}

const dailyDeploySeries = [14, 18, 12, 22, 19, 28, 24, 31, 29, 36, 42, 38, 45, 41];
const activityDensitySeries = [2, 4, 3, 6, 5, 8, 7, 10, 9, 12, 11, 8, 6, 9];

function StatisticDashboard() {
  return <div className="doc-example-row">
    <Card padding="md">
      <Statistic
        title="月度活跃交付"
        value={1284}
        size="lg"
        trend="up"
        trendValue="+6.4%"
        trendVariant="subtle"
        caption="较上月同期 · 统计口径按自然日汇总"
        footer={<Sparkline
          data={dailyDeploySeries}
          variant="tick"
          tone="accent"
          highlightRange={[8, 13]}
          caption="近 14 天日交付趋势（近 6 天聚焦）"
          label="近 14 天日交付趋势"
        />}
      />
    </Card>
    <Card padding="md">
      <Statistic
        title="异常告警回落"
        value={19}
        size="lg"
        trend="down"
        trendValue="-21.0%"
        trendVariant="subtle"
        caption="较上周同期 · P1 及以上告警"
        footer={<Sparkline
          data={activityDensitySeries}
          variant="dot"
          tone="success"
          highlightRange={[6, 11]}
          caption="近 14 天值班活跃密度"
          label="近 14 天值班活跃密度"
        />}
      />
    </Card>
  </div>;
}

function SparklineTickExample() {
  return <div className="doc-example-row">
    <Card padding="sm">
      <Sparkline
        data={dailyDeploySeries}
        variant="tick"
        tone="accent"
        highlightRange={[9, 13]}
        caption="近 14 天发布频次 · 高亮近 5 天"
        label="近 14 天发布频次竖线图"
      />
    </Card>
    <Card padding="sm">
      <Sparkline
        data={[9, 11, 14, 18, 16, 21, 25, 22, 19, 15, 13, 12]}
        variant="tick"
        tone="info"
        highlightRange={[5, 8]}
        caption="峰值时段（第 6–9 小时）"
        label="峰值时段竖线图"
      />
    </Card>
  </div>;
}

function SparklineDotExample() {
  return <div className="doc-example-row">
    <Card padding="sm">
      <Sparkline
        data={activityDensitySeries}
        variant="dot"
        tone="success"
        highlightRange={[7, 11]}
        rows={5}
        caption="构建活跃密度（高亮稳定窗口）"
        label="构建活跃密度点阵图"
      />
    </Card>
    <Card padding="sm">
      <Sparkline
        data={[1, 2, 0, 3, 5, 7, 4, 2, 1, 0, 2, 4]}
        variant="dot"
        tone="warning"
        highlightRange={[4, 6]}
        rows={5}
        caption="慢查询集中区间"
        label="慢查询集中区间点阵图"
      />
    </Card>
  </div>;
}

function SparklineEmptyGuardExample() {
  const [hasData, setHasData] = useState(true);
  return <div className="doc-example-stack">
    <div>
      <Button size="sm" variant="secondary" onClick={() => setHasData(v => !v)}>
        {hasData ? '模拟无序列数据' : '恢复真实序列'}
      </Button>
    </div>
    <Card padding="sm">
      <Statistic
        title="周交付批次"
        value={38}
        size="lg"
        trend="up"
        trendValue="+12%"
        trendVariant="subtle"
        caption={hasData ? '已接入近 14 天真实序列' : '暂无历史序列，不绘制装饰性占位图'}
        footer={<Sparkline
          data={hasData ? dailyDeploySeries : []}
          variant="tick"
          tone="accent"
          highlightRange={[10, 13]}
          caption="近 14 天批次趋势"
          label="近 14 天批次趋势"
        />}
      />
    </Card>
  </div>;
}

function ImageBasic() {
  return <Image src={sampleGallerySvg} alt="RadishUI 渐变展示卡片" width={280} height={158} />;
}

function ImageFallback() {
  return <div className="doc-example-row">
    <Image src="invalid://broken-image" alt="资源封面加载失败" width={200} height={120} />
    <Image src={sampleGallerySvg} alt="关闭预览灯箱的静态图" width={200} height={120} preview={false} />
  </div>;
}

function ImageFit() {
  return <div className="doc-example-row">
    <Image src={sampleGallerySvg} alt="cover 填充模式" width={160} height={110} fit="cover" />
    <Image src={sampleGallerySvg} alt="contain 完整展示模式" width={160} height={110} fit="contain" />
  </div>;
}

function TypographyHeadings() {
  return <div className="doc-example-stack">
    <Typography.Title level={2}>RadishUI 语义排版体系</Typography.Title>
    <Typography.Title level={4} tone="secondary">跨平台共享层次与等宽可读性</Typography.Title>
    <Typography.Paragraph tone="secondary">
      通过统一的字号、行高与语义色调在信息密度与阅读舒适度间取得平衡，避免页面侧散落手写样式。
    </Typography.Paragraph>
  </div>;
}

function TypographyCopyable() {
  return <div className="doc-example-stack">
    <Typography.Text code copyable>npm run check:repo</Typography.Text>
    <div className="doc-example-row">
      <Typography.Text strong>加粗强调</Typography.Text>
      <Typography.Text tone="success">状态通过</Typography.Text>
      <Typography.Text tone="warning">待复核</Typography.Text>
      <Typography.Text tone="danger" del>已废弃字段</Typography.Text>
      <Typography.Text underline>下划线说明</Typography.Text>
    </div>
  </div>;
}

function TypographyEllipsis() {
  return <div style={{ maxWidth: 320 }}>
    <Typography.Paragraph ellipsis={2} tone="secondary">
      这是一段用于演示多行文本截断能力的较长说明文字：当容器宽度受限时，超过两行的内容将自动收束为省略号而不会破坏卡片或表格栅格结构。
    </Typography.Paragraph>
  </div>;
}

function TableBasic() {
  return <Table label="资源列表">
    <thead><tr><th scope="col">名称</th><th scope="col">类型</th><th scope="col">状态</th></tr></thead>
    <tbody>
      <tr><td>发布检查清单</td><td>清单</td><td>已发布</td></tr>
      <tr><td>接口规范</td><td>文档</td><td>审核中</td></tr>
    </tbody>
  </Table>;
}

function TableNoSticky() {
  return <Table label="资源列表（不吸顶）" stickyHeader={false}>
    <thead><tr><th scope="col">名称</th><th scope="col">类型</th><th scope="col">状态</th></tr></thead>
    <tbody>
      <tr><td>迁移记录</td><td>文档</td><td>待确认</td></tr>
      <tr><td>发布检查清单</td><td>清单</td><td>已发布</td></tr>
    </tbody>
  </Table>;
}

function TableLong() {
  return <Table label="长内容表格">
    <thead><tr><th scope="col">名称</th><th scope="col">说明</th></tr></thead>
    <tbody>
      <tr><td>发布检查清单</td><td>这是一段较长的说明，用于检查单元格换行与行高。</td></tr>
      <tr><td>接口规范与迁移记录</td><td>第二行内容。</td></tr>
    </tbody>
  </Table>;
}

function TableActions() {
  return <div className="doc-example-stack">
    <Table label="资源操作列表">
      <thead><tr><th scope="col">资源</th><th scope="col">状态</th><th scope="col">操作</th></tr></thead>
      <tbody>
        <tr><td>发布检查清单</td><td><StatusBadge tone="success">已发布</StatusBadge></td>
          <td><IconButton label="编辑发布检查清单" size="sm" variant="secondary"><Pencil size={14} /></IconButton></td></tr>
        <tr><td>接口规范</td><td><StatusBadge tone="warning">审核中</StatusBadge></td>
          <td><IconButton label="编辑接口规范" size="sm" variant="secondary"><Pencil size={14} /></IconButton></td></tr>
      </tbody>
    </Table>
    <p className="doc-example-note">表格只负责结构；行内状态与操作由调用方组合，操作按钮保留独立可访问名称。</p>
  </div>;
}

export const dataExamples: Record<string, readonly PilotExample[]> = {
  table: [
    {
      id: 'basic',
      title: '基础表格',
      titleEn: 'Basic table',
      description: 'label 渲染为视觉隐藏的 caption；表头默认吸顶。',
      descriptionEn: 'label renders as a visually hidden caption; the header is sticky by default.',
      code: `<Table label="资源列表">
  <thead><tr><th scope="col">名称</th><th scope="col">类型</th><th scope="col">状态</th></tr></thead>
  <tbody>
    <tr><td>发布检查清单</td><td>清单</td><td>已发布</td></tr>
    <tr><td>接口规范</td><td>文档</td><td>审核中</td></tr>
  </tbody>
</Table>`,
      preview: <TableBasic />,
    },
    {
      id: 'no-sticky',
      title: '不吸顶',
      titleEn: 'Non-sticky header',
      description: '页面级滚动退化时关闭 stickyHeader。',
      descriptionEn: 'Turn off stickyHeader when page-level scrolling degrades the sticky behavior.',
      code: `<Table label="资源列表（不吸顶）" stickyHeader={false}>
  <thead><tr><th scope="col">名称</th><th scope="col">类型</th><th scope="col">状态</th></tr></thead>
  <tbody>
    <tr><td>迁移记录</td><td>文档</td><td>待确认</td></tr>
    <tr><td>发布检查清单</td><td>清单</td><td>已发布</td></tr>
  </tbody>
</Table>`,
      preview: <TableNoSticky />,
    },
    {
      id: 'long',
      title: '长内容',
      titleEn: 'Long content',
      description: '单元格长文本换行由内容决定，列宽由页面控制。',
      descriptionEn: 'Long cell text wraps based on content, and the page controls column widths.',
      code: `<Table label="长内容表格">
  <thead><tr><th scope="col">名称</th><th scope="col">说明</th></tr></thead>
  <tbody>
    <tr><td>发布检查清单</td><td>这是一段较长的说明，用于检查单元格换行与行高。</td></tr>
    <tr><td>接口规范与迁移记录</td><td>第二行内容。</td></tr>
  </tbody>
</Table>`,
      preview: <TableLong />,
    },
    {
      id: 'actions',
      title: '行内状态与操作',
      titleEn: 'Row status and actions',
      description: '表格只负责结构；行内状态与操作由调用方组合，操作按钮保留独立可访问名称。',
      descriptionEn: 'The table handles structure only; the caller composes row status and actions, and action buttons keep independent accessible names.',
      code: `<Table label="资源操作列表">
  <thead><tr><th scope="col">资源</th><th scope="col">状态</th><th scope="col">操作</th></tr></thead>
  <tbody>
    <tr><td>发布检查清单</td><td><StatusBadge tone="success">已发布</StatusBadge></td>
      <td><IconButton label="编辑发布检查清单" size="sm" variant="secondary"><Pencil size={14} /></IconButton></td></tr>
    <tr><td>接口规范</td><td><StatusBadge tone="warning">审核中</StatusBadge></td>
      <td><IconButton label="编辑接口规范" size="sm" variant="secondary"><Pencil size={14} /></IconButton></td></tr>
  </tbody>
</Table>`,
      preview: <TableActions />,
    },
    {
      id: 'sort-select',
      title: '列排序、多选行与组件级密度',
      titleEn: 'Sorting, row selection, and density',
      description: '组合 TableSortButton、TableSelectCheckbox（支持半选态）与 density 属性控制紧凑/常规密度。',
      descriptionEn: 'Compose TableSortButton, TableSelectCheckbox (with indeterminate state), and density for compact or standard rows.',
      code: `<Table label="可排序多选表格" density="compact" stickyHeader={false}>
  <thead>
    <tr>
      <th><TableSelectCheckbox checked={headerChecked} label="全选行" onCheckedChange={toggleAll} /></th>
      <th>模块</th>
      <th aria-sort={sort === 'asc' ? 'ascending' : sort === 'desc' ? 'descending' : 'none'}>
        <TableSortButton direction={sort} onSort={toggleSort}>条目数</TableSortButton>
      </th>
    </tr>
  </thead>
  <tbody>...</tbody>
</Table>`,
      preview: <TableSortSelect />,
    },
  ],
  tree: [
    {
      id: 'basic',
      title: '基础目录树与键盘导航',
      titleEn: 'Basic tree and keyboard navigation',
      description: '支持展开/收起、节点选中与方向键 / Home / End 完整树形导航。',
      descriptionEn: 'Supports expand/collapse, node selection, and full arrow / Home / End tree keyboard navigation.',
      code: `<Tree nodes={repoTreeNodes} defaultExpandAll selectedKeys={selected} onSelectedKeysChange={setSelected} label="仓库目录树" />`,
      preview: <TreeBasic />,
    },
    {
      id: 'checkable',
      title: '级联勾选与半选联动',
      titleEn: 'Cascaded checking and indeterminate',
      description: '开启 checkable 后父子节点自动级联勾选并计算半选父节点（支持 checkStrictly 解除联动）。',
      descriptionEn: 'checkable computes cascaded parent/child checks and half-checked ancestors automatically (or decouples with checkStrictly).',
      code: `<Tree nodes={repoTreeNodes} defaultExpandAll checkable checkedKeys={checked} onCheckedKeysChange={handleCheck} />`,
      preview: <TreeCheckable />,
    },
    {
      id: 'searchable',
      title: '内置搜索过滤与高亮',
      titleEn: 'Built-in search filtering and highlighting',
      description: '输入关键词自动保留命中节点与祖先路径，并高亮匹配文本片段。',
      descriptionEn: 'Typing filters matched nodes with their ancestor chains and highlights matching text.',
      code: `<Tree nodes={repoTreeNodes} defaultExpandAll searchable label="可搜索目录树" />`,
      preview: <TreeSearchable />,
    },
  ],
  'data-table': [
    {
      id: 'engine',
      title: '排序、表头筛选、多选与固定列',
      titleEn: 'Sorting, column filters, selection, and fixed columns',
      description: '声明式列配置一键开启客户端排序、表头复选筛选、行多选半选以及横向滚动时的左右固定列。',
      descriptionEn: 'Declarative columns provide sorting, filter popovers, row selection, and sticky left/right columns during horizontal scroll.',
      code: `<DataTable label="组件模块数据表" rowKey="id" data={packageRows} columns={packageColumns} scrollX={540} rowSelection={rowSelection} />`,
      preview: <DataTableEngineDemo />,
    },
    {
      id: 'expand-tree',
      title: '可展开行与树形子行',
      titleEn: 'Expandable rows and tree data',
      description: '支持 expandable 详情面板以及自动识别 children 嵌套数组渲染缩进树形行。',
      descriptionEn: 'Supports expandable detail rows alongside automatic indented tree rows for nested children arrays.',
      code: `<DataTable label="可展开与树形数据表" rowKey="id" data={treeTableRows} density="compact" columns={cols} expandable={{ expandedRowRender }} />`,
      preview: <DataTableExpandTreeDemo />,
    },
    {
      id: 'states',
      title: '内置空态与加载遮罩',
      titleEn: 'Built-in empty and loading states',
      description: '无缝集成 Spin 加载遮罩与 Empty 空数据提示。',
      descriptionEn: 'Integrates Spin loading overlays and Empty placeholders out of the box.',
      code: `<DataTable label="状态演示表格" rowKey="id" loading={loading} data={rows} columns={cols} emptyText="当前筛选条件下暂无模块记录" />`,
      preview: <DataTableStatesDemo />,
    },
    {
      id: 'controlled-responsive',
      title: '服务端受控排序筛选与窄容器卡片降级',
      titleEn: 'Controlled server-side query and narrow-container card fallback',
      description: '配合 sort / filters / manual 将排序与筛选交由外部查询处理；传入 renderCard 后在容器宽 ≤ 560px 时自动切换为卡片列表。',
      descriptionEn: 'Use sort, filters, and manual for server-driven queries; provide renderCard to switch automatically to cards at container width <= 560px.',
      code: `<DataTable label="服务端受控表格" rowKey="id" data={rows} columns={cols} sort={sort} onSortChange={setSort} filters={filters} onFilterChange={setFilters} manual renderCard={row => <div>{row.name}</div>} />`,
      preview: <DataTableControlledResponsiveDemo />,
    },
    {
      id: 'column-visibility',
      title: '列显隐工具栏与受控列配置',
      titleEn: 'Column visibility toolbar and controlled columns',
      description: '开启 columnVisibility 后在顶部呈现列设置面板，支持 hideable 锁定核心列、defaultHidden 默认隐藏与一键重置，且至少保留一列可见。',
      descriptionEn: 'Enable columnVisibility to show a top column settings popover supporting hideable locks, defaultHidden columns, reset, and at-least-one-column protection.',
      code: `<DataTable
  label="支持列显隐的数据表"
  rowKey="id"
  data={packageRows}
  columns={visibilityColumns}
  columnVisibility
  visibleColumnKeys={visibleKeys}
  onVisibleColumnKeysChange={setVisibleKeys}
  toolbar={<span>当前显示 {visibleKeys.length} 列</span>}
/>`,
      preview: <DataTableColumnVisibilityDemo />,
    },
  ],
  timeline: [
    {
      id: 'basic',
      title: '里程碑时间轴',
      titleEn: 'Milestone timeline',
      description: '按时间顺序列出事件节点，支持六档语义节点色与补充说明。',
      descriptionEn: 'Lists chronological events with six semantic dot tones and supporting descriptions.',
      code: `<Timeline items={timelineEntries} label="里程碑时间轴" />`,
      preview: <TimelineBasic />,
    },
    {
      id: 'pending',
      title: '倒序与进行中节点',
      titleEn: 'Reverse order and pending node',
      description: '通过 reverse 翻转排序，pending 在末尾追加带微动旋转指示的进行中节点。',
      descriptionEn: 'Use reverse to flip chronological order and pending to append an in-progress node.',
      code: `<Timeline items={timelineEntries} reverse={reverse} pending="验收进行中…" />`,
      preview: <TimelinePending />,
    },
    {
      id: 'custom-dot',
      title: '自定义节点图标',
      titleEn: 'Custom node icons',
      description: '通过 dot 传入任意图标替换默认圆点。',
      descriptionEn: 'Supply any icon via dot to replace the default timeline circle.',
      code: `<Timeline items={[{ time: '10:00', title: '合并代码审查', tone: 'success', dot: <ListChecks size={15} /> }]} />`,
      preview: <TimelineCustomDot />,
    },
  ],
  statistic: [
    {
      id: 'basic',
      title: '指标卡与趋势胶囊',
      titleEn: 'Metric cards and trend pills',
      description: '等宽数字与趋势涨跌胶囊组合呈现核心指标。',
      descriptionEn: 'Combines tabular numerals with directional trend pills for KPI cards.',
      code: `<Statistic title="共享组件条目" value={70} trend="up" trendValue="+20" />`,
      preview: <StatisticBasic />,
    },
    {
      id: 'affixes',
      title: '千分位格式化与前后缀',
      titleEn: 'Locale grouping and affixes',
      description: '数值自动按当前语言分节格式化，支持 precision、prefix 与 suffix。',
      descriptionEn: 'Formats numbers with locale grouping alongside precision, prefix, and suffix.',
      code: `<Statistic title="月度活跃请求" value={1284920} prefix="#" trend="up" trendValue="+14.2%" />`,
      preview: <StatisticAffixes />,
    },
    {
      id: 'loading',
      title: '加载骨架占位',
      titleEn: 'Loading skeleton state',
      description: 'loading={true} 自动切换为等高骨架占位避免布局抖动。',
      descriptionEn: 'loading={true} renders a matching Skeleton placeholder to prevent layout shift.',
      code: `<Statistic title="已生成双语 API 行" value={880} loading={loading} />`,
      preview: <StatisticLoading />,
    },
    {
      id: 'dashboard',
      title: '总览大数字、克制趋势与迷你图插槽',
      titleEn: 'Dashboard KPI scale, subtle delta, and footer slot',
      description: 'size="lg" 拉大核心数字层级，trendVariant="subtle" 保持中性底板仅箭头着色，配合 caption 与 footer 嵌入 Sparkline 满足 DR-14 上下文要求。',
      descriptionEn: 'Uses size="lg" for KPI hierarchy and trendVariant="subtle" for calm delta pills, paired with caption and footer Sparkline to satisfy DR-14 context rules.',
      code: `<Statistic title="月度活跃交付" value={1284} size="lg" trend="up" trendValue="+6.4%" trendVariant="subtle" caption="较上月同期" footer={<Sparkline data={series} highlightRange={[8, 13]} caption="近 14 天趋势" label="近 14 天趋势" />} />`,
      preview: <StatisticDashboard />,
    },
  ],
  sparkline: [
    {
      id: 'tick',
      title: '细竖线趋势图与聚焦区间',
      titleEn: 'Tick bars with focused highlight range',
      description: 'variant="tick" 适合单序列峰值与波动趋势；通过 highlightRange 只对关键区间着语义色，其余保持中性灰。',
      descriptionEn: 'variant="tick" renders compact vertical bars; highlightRange tints the active window while leaving the rest muted.',
      code: `<Sparkline data={series} variant="tick" tone="accent" highlightRange={[9, 13]} caption="近 14 天发布频次" label="近 14 天发布频次竖线图" />`,
      preview: <SparklineTickExample />,
    },
    {
      id: 'dot',
      title: '点阵活动密度图',
      titleEn: 'Dot matrix activity density',
      description: 'variant="dot" 按纵向点阵表现时间轴上的活动密度，支持自定义行数 rows 与语义色阶。',
      descriptionEn: 'variant="dot" plots activity intensity over time in stacked dot columns with configurable rows and semantic tones.',
      code: `<Sparkline data={activity} variant="dot" tone="success" highlightRange={[7, 11]} rows={5} caption="构建活跃密度" label="构建活跃密度点阵图" />`,
      preview: <SparklineDotExample />,
    },
    {
      id: 'empty-guard',
      title: '与 Statistic 组合及空数据零假图保护',
      titleEn: 'Statistic pairing and empty-data guard',
      description: 'data 为空数组时 Sparkline 返回 null，杜绝在缺少真实序列时绘制装饰性占位折线。',
      descriptionEn: 'Returns null when data is empty so no decorative chart is rendered without real series data.',
      code: `<Statistic title="周交付批次" value={38} size="lg" trendVariant="subtle" footer={<Sparkline data={series} label="近 14 天批次趋势" />} />`,
      preview: <SparklineEmptyGuardExample />,
    },
  ],
  image: [
    {
      id: 'basic',
      title: '图片与内置预览灯箱',
      titleEn: 'Image with built-in lightbox',
      description: '点击图片打开全屏灯箱，支持放大/缩小、顺逆时针旋转与 Escape 无滚动回焦。',
      descriptionEn: 'Click to open the full-screen lightbox supporting zoom, rotation, and scroll-safe Escape return.',
      code: `<Image src={coverUrl} alt="RadishUI 渐变展示卡片" width={280} height={158} />`,
      preview: <ImageBasic />,
    },
    {
      id: 'fallback',
      title: '加载失败回退与静态模式',
      titleEn: 'Error fallback and non-preview mode',
      description: '图片加载失败时优雅降级显示替代文本或自定义 fallback，preview={false} 关闭灯箱。',
      descriptionEn: 'Renders alt text or custom fallback on load failure; preview={false} disables lightbox.',
      code: `<Image src="invalid://broken-image" alt="资源封面加载失败" width={200} height={120} />
<Image src={coverUrl} alt="静态图" width={200} height={120} preview={false} />`,
      preview: <ImageFallback />,
    },
    {
      id: 'fit',
      title: '对象裁剪模式',
      titleEn: 'Object-fit modes',
      description: '通过 fit="cover" / "contain" 控制图片在固定容器内的裁剪或完整展示方式。',
      descriptionEn: 'Control cropping or full containment inside fixed dimensions via fit="cover" or "contain".',
      code: `<Image src={coverUrl} alt="cover" width={160} height={110} fit="cover" />
<Image src={coverUrl} alt="contain" width={160} height={110} fit="contain" />`,
      preview: <ImageFit />,
    },
  ],
  typography: [
    {
      id: 'headings',
      title: '标题层级与段落',
      titleEn: 'Heading levels and paragraphs',
      description: 'Typography.Title 渲染语义化 h1–h5，搭配 Typography.Paragraph 保持一致排版节奏。',
      descriptionEn: 'Typography.Title renders native h1–h5 headings paired with Typography.Paragraph for consistent rhythm.',
      code: `<Typography.Title level={2}>RadishUI 语义排版体系</Typography.Title>
<Typography.Paragraph tone="secondary">统一字号、行高与语义色调。</Typography.Paragraph>`,
      preview: <TypographyHeadings />,
    },
    {
      id: 'copyable',
      title: '行内样式与一键复制',
      titleEn: 'Inline decorations and copyable text',
      description: '支持 code、strong、del、underline、语义色调以及带成功反馈的 copyable 复制按钮。',
      descriptionEn: 'Supports code, strong, del, underline, semantic tones, and one-click copyable feedback.',
      code: `<Typography.Text code copyable>npm run check:repo</Typography.Text>
<Typography.Text tone="success">状态通过</Typography.Text>`,
      preview: <TypographyCopyable />,
    },
    {
      id: 'ellipsis',
      title: '多行截断',
      titleEn: 'Multi-line ellipsis',
      description: 'ellipsis 传 true 为单行截断，传数字按指定行数收束省略号。',
      descriptionEn: 'Pass true for single-line truncation or a number to clamp to N lines.',
      code: `<Typography.Paragraph ellipsis={2} tone="secondary">超过两行的长说明文本将自动截断…</Typography.Paragraph>`,
      preview: <TypographyEllipsis />,
    },
  ],
};
