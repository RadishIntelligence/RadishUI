import { useState } from 'react';
import { Copy, FileText, ListChecks, PanelsTopLeft, Search, Trash2 } from 'lucide-react';
import {
  Badge, Breadcrumb, Button, Command, CommandDialog, NavMenu, type NavMenuItem, Pagination,
  Section, type StepItem, Steps, TableOfContents,
} from '@radishintelligence/radish-ui-react';
import type { PilotExample } from '../component-pilot-examples';

function BreadcrumbBasic() {
  return <Breadcrumb items={[
    { label: '工作区', href: '#/overview' },
    { label: '组件目录', href: '#/catalog' },
    { label: 'Breadcrumb' },
  ]} />;
}

function BreadcrumbSeparator() {
  return <Breadcrumb separator="/" label="文档路径" items={[
    { label: '设计基础', href: '#/foundations' },
    { label: '组件规范', href: '#/catalog' },
    { label: '导航模式' },
  ]} />;
}

function BreadcrumbInteractive() {
  const [trail, setTrail] = useState(['资源库', '设计规范', '2026-12 评审']);
  return <div className="doc-example-stack">
    <Breadcrumb label="交互路径" items={trail.map((label, index) => ({
      label,
      onClick: index < trail.length - 1 ? () => setTrail(trail.slice(0, index + 1)) : undefined,
    }))} />
    {trail.length < 3 && <div><Button size="sm" variant="secondary" onClick={() => setTrail(['资源库', '设计规范', '2026-12 评审'])}>恢复完整路径</Button></div>}
  </div>;
}

const sampleCommands = [
  { id: 'new-doc', group: '常用操作', label: '新建文档', shortcut: 'N', keywords: ['create', 'document'], icon: <FileText size={16} /> },
  { id: 'copy-link', group: '常用操作', label: '复制当前链接', shortcut: '⌘C', keywords: ['share', 'url'], icon: <Copy size={16} /> },
  { id: 'open-review', group: '导航', label: '打开发布检查清单', keywords: ['checklist', 'release'], icon: <ListChecks size={16} /> },
  { id: 'locked-action', group: '导航', label: '归档工作区（不可用）', disabled: true, icon: <Trash2 size={16} /> },
];

function CommandInline() {
  const [last, setLast] = useState('');
  return <div className="doc-example-stack">
    <Command items={sampleCommands} onSelect={item => setLast(item.label)} />
    {last && <span className="doc-example-note">最近执行：{last}</span>}
  </div>;
}

function CommandPaletteDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState('');
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <Button variant="secondary" onClick={() => setOpen(true)}><Search size={15} />打开命令面板</Button>
      {last && <span className="doc-example-note">已选择：{last}</span>}
    </div>
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      enableShortcut={false}
      title="演示命令面板"
      items={sampleCommands}
      onSelect={item => setLast(item.label)}
    />
  </div>;
}

function CommandControlled() {
  const [query, setQuery] = useState('文档');
  return <div className="doc-example-stack">
    <Command items={sampleCommands} query={query} onQueryChange={setQuery} emptyText="没有找到相关命令" />
    <div className="doc-example-row">
      <Button size="sm" variant="ghost" onClick={() => setQuery('')}>重置筛选</Button>
      <Button size="sm" variant="ghost" onClick={() => setQuery('不存在')}>测试空态</Button>
    </div>
  </div>;
}

const releaseSteps: readonly StepItem[] = [
  { title: '设计契约', description: '确认 Token 与交互边界' },
  { title: '组件实现', description: '零依赖编写与双端样式' },
  { title: '回归验收', description: 'Playwright 与明暗实图' },
  { title: '本地收口', description: '同步文档与本周开发记录' },
];

function StepsBasic() {
  const [current, setCurrent] = useState(1);
  return <div className="doc-example-stack">
    <Steps items={releaseSteps} current={current} onStepClick={setCurrent} label="发布流程" />
    <div className="doc-example-row">
      <Button size="sm" variant="secondary" disabled={current <= 0} onClick={() => setCurrent(c => c - 1)}>上一步</Button>
      <Button size="sm" disabled={current >= releaseSteps.length - 1} onClick={() => setCurrent(c => c + 1)}>下一步</Button>
    </div>
  </div>;
}

function StepsVerticalError() {
  return <Steps orientation="vertical" current={2} status="error" items={[
    { title: '准备构建产物', description: '打包 ESM 与类型声明完成' },
    { title: '执行契约校验', description: 'API、目录与搜索索引一致' },
    { title: '跨端视觉抽检', description: '检测到窄屏溢出，待修复' },
  ]} label="构建诊断步骤" />;
}

