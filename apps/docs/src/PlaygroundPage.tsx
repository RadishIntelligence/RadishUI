import { useMemo, useState } from 'react';
import {
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Card,
  Cascader,
  CheckboxGroup,
  ColorPicker,
  DataTable,
  DatePicker,
  DateRangePicker,
  Form,
  FormField,
  Image,
  MultiSelect,
  NavMenu,
  PasswordInput,
  Popconfirm,
  Progress,
  Rate,
  Result,
  Spin,
  Statistic,
  StatusBadge,
  Steps,
  Tabs,
  TabsContent,
  TabsList,
  Timeline,
  TimePicker,
  Transfer,
  TreeSelect,
  TypographyParagraph,
  TypographyText,
  TypographyTitle,
  toast,
  type CascaderOption,
  type DataTableColumn,
  type DateRange,
  type NavMenuItem,
  type ResultStatus,
  type TreeNode,
} from '@radishintelligence/radish-ui-react';
import { Activity, Layers, PanelLeftClose, PanelLeftOpen, Rocket, Settings2, ShieldCheck } from 'lucide-react';
import type { Locale, Translate } from './model';
import { PageHeader } from './PageHeader';
import './playground.css';

interface ReleaseRecord {
  id: string;
  service: string;
  env: 'production' | 'staging' | 'canary';
  owner: string;
  coverage: number;
  tags: string[];
  updated: string;
  notes: string;
}

const initialReleases: ReleaseRecord[] = [
  { id: 'rel-101', service: 'radish-ui-react', env: 'production', owner: '林杏', coverage: 98, tags: ['core', 'a11y'], updated: '2026-12-23 18:40', notes: '70 个目录条目全量构建与 50 项 Playwright 回归通过。' },
  { id: 'rel-102', service: 'radish-ui-tokens', env: 'production', owner: '陈默', coverage: 100, tags: ['tokens', 'theme'], updated: '2026-12-23 16:12', notes: '4 套主题色与 5 档圆角预设与 WCAG 2.1 对比度基线同步。' },
  { id: 'rel-103', service: 'docs-showcase', env: 'canary', owner: '周岚', coverage: 94, tags: ['docs', 'playground'], updated: '2026-12-23 20:15', notes: '旗舰首页 Bento 舞台、Theme Studio 与企业演练场灰度预览。' },
  { id: 'rel-104', service: 'icon-pipeline', env: 'staging', owner: '许言', coverage: 91, tags: ['core', 'icons'], updated: '2026-12-22 14:25', notes: '内置轻量 SVG 原语与展示站参考目录保持零冗余依赖。' },
];

const serviceTree: readonly TreeNode[] = [
  {
    key: 'packages',
    label: '共享包 packages',
    children: [
      { key: 'radish-ui-react', label: 'radish-ui-react' },
      { key: 'radish-ui-tokens', label: 'radish-ui-tokens' },
    ],
  },
  {
    key: 'apps',
    label: '站点与管线',
    children: [
      { key: 'docs-showcase', label: 'docs-showcase' },
      { key: 'icon-pipeline', label: 'icon-pipeline' },
    ],
  },
];

const regionCascader: readonly CascaderOption[] = [
  {
    value: 'cn',
    label: '中国区',
    children: [
      { value: 'sh', label: '华东 · 上海', children: [{ value: 'sh-a', label: '可用区 A' }, { value: 'sh-b', label: '可用区 B' }] },
      { value: 'bj', label: '华北 · 北京', children: [{ value: 'bj-a', label: '可用区 A' }] },
    ],
  },
  {
    value: 'global',
    label: '海外区',
    children: [
      { value: 'sg', label: '新加坡', children: [{ value: 'sg-a', label: '可用区 A' }] },
    ],
  },
];

const transferNodes = [
  { key: 'node-1', label: 'edge-sh-01', description: '华东主节点' },
  { key: 'node-2', label: 'edge-sh-02', description: '华东备节点' },
  { key: 'node-3', label: 'edge-bj-01', description: '华北节点' },
  { key: 'node-4', label: 'edge-sg-01', description: '新加坡节点' },
];