function StepsDot() {
  return <Steps variant="dot" current={2} items={releaseSteps} label="极简点状步骤" />;
}

const sampleNavItems: readonly NavMenuItem[] = [
  { key: 'overview', label: '工作台概览', icon: <PanelsTopLeft size={16} /> },
  {
    key: 'components',
    label: '组件体系',
    icon: <ListChecks size={16} />,
    children: [
      { key: 'forms', label: '表单与选择器', badge: <Badge count={12} tone="neutral" /> },
      { key: 'data', label: '树形与数据引擎' },
      { key: 'media', label: '多媒体与展示' },
    ],
  },
  {
    key: 'docs',
    label: '文档规范',
    icon: <FileText size={16} />,
    children: [
      { key: 'tokens', label: '语义 Token' },
      { key: 'a11y', label: '无障碍基线' },
    ],
  },
  { key: 'archived', label: '已归档方案', icon: <Trash2 size={16} />, disabled: true },
];

function NavMenuBasic() {
  const [selected, setSelected] = useState('forms');
  return <div className="doc-example-stack">
    <NavMenu items={sampleNavItems} selectedKey={selected} defaultOpenKeys={['components']} onSelect={key => setSelected(key)} />
    <p className="doc-example-note">当前菜单项：{selected}</p>
  </div>;
}

function NavMenuCollapsed() {
  const [collapsed, setCollapsed] = useState(true);
  const [selected, setSelected] = useState('data');
  return <div className="doc-example-stack">
    <div><Button size="sm" variant="secondary" onClick={() => setCollapsed(c => !c)}>{collapsed ? '展开侧栏' : '收起为图标轨'}</Button></div>
    <NavMenu items={sampleNavItems} collapsed={collapsed} selectedKey={selected} defaultOpenKeys={['components']} onSelect={key => setSelected(key)} />
  </div>;
}

function NavMenuLinks() {
  return <NavMenu defaultSelectedKey="catalog" items={[
    { key: 'overview', label: '概览', href: '#/overview', icon: <PanelsTopLeft size={16} /> },
    { key: 'catalog', label: '组件目录', href: '#/catalog', icon: <ListChecks size={16} /> },
    { key: 'foundations', label: '视觉基础', href: '#/foundations', icon: <FileText size={16} /> },
  ]} label="链接导航示例" />;
}

function PaginationBasic() {
  const [page, setPage] = useState(2);
  const [pageSize, setPageSize] = useState(10);
  const total = 42;
  return <Pagination page={page} pageCount={Math.ceil(total / pageSize)} pageSize={pageSize} totalItems={total}
    onPageChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(1); }} />;
}

function PaginationSizes() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const total = 42;
  return <div className="doc-example-stack">
    <Pagination page={page} pageCount={Math.ceil(total / pageSize)} pageSize={pageSize} totalItems={total}
      pageSizeOptions={[5, 10, 20]} onPageChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(1); }} />
    <p className="doc-example-note">当前第 {page} 页，每页 {pageSize} 条。</p>
  </div>;
}

function PaginationSingle() {
  return <Pagination page={1} pageCount={1} pageSize={10} totalItems={8} onPageChange={() => {}} onPageSizeChange={() => {}} />;
}

function PaginationJump() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const total = 76;
  return <div className="doc-example-stack">
    <Pagination page={page} pageCount={Math.ceil(total / pageSize)} pageSize={pageSize} totalItems={total}
      onPageChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(1); }} />
    <p className="doc-example-note">跳页输入非法值时提示 1–总页数之间的整数；按 Enter 提交。</p>
  </div>;
}

function TocBasic() {
  const [current, setCurrent] = useState('import');
  return <TableOfContents label="页内目录" currentId={current} onNavigate={(id, event) => { event.preventDefault(); setCurrent(id); }} items={[
    { id: 'import', text: '导入' },
    { id: 'examples', text: '示例' },
    { id: 'api', text: 'API' },
  ]} />;
}

function TocLevels() {
  return <TableOfContents label="章节" currentId="api" onNavigate={(_, event) => event.preventDefault()} items={[
    { id: 'import', text: '导入' },
    { id: 'examples', text: '示例' },
    { id: 'api', text: 'API', level: 3 },
    { id: 'keyboard', text: '键盘与可访问性', level: 3 },
  ]} />;
}

function TocNavigate() {
  const [current, setCurrent] = useState('overview');
  return <div className="doc-example-stack">
    <TableOfContents label="目录" currentId={current} onNavigate={(id, event) => { event.preventDefault(); setCurrent(id); }} items={[
      { id: 'overview', text: '概览' },
      { id: 'settings', text: '设置' },
    ]} />
    <p className="doc-example-note">当前：{current}</p>
  </div>;
}

function TocSections() {
  const [current, setCurrent] = useState('toc-overview');
  const items = [
    { id: 'toc-overview', text: '概览' },
    { id: 'toc-settings', text: '设置' },
    { id: 'toc-history', text: '历史' },
  ];
  return <div className="doc-example-stack">
    <TableOfContents label="页面章节" currentId={current} onNavigate={(id, event) => { event.preventDefault(); setCurrent(id); }} items={items} />
    <Section title="概览" id="toc-overview"><p className="doc-example-note">当前项由页面状态驱动，目录不监听滚动。</p></Section>
    <Section title="设置" id="toc-settings"><p className="doc-example-note">点击目录切换 currentId，aria-current 随更新。</p></Section>
    <Section title="历史" id="toc-history"><p className="doc-example-note">示例只更新目录状态，不改变站点路由。</p></Section>
    <p className="doc-example-note">当前：{current}</p>
  </div>;
}