const previewArtwork = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">'
  + '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f5f47"/><stop offset="55%" stop-color="#157a5b"/><stop offset="100%" stop-color="#3fd09f"/></linearGradient></defs>'
  + '<rect width="640" height="360" fill="url(#g)"/>'
  + '<circle cx="490" cy="108" r="64" fill="#ffffff" fill-opacity="0.18"/>'
  + '<rect x="52" y="216" width="230" height="22" rx="11" fill="#ffffff" fill-opacity="0.88"/>'
  + '<rect x="52" y="254" width="160" height="14" rx="7" fill="#ffffff" fill-opacity="0.48"/>'
  + '</svg>',
);

export function PlaygroundPage({ t, locale }: { t: Translate; locale: Locale }) {
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [section, setSection] = useState('pipeline');
  const [stepIndex, setStepIndex] = useState(2);
  const [releases, setReleases] = useState<ReleaseRecord[]>(initialReleases);
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>(['rel-101']);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedService, setSelectedService] = useState<string | string[]>('');
  const [dateRange, setDateRange] = useState<DateRange | null>(['2026-12-19', '2026-12-23']);

  // Config form state
  const [region, setRegion] = useState<string[]>(['cn', 'sh', 'sh-a']);
  const [scheduleDate, setScheduleDate] = useState<string | null>('2026-12-24');
  const [scheduleTime, setScheduleTime] = useState<string | null>('10:30');
  const [brandColor, setBrandColor] = useState('#157A5B');
  const [riskRate, setRiskRate] = useState(4.5);
  const [channels, setChannels] = useState<string[]>(['inapp', 'webhook']);
  const [deployToken, setDeployToken] = useState('rd_live_2612_release');
  const [targetNodes, setTargetNodes] = useState<string[]>(['node-1', 'node-3']);

  // Media & state demo
  const [resultStatus, setResultStatus] = useState<ResultStatus>('success');
  const [spinning, setSpinning] = useState(false);

  const navItems = useMemo<readonly NavMenuItem[]>(() => [
    { key: 'pipeline', label: t('发布流水线', 'Release pipeline'), icon: <Rocket size={16} />, badge: releases.length },
    { key: 'config', label: t('灰度与表单配置', 'Rollout config'), icon: <Settings2 size={16} /> },
    {
      key: 'observability',
      label: t('媒体与状态页', 'Media & states'),
      icon: <Activity size={16} />,
      children: [
        { key: 'media', label: t('灯箱与排版', 'Media & type') },
        { key: 'health', label: t('结果与健康度', 'Result & rings') },
      ],
    },
  ], [releases.length, t]);

  const activeTab = section === 'media' || section === 'health' ? 'media' : section;

  const filteredReleases = useMemo(() => releases.filter(row => {
    const tagMatch = selectedTags.length === 0 || selectedTags.some(tag => row.tags.includes(tag));
    const serviceKey = typeof selectedService === 'string' ? selectedService : '';
    const serviceMatch = !serviceKey || serviceKey === 'packages' || serviceKey === 'apps' || row.service === serviceKey;
    return tagMatch && serviceMatch;
  }), [releases, selectedTags, selectedService]);

  const columns = useMemo<readonly DataTableColumn<ReleaseRecord>[]>(() => [
    {
      key: 'service',
      title: t('服务模块', 'Package / App'),
      dataIndex: 'service',
      sortable: true,
      render: value => <strong className="pg-mono">{String(value)}</strong>,
    },
    {
      key: 'env',
      title: t('环境', 'Environment'),
      dataIndex: 'env',
      filters: [
        { value: 'production', label: 'production' },
        { value: 'canary', label: 'canary' },
        { value: 'staging', label: 'staging' },
      ],
      render: value => {
        const env = String(value);
        const tone = env === 'production' ? 'success' : env === 'canary' ? 'accent' : 'warning';
        return <StatusBadge tone={tone}>{env}</StatusBadge>;
      },
    },
    { key: 'owner', title: t('负责人', 'Owner'), dataIndex: 'owner' },
    {
      key: 'coverage',
      title: t('验证通过率', 'Pass rate'),
      dataIndex: 'coverage',
      align: 'right',
      sortable: true,
      render: value => <span className="pg-mono">{String(value)}%</span>,
    },
    {
      key: 'action',
      title: t('操作', 'Action'),
      align: 'right',
      render: (_, row) => <Popconfirm
        title={t(`确认回滚 ${row.service}？`, `Roll back ${row.service}?`)}
        description={t('仅影响当前本地演练数据，可随时重置。', 'Only updates local playground data.')}
        tone="warning"
        onConfirm={() => {
          setReleases(prev => prev.filter(item => item.id !== row.id));
          toast.success(t(`已从本地列表移除 ${row.service}`, `Removed ${row.service} from local list`));
        }}
        trigger={<Button size="sm" variant="ghost">{t('回滚', 'Rollback')}</Button>}
      />,
    },
  ], [t]);

  const timelineItems = useMemo(() => [
    { time: '20:15', title: t('旗舰演练场预览就绪', 'Enterprise playground ready'), description: t('串联数据引擎、树形筛选与媒体灯箱。', 'Connects DataTable, tree filters, and lightbox.'), tone: 'accent' as const },
    { time: '18:40', title: t('组件包构建与打包验证通过', 'Package build & dry-run pack passed'), description: 'radish-ui-react · 51 files', tone: 'success' as const },
    { time: '16:12', title: t('多预设主题与圆角校验完成', 'Theme & radius parity checked'), description: '4 accents · 5 radii', tone: 'info' as const },
  ], [t]);

  return <section className="playground-page" data-enterprise-playground>
    <PageHeader
      title={t('企业级综合演练场', 'Enterprise Playground')}
      breadcrumb={[
        { label: t('概览', 'Overview'), href: '#/overview' },
        { label: t('综合演练场', 'Playground') },
      ]}
      breadcrumbLabel={t('面包屑导航', 'Breadcrumb')}
      actions={<div className="pg-header-actions">
        <AvatarGroup max={3} size="sm">
          <Avatar name="林杏" fallback="林" />
          <Avatar name="陈默" fallback="陈" />
          <Avatar name="周岚" fallback="周" />
          <Avatar name="许言" fallback="许" />
        </AvatarGroup>
        <Badge count={releases.length} tone="accent">
          <Button size="sm" variant="secondary" onClick={() => {
            setReleases(initialReleases);
            setSelectedTags([]);
            setSelectedService('');
            toast.success(t('演练数据已重置', 'Playground data reset'));
          }}>{t('重置演练数据', 'Reset data')}</Button>
        </Badge>
      </div>}
    />

    <p className="pg-intro">
      {t('本页以发布控制台为例，串联展示 RadishUI 全套企业级组件（包含标为「预览」的高阶组件）的联动体验；组件目录仍按真实业务工作台采用口径诚实标注状态。',
        'A release-console showcase linking RadishUI’s full enterprise suite (including preview-tier components). Component catalog statuses remain strictly tied to real workbench adoption.')}
    </p>

    <div className="pg-kpi-grid">
      <Card padding="sm"><Statistic title={t('活跃发布模块', 'Active modules')} value={releases.length} trend="up" trendValue="+12%" /></Card>
      <Card padding="sm"><Statistic title={t('回归通过率', 'Regression pass')} value={100} precision={1} suffix="%" trend="up" trendValue="50 / 50" /></Card>
      <Card padding="sm"><Statistic title={t('已选灰度节点', 'Canary nodes')} value={targetNodes.length} suffix={`/ ${transferNodes.length}`} trend="neutral" trendValue="Edge" /></Card>
      <Card padding="sm"><Statistic title={t('外部日期/图标强依赖', 'Extra runtime deps')} value={0} suffix="pkgs" trend="up" trendValue={t('零冗余', 'Clean')} /></Card>
    </div>

    <div className={`pg-shell${navCollapsed ? ' is-nav-collapsed' : ''}`}>
      <aside className="pg-nav-col">
        <div className="pg-nav-toggle">
          <Button
            size="sm"
            variant="ghost"
            aria-label={navCollapsed ? t('展开导航', 'Expand navigation') : undefined}
            onClick={() => setNavCollapsed(prev => !prev)}>
            {navCollapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
            {!navCollapsed && <span>{t('收起导航', 'Collapse')}</span>}
          </Button>
        </div>
        <NavMenu
          label={t('演练场模块导航', 'Playground sections')}
          items={navItems}
          collapsed={navCollapsed}
          selectedKey={section}
          defaultOpenKeys={['observability']}
          onSelect={key => setSection(key)}
        />
      </aside>

      <div className="pg-workspace">
        <Tabs value={activeTab} onValueChange={next => setSection(next)}>
          <TabsList
            label={t('演练场景切换', 'Playground views')}
            items={[
              { value: 'pipeline', label: t('发布与数据引擎', 'Pipeline & DataTable') },
              { value: 'config', label: t('高级表单与灰度', 'Advanced form & rollout') },
              { value: 'media', label: t('媒体、排版与状态', 'Media, type & states') },
            ]}
          />

          <TabsContent value="pipeline">
            <div className="pg-panel-stack">
              <Card padding="md">
                <Steps
                  label={t('发布阶段', 'Release stages')}
                  current={stepIndex}
                  onStepClick={setStepIndex}
                  items={[
                    { title: t('设计契约', 'Contract'), description: t('Token 与 API', 'Tokens & API') },
                    { title: t('回归验证', 'Verification'), description: t('单测与交互', 'Unit & E2E') },
                    { title: t('灰度演练', 'Canary'), description: t('节点分发', 'Edge rollout') },
                    { title: t('正式收口', 'Finalize'), description: t('同步记录', 'Sync logs') },
                  ]}
                />
              </Card>

              <Card padding="md" className="pg-filter-card">
                <div className="pg-filters">
                  <TreeSelect
                    label={t('按模块树筛选', 'Filter by module tree')}
                    placeholder={t('全部模块', 'All modules')}
                    nodes={serviceTree}
                    value={selectedService}
                    onValueChange={next => setSelectedService(next ?? '')}
                    searchable
                    clearable
                  />
                  <MultiSelect
                    label={t('按标签筛选', 'Filter by tags')}
                    placeholder={t('筛选标签…', 'Filter tags…')}
                    options={[
                      { value: 'core', label: 'core' },
                      { value: 'a11y', label: 'a11y' },
                      { value: 'tokens', label: 'tokens' },
                      { value: 'docs', label: 'docs' },
                      { value: 'playground', label: 'playground' },
                    ]}
                    value={selectedTags}
                    onValueChange={setSelectedTags}
                    maxTagCount={2}
                    clearable
                  />
                  <DateRangePicker
                    label={t('统计时间区间', 'Date window')}
                    value={dateRange}
                    onValueChange={setDateRange}
                    clearable
                  />
                </div>
              </Card>

              <div className="pg-split-grid">
                <div className="pg-main-col">
                  <DataTable<ReleaseRecord>
                    label={t('演练场发布模块列表', 'Playground release records')}
                    data={filteredReleases}
                    columns={columns}
                    rowKey="id"
                    rowSelection={{
                      selectedRowKeys,
                      onChange: keys => setSelectedRowKeys(keys),
                    }}
                    expandable={{
                      expandedRowRender: row => <div className="pg-expand-note">
                        <ShieldCheck size={15} aria-hidden="true" />
                        <span>{row.notes}</span>
                      </div>,
                    }}
                  />
                </div>
                <Card padding="md" className="pg-side-col">
                  <h3 className="pg-subhead">{t('实时动态', 'Activity')}</h3>
                  <Timeline items={timelineItems} pending={t('正在巡检多端布局…', 'Inspecting viewports…')} label={t('发布动态', 'Release activity')} />
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="config">
            <div className="pg-panel-stack">
              <Card padding="md">
                <Form layout="horizontal" labelWidth={128} onValidSubmit={() => {
                  toast.success(t('演练配置已在本地生效', 'Playground config applied locally'));
                }}>
                  <FormField label={t('目标区域节点', 'Target region')}>
                    <Cascader
                      label={t('目标区域节点', 'Target region')}
                      options={regionCascader}
                      value={region}
                      onValueChange={setRegion}
                      clearable
                    />
                  </FormField>
                  <FormField label={t('计划发布窗口', 'Release window')}>
                    <div className="pg-inline-pair">
                      <DatePicker label={t('发布日期', 'Release date')} value={scheduleDate} onValueChange={setScheduleDate} clearable />
                      <TimePicker label={t('发布时间', 'Release time')} value={scheduleTime} onValueChange={setScheduleTime} clearable />
                    </div>
                  </FormField>
                  <FormField label={t('品牌强调色', 'Brand swatch')}>
                    <ColorPicker label={t('品牌强调色', 'Brand swatch')} value={brandColor} onValueChange={setBrandColor} />
                  </FormField>
                  <FormField label={t('稳定性自评', 'Readiness score')}>
                    <Rate label={t('稳定性自评', 'Readiness score')} value={riskRate} allowHalf onValueChange={setRiskRate} />
                  </FormField>
                  <FormField label={t('通知渠道', 'Channels')}>
                    <CheckboxGroup
                      orientation="horizontal"
                      label={t('通知渠道', 'Channels')}
                      value={channels}
                      onValueChange={setChannels}
                      options={[
                        { value: 'inapp', label: t('站内信', 'In-app') },
                        { value: 'webhook', label: 'Webhook' },
                        { value: 'digest', label: t('周报摘要', 'Weekly digest') },
                      ]}
                    />
                  </FormField>
                  <FormField label={t('发布凭据', 'Deploy token')}>
                    <PasswordInput aria-label={t('发布凭据', 'Deploy token')} value={deployToken} onChange={event => setDeployToken(event.target.value)} showCount maxLength={32} />
                  </FormField>
                  <FormField label={t('灰度实例分配', 'Canary nodes')}>
                    <Transfer
                      label={t('灰度实例分配', 'Canary nodes')}
                      dataSource={transferNodes}
                      targetKeys={targetNodes}
                      onChange={keys => setTargetNodes(keys)}
                      searchable
                      titles={[t('可用节点', 'Available'), t('已选灰度', 'Selected')]}
                    />
                  </FormField>
                  <div className="pg-form-actions">
                    <Button type="submit">{t('应用本地演练配置', 'Apply local config')}</Button>
                  </div>
                </Form>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="media">
            <div className="pg-media-grid">
              <Card padding="md" className="pg-media-card">
                <TypographyTitle level={3}>{t('多媒体灯箱与语义排版', 'Lightbox media & typography')}</TypographyTitle>
                <TypographyParagraph tone="secondary">
                  {t('点击下方缩略图可唤起全屏预览灯箱，支持缩放、旋转与无滚动回焦；下方命令行内置一键复制。',
                    'Click the preview to launch the full-screen lightbox with zoom, rotate, and focus return. Copy the CLI snippet below in one click.')}
                </TypographyParagraph>
                <Image src={previewArtwork} alt={t('RadishUI 语义色视觉预览', 'RadishUI semantic visual preview')} width="100%" height={180} />
                <div className="pg-typo-row">
                  <TypographyText code copyable>npm run build && npm run pack:verify</TypographyText>
                </div>
              </Card>

              <Card padding="md" className="pg-media-card">
                <div className="pg-card-head-row">
                  <TypographyTitle level={3}>{t('健康度环形与状态页', 'Health rings & result states')}</TypographyTitle>
                  <Button size="sm" variant="secondary" onClick={() => setSpinning(prev => !prev)}>
                    <Layers size={14} aria-hidden="true" />{spinning ? t('停止加载态', 'Stop spin') : t('预览加载态', 'Preview spin')}
                  </Button>
                </div>
                <div className="pg-rings">
                  <Progress type="circle" value={96} tone="success" diameter={92} label={t('构建健康度', 'Build health')} />
                  <Progress type="dashboard" value={84} tone="accent" diameter={96} label={t('覆盖率仪表盘', 'Coverage gauge')} />
                </div>
                <div className="pg-result-switch">
                  {(['success', '404', 'error'] as const).map(st => (
                    <Button key={st} size="sm" variant={resultStatus === st ? 'soft' : 'ghost'} onClick={() => setResultStatus(st)}>{st}</Button>
                  ))}
                </div>
                <Spin spinning={spinning} tip={t('同步状态中…', 'Syncing state…')}>
                  <Result
                    status={resultStatus}
                    title={resultStatus === 'success' ? t('全部校验通过', 'All checks passed') : resultStatus === '404' ? t('未找到目标资源', 'Resource not found') : t('构建检测到异常', 'Build anomaly detected')}
                    subTitle={locale === 'en' ? 'Switch statuses above to inspect icons, monospace codes, and contrast.' : '切换上方按钮可实时预览图标、等宽状态码与明暗对比度。'}
                  />
                </Spin>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  </section>;
}