export const navigationExamples: Record<string, readonly PilotExample[]> = {
  pagination: [
    {
      id: 'basic',
      title: '基础分页',
      titleEn: 'Basic pagination',
      description: '页码、页大小与跳页；pageCount 由调用方计算。',
      descriptionEn: 'Page numbers, page size, and jump; the caller computes pageCount.',
      code: `const [page, setPage] = useState(2);
const [pageSize, setPageSize] = useState(10);
const total = 42;

<Pagination page={page} pageCount={Math.ceil(total / pageSize)} pageSize={pageSize} totalItems={total}
  onPageChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(1); }} />`,
      preview: <PaginationBasic />,
    },
    {
      id: 'sizes',
      title: '每页条数',
      titleEn: 'Page size',
      description: 'pageSizeOptions 控制可选项；切换后回到第一页。',
      descriptionEn: 'pageSizeOptions controls the choices; changing the page size returns to the first page.',
      code: `const [page, setPage] = useState(1);
const [pageSize, setPageSize] = useState(5);
const total = 42;

<Pagination page={page} pageCount={Math.ceil(total / pageSize)} pageSize={pageSize} totalItems={total}
  pageSizeOptions={[5, 10, 20]} onPageChange={setPage}
  onPageSizeChange={size => { setPageSize(size); setPage(1); }} />`,
      preview: <PaginationSizes />,
    },
    {
      id: 'single',
      title: '单页',
      titleEn: 'Single page',
      description: '只有一页时隐藏页码与跳页，保留当前位置。',
      descriptionEn: 'With only one page, page numbers and jump are hidden and the current position is kept.',
      code: `<Pagination page={1} pageCount={1} pageSize={10} totalItems={8}
  onPageChange={() => {}} onPageSizeChange={() => {}} />`,
      preview: <PaginationSingle />,
    },
    {
      id: 'jump',
      title: '跳页与校验',
      titleEn: 'Jump and validation',
      description: '跳页输入按 Enter 提交；非法值提示 1–总页数之间的整数。',
      descriptionEn: 'The jump input submits on Enter; an invalid value prompts for an integer between 1 and the total pages.',
      code: `import { useState } from 'react';

const [page, setPage] = useState(1);
const [pageSize, setPageSize] = useState(10);
const total = 76;

<Pagination page={page} pageCount={Math.ceil(total / pageSize)} pageSize={pageSize} totalItems={total}
  onPageChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(1); }} />`,
      preview: <PaginationJump />,
    },
  ],
  'table-of-contents': [
    {
      id: 'basic',
      title: '基础目录',
      titleEn: 'Basic outline',
      description: 'currentId 标记当前章节；onNavigate 可拦截跳转。',
      descriptionEn: 'currentId marks the current section; onNavigate can intercept navigation.',
      code: `const [current, setCurrent] = useState('import');

<TableOfContents label="页内目录" currentId={current}
  onNavigate={(id, event) => { event.preventDefault(); setCurrent(id); }} items={[
    { id: 'import', text: '导入' },
    { id: 'examples', text: '示例' },
    { id: 'api', text: 'API' },
  ]} />`,
      preview: <TocBasic />,
    },
    {
      id: 'levels',
      title: '层级',
      titleEn: 'Levels',
      description: 'level 控制缩进；当前项不只靠颜色。',
      descriptionEn: 'level controls indentation; the current item does not rely on color alone.',
      code: `<TableOfContents label="章节" currentId="api"
  onNavigate={(_, event) => event.preventDefault()} items={[
    { id: 'import', text: '导入' },
    { id: 'examples', text: '示例' },
    { id: 'api', text: 'API', level: 3 },
    { id: 'keyboard', text: '键盘与可访问性', level: 3 },
  ]} />`,
      preview: <TocLevels />,
    },
    {
      id: 'navigate',
      title: '当前项联动',
      titleEn: 'Current item sync',
      description: '点击后更新 currentId，用 aria-current 表达位置。',
      descriptionEn: 'Clicking updates currentId, and aria-current expresses the position.',
      code: `const [current, setCurrent] = useState('overview');

<TableOfContents label="目录" currentId={current}
  onNavigate={(id, event) => { event.preventDefault(); setCurrent(id); }} items={[
    { id: 'overview', text: '概览' },
    { id: 'settings', text: '设置' },
  ]} />`,
      preview: <TocNavigate />,
    },
    {
      id: 'sections',
      title: '与页面分区联动',
      titleEn: 'Section sync',
      description: '目录与页面分区组合；currentId 由页面驱动，组件不监听滚动。',
      descriptionEn: 'The outline works with page sections; the page drives currentId, and the component does not listen to scrolling.',
      code: `import { useState } from 'react';

const [current, setCurrent] = useState('toc-overview');
const items = [
  { id: 'toc-overview', text: '概览' },
  { id: 'toc-settings', text: '设置' },
  { id: 'toc-history', text: '历史' },
];

<div>
  <TableOfContents label="页面章节" currentId={current}
    onNavigate={(id, event) => { event.preventDefault(); setCurrent(id); }} items={items} />
  <Section title="概览" id="toc-overview"><p>当前项由页面状态驱动，目录不监听滚动。</p></Section>
  <Section title="设置" id="toc-settings"><p>点击目录切换 currentId，aria-current 随更新。</p></Section>
  <Section title="历史" id="toc-history"><p>示例只更新目录状态，不改变站点路由。</p></Section>
  <p>当前：{current}</p>
</div>`,
      preview: <TocSections />,
    },
  ],
  breadcrumb: [
    {
      id: 'basic',
      title: '基础层级路径',
      titleEn: 'Basic hierarchy path',
      description: '末项默认标记 aria-current="page"，其余项提供 href 渲染为链接。',
      descriptionEn: 'The last item defaults to aria-current="page", while earlier entries with href render as links.',
      code: `<Breadcrumb items={[
  { label: '工作区', href: '#/overview' },
  { label: '组件目录', href: '#/catalog' },
  { label: 'Breadcrumb' },
]} />`,
      preview: <BreadcrumbBasic />,
    },
    {
      id: 'separator',
      title: '自定义分隔符',
      titleEn: 'Custom separator',
      description: 'separator 可替换为斜杠或其他符号，辅助技术自动忽略分隔节点。',
      descriptionEn: 'separator can be replaced with a slash or another symbol and stays hidden from assistive technology.',
      code: `<Breadcrumb separator="/" label="文档路径" items={[
  { label: '设计基础', href: '#/foundations' },
  { label: '组件规范', href: '#/catalog' },
  { label: '导航模式' },
]} />`,
      preview: <BreadcrumbSeparator />,
    },
    {
      id: 'interactive',
      title: '按钮回调导航',
      titleEn: 'Button callback navigation',
      description: '省略 href 并传入 onClick 时渲染为原生按钮，适合应用内状态切换。',
      descriptionEn: 'Omitting href and passing onClick renders a native button for in-app state navigation.',
      code: `<Breadcrumb label="交互路径" items={trail.map((label, index) => ({
  label,
  onClick: index < trail.length - 1 ? () => setTrail(trail.slice(0, index + 1)) : undefined,
}))} />`,
      preview: <BreadcrumbInteractive />,
    },
  ],
  command: [
    {
      id: 'inline',
      title: '内嵌命令列表',
      titleEn: 'Inline command list',
      description: '支持分组、图标、快捷键提示、禁用项跳过与上下键 + Enter 激活。',
      descriptionEn: 'Supports groups, icons, shortcut badges, skipping disabled items, and Arrow + Enter activation.',
      code: `<Command items={commands} onSelect={item => runCommand(item)} />`,
      preview: <CommandInline />,
    },
    {
      id: 'dialog',
      title: '⌘K 快捷命令面板',
      titleEn: '⌘K command dialog',
      description: 'CommandDialog 在根部启用 enableShortcut 后全局监听 Cmd+K / Ctrl+K，关闭自动无滚动回焦。',
      descriptionEn: 'CommandDialog listens for Cmd+K / Ctrl+K when enableShortcut is enabled and returns focus without scrolling on close.',
      code: `const [open, setOpen] = useState(false);

<Button variant="secondary" onClick={() => setOpen(true)}>打开命令面板</Button>
<CommandDialog open={open} onOpenChange={setOpen} title="快捷命令" items={commands} />`,
      preview: <CommandPaletteDemo />,
    },
    {
      id: 'controlled',
      title: '受控查询与空态',
      titleEn: 'Controlled query and empty state',
      description: '通过 query / onQueryChange 外部接管筛选词，无结果时以 role="status" 播报空态。',
      descriptionEn: 'Control the search query with query and onQueryChange; empty results announce via role="status".',
      code: `const [query, setQuery] = useState('文档');

<Command items={commands} query={query} onQueryChange={setQuery} emptyText="没有找到相关命令" />`,
      preview: <CommandControlled />,
    },
  ],
  steps: [
    {
      id: 'basic',
      title: '水平步骤与点击跳转',
      titleEn: 'Horizontal interactive steps',
      description: '支持状态自动推导、点击切换步骤与 640px 以下窄屏自动纵向折叠。',
      descriptionEn: 'Derives wait/process/finish states automatically, supports click navigation, and stacks vertically below 640px.',
      code: `<Steps items={releaseSteps} current={current} onStepClick={setCurrent} label="发布流程" />`,
      preview: <StepsBasic />,
    },
    {
      id: 'vertical',
      title: '垂直步骤与错误态',
      titleEn: 'Vertical steps with error status',
      description: 'orientation="vertical" 适合长说明流程，status="error" 突出当前阻塞步骤。',
      descriptionEn: 'orientation="vertical" fits detailed descriptions, and status="error" highlights a failing step.',
      code: `<Steps orientation="vertical" current={2} status="error" items={items} />`,
      preview: <StepsVerticalError />,
    },
    {
      id: 'dot',
      title: '极简点状步骤条',
      titleEn: 'Minimalist dot steps',
      description: 'variant="dot" 用轻量化圆点表达节点进度。',
      descriptionEn: 'variant="dot" renders compact dot indicators for lighter workflows.',
      code: `<Steps variant="dot" current={2} items={releaseSteps} />`,
      preview: <StepsDot />,
    },
  ],
  'nav-menu': [
    {
      id: 'basic',
      title: '多级可展开侧栏菜单',
      titleEn: 'Multi-level collapsible sidebar menu',
      description: '支持嵌套子菜单、前置图标、角标与禁用项，选中项标记 aria-current="page"。',
      descriptionEn: 'Supports nested submenus, leading icons, badges, disabled items, and aria-current="page".',
      code: `<NavMenu items={sampleNavItems} selectedKey={selected} defaultOpenKeys={['components']} onSelect={setSelected} />`,
      preview: <NavMenuBasic />,
    },
    {
      id: 'collapsed',
      title: '收起态图标轨与悬浮子菜单',
      titleEn: 'Collapsed icon rail with popover submenus',
      description: 'collapsed={true} 收窄为 52px 图标轨，点击分组图标以浮层展示子菜单。',
      descriptionEn: 'collapsed={true} narrows to a 52px icon rail where group triggers open submenu popovers.',
      code: `<NavMenu items={sampleNavItems} collapsed={collapsed} selectedKey={selected} onSelect={setSelected} />`,
      preview: <NavMenuCollapsed />,
    },
    {
      id: 'links',
      title: '原生链接导航项',
      titleEn: 'Native link navigation items',
      description: '为菜单项提供 href 时直接渲染原生 a 标签，保持浏览器右键与新标签打开行为。',
      descriptionEn: 'Passing href renders native anchor links preserving standard browser navigation.',
      code: `<NavMenu defaultSelectedKey="catalog" items={linkItems} />`,
      preview: <NavMenuLinks />,
    },
  ],
};
