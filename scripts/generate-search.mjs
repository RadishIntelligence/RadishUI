import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { changelog, changelogKindLabels } from '../apps/docs/src/changelog.ts';
import { componentCatalog, componentGroups } from '../apps/docs/src/component-catalog.ts';
import { patternCatalog, patternGroups } from '../apps/docs/src/pattern-catalog.ts';
import { iconReference, iconReferenceGroupLabels } from '../apps/docs/src/icon-reference.ts';

// The site search index is generated from the same sources as the pages it points at.
// `--check` keeps `site-search.generated.ts` in sync in `npm run check`; the page never
// hand-maintains a second list of components, icons, or changelog entries.

const output = new URL('../apps/docs/src/site-search.generated.ts', import.meta.url);

const pageEntries = [
  {
    id: 'page:overview', kind: 'page', group: { zh: '入口', en: 'Entry' },
    title: { zh: '概览', en: 'Overview' },
    description: { zh: '视觉基础、组件与页面范例的入口。', en: 'Entry to foundations, components, and page examples.' },
    href: '#/overview', keywords: ['首页', '工作台', 'home', 'workbench'],
  },
  {
    id: 'page:catalog', kind: 'page', group: { zh: '文档', en: 'Docs' },
    title: { zh: '组件目录', en: 'Component catalog' },
    description: { zh: `${componentCatalog.length} 个组件与页面原语的文档目录，支持名称、说明与分组搜索。`, en: `Documentation catalog for ${componentCatalog.length} components and page primitives, searchable by name, summary, or group.` },
    href: '#/catalog', keywords: ['组件', '目录', 'components', 'catalog', '文档'],
  },
  {
    id: 'page:playground', kind: 'page', group: { zh: '演练', en: 'Showcase' },
    title: { zh: '综合演练场', en: 'Enterprise playground' },
    description: { zh: '企业级综合演练场，串联展示数据表格、树形选择、步骤条、导航菜单与灯箱。', en: 'Enterprise showcase combining DataTable, tree pickers, steps, navigation menus, and media lightbox.' },
    href: '#/playground', keywords: ['演练场', '综合演示', 'playground', 'enterprise', 'showcase'],
  },
  {
    id: 'page:assistant', kind: 'page', group: { zh: '演示', en: 'Demo' },
    title: { zh: '组件助手工作台', en: 'Component assistant' },
    description: { zh: '纯本地 AI Agent 交互演示工作台，覆盖对话流、思考步骤、执行计划审批与实时代码画布。', en: 'Local deterministic AI Agent UI demo featuring conversation, reasoning trace, plan approval, and live code canvas.' },
    href: '#/assistant', keywords: ['助手', '对话', '指令', 'ai', 'agent', 'assistant', 'prompt', 'plan'],
  },
  {
    id: 'page:patterns', kind: 'page', group: { zh: '文档', en: 'Docs' },
    title: { zh: '模式', en: 'Patterns' },
    description: { zh: `${patternCatalog.length} 个由共享组件组成的真实场景，含组成、状态、键盘与采用位置。`, en: `${patternCatalog.length} real scenarios composed from shared components, with composition, states, keyboard notes, and adoption links.` },
    href: '#/patterns', keywords: ['模式', '组合', 'pattern', 'recipe', 'composition', '场景'],
  },
  {
    id: 'page:foundations', kind: 'page', group: { zh: '设计', en: 'Design' },
    title: { zh: '视觉基础', en: 'Foundations' },
    description: { zh: '语义颜色、组织标识候选色、排版、间距与动效。', en: 'Semantic colors, proposed brand palette, typography, spacing, and motion.' },
    href: '#/foundations', keywords: ['token', 'tokens', '颜色', '品牌色板', '组织标识', '候选色', 'brand palette', '排版', '间距', '动效', 'color', 'typography', 'spacing', 'motion'],
  },
  {
    id: 'page:icons', kind: 'page', group: { zh: '参考', en: 'Reference' },
    title: { zh: '图标参考', en: 'Icon reference' },
    description: { zh: '展示站实际使用的 lucide-react 图标与用途分组。', en: 'lucide-react icons used by the showcase, grouped by role.' },
    href: '#/icons', keywords: ['图标', 'lucide', 'icon', '复制'],
  },
  {
    id: 'page:changelog', kind: 'page', group: { zh: '版本', en: 'Versions' },
    title: { zh: '变更记录', en: 'Changelog' },
    description: { zh: '内部版本、目录状态与按日期倒序的变更记录。', en: 'Internal version, catalog status, and dated changes.' },
    href: '#/changelog', keywords: ['版本', '发布', 'changelog', 'version', 'release'],
  },
  {
    id: 'page:platforms', kind: 'page', group: { zh: '接入', en: 'Adoption' },
    title: { zh: '平台与接入', en: 'Platforms' },
    description: { zh: 'React 与 Flutter 的实现边界、接入状态与发行范围。', en: 'React and Flutter boundaries, adoption status, and release scope.' },
    href: '#/platforms', keywords: ['平台', '接入', 'flutter', 'react', 'adoption'],
  },
  {
    id: 'page:resources', kind: 'page', group: { zh: '演示', en: 'Demo' },
    title: { zh: '资源库', en: 'Resources' },
    description: { zh: '本地资源库的检索、筛选、新建与详情。', en: 'Local resource library search, filters, creation, and details.' },
    href: '#/resources', keywords: ['资源', '搜索', '筛选', 'resources', 'filter'],
  },
  {
    id: 'page:settings', kind: 'page', group: { zh: '演示', en: 'Demo' },
    title: { zh: '偏好设置', en: 'Preferences' },
    description: { zh: '外观、密度、字号、行高与通知偏好。', en: 'Appearance, density, font size, line height, and notification preferences.' },
    href: '#/settings', keywords: ['偏好', '外观', '密度', '主题', 'settings', 'appearance', 'density', 'theme'],
  },
  {
    id: 'page:document', kind: 'page', group: { zh: '演示', en: 'Demo' },
    title: { zh: '文档', en: 'Documents' },
    description: { zh: '文档阅读、章节定位与本地编辑。', en: 'Document reading, section navigation, and local editing.' },
    href: '#/document', keywords: ['文档', '文章', '编辑', 'document', 'article', 'edit'],
  },
];

const componentGroupLabels = new Map(componentGroups.map(group => [group.id, { zh: group.label, en: group.labelEn }]));
const patternGroupLabels = new Map(patternGroups.map(group => [group.id, { zh: group.label, en: group.labelEn }]));

const patternAliases = {
  'resource-browser': ['筛选', '列表', '详情', '空态', '抽屉', 'browse', 'filter', 'drawer'],
  'settings-form': ['设置', '偏好', '未保存', '保存', '表单', 'dirty', 'save'],
  'create-resource-dialog': ['新建', '创建', '对话框', '标签', '附件', '上传', 'dialog', 'create', 'upload'],
  'destructive-confirmation': ['删除', '确认', '危险', '放弃', 'confirm', 'danger'],
  'async-state-recovery': ['加载', '失败', '重试', '恢复', '404', 'spin', 'skeleton', 'result', 'error', 'loading', 'recovery'],
  'inline-draft-safeguard': ['气泡确认', '恢复默认', '草稿', 'popconfirm', 'badge', 'draft', 'reset'],
  'batch-table-actions': ['批量', '勾选', '多选', '操作栏', '列显隐', '日期筛选', 'datatable', 'batch', 'bulk'],
  'multi-step-wizard': ['向导', '多步', '分步', '流程', 'steps', 'wizard', 'stepper'],
  'ai-agent-workspace': ['ai', 'agent', '助手', '对话', '审批', '思考', '指令', 'assistant', 'prompt', 'plan'],
};

// Component summaries are behavior prose; add a small explicit set of common Chinese aliases
// so searching「按钮」「表单」also finds the English-named components.
const componentAliases = {
  button: ['按钮'],
  'icon-button': ['图标按钮'],
  form: ['表单', '校验', '水平表单', '动态表单', 'formlist'],
  'form-field': ['表单字段', '字段'],
  input: ['输入框', '文本输入', '密码框', 'password', '字数统计'],
  textarea: ['文本域', '多行输入', '字数统计'],
  'input-otp': ['验证码', '一次性密码'],
  select: ['选择器', '下拉'],
  combobox: ['可搜索选择', '组合框', '自动补全', '筛选选择'],
  'multi-select': ['多选下拉', '多选标签', '多选选择'],
  cascader: ['级联选择', '多级联动', '省市区', '分类选择'],
  slider: ['滑块', '滑动条', '区间滑块'],
  'color-picker': ['颜色选择', '取色器', '调色盘', 'hex'],
  calendar: ['日历', '月历', '年历'],
  'date-picker': ['日期选择', '日期', '日历选择'],
  'date-range-picker': ['日期区间', '日期范围', '时间段'],
  'time-picker': ['时间选择', '时分秒', '时刻'],
  'tree-select': ['树选择', '树形下拉', '目录选择'],
  'tag-input': ['标签输入'],
  'radio-group': ['单选'],
  checkbox: ['复选框', '多选', '半选'],
  'checkbox-group': ['复选组', '多选组', '复选框组'],
  rate: ['评分', '星级', '打分'],
  transfer: ['穿梭框', '双栏选择'],
  switch: ['开关'],
  tabs: ['标签页'],
  'toggle-group': ['分段', '切换组'],
  dialog: ['对话框', '模态'],
  'confirm-dialog': ['确认对话框'],
  drawer: ['抽屉'],
  menu: ['菜单', '下拉菜单'],
  popover: ['浮层', '气泡面板', '弹出层'],
  popconfirm: ['气泡确认', '确认浮层'],
  'context-menu': ['右键菜单', '上下文菜单'],
  'hover-card': ['悬停卡片', '预览卡'],
  'inline-alert': ['提示', '警告'],
  skeleton: ['骨架屏'],
  progress: ['进度条', '加载进度'],
  spin: ['加载中', '旋转加载', '遮罩加载', 'loading'],
  toast: ['通知', '提示', 'toaster', '队列'],
  tooltip: ['工具提示'],
  pagination: ['分页'],
  'table-of-contents': ['页面目录', '目录'],
  breadcrumb: ['面包屑', '路径', '层级导航'],
  command: ['快捷命令', '命令面板', 'cmd+k', 'ctrl+k'],
  steps: ['步骤条', '流程步骤'],
  'nav-menu': ['侧栏菜单', '导航菜单', '多级菜单'],
  card: ['卡片'],
  section: ['区块', '分区'],
  'description-list': ['描述列表', '属性列表'],
  table: ['表格'],
  tree: ['树形控件', '目录树', '树'],
  'data-table': ['数据表格', '高级表格', '固定列', '筛选表格'],
  timeline: ['时间轴', '动态记录'],
  statistic: ['统计数值', '指标卡', 'kpi'],
  sparkline: ['迷你图', '微型趋势图', '趋势图', '点阵图', 'sparkline', 'chart'],
  result: ['结果页', '状态页', '404', '500'],
  image: ['图片', '灯箱', '图片预览'],
  typography: ['排版', '标题', '正文', '复制文本'],
  separator: ['分隔线', '分割线', 'divider'],
  theme: ['主题', '外观', '预设', '圆角', '密度'],
  'config-provider': ['全局配置', '国际化', '语言包', 'locale'],
  'scroll-area': ['滚动区域', '滚动条'],
  'code-block': ['代码块', '代码', 'diff', '差异对比', '复制代码', 'codeblock'],
  resizable: ['可拖拽分栏', '分栏', '分割面板', '拖拽面板', 'split', 'resizable'],
  'prompt-input': ['提示词输入框', '指令输入', '对话输入', 'ai', 'agent', 'slash', 'prompt'],
  conversation: ['对话流', '聊天消息', '消息流', 'chat', 'message', 'ai', 'agent'],
  'reasoning-steps': ['思考步骤', '推理过程', '思维链', 'reasoning', 'trace', 'ai', 'agent'],
  'plan-card': ['执行计划', '审批卡片', '任务计划', 'plan', 'approve', 'ai', 'agent'],
  'tool-call': ['工具调用', '函数调用', '工具卡片', 'json', 'tool', 'toolcall', 'ai', 'agent'],
  'message-actions': ['消息操作', '复制反馈', '重新生成', '版本切换', 'actions', 'feedback', 'ai', 'agent'],
  'canvas-stage': ['画布舞台', '画布工作台', '浮动布局', '流程图容器', 'canvas', 'stage', 'workbench'],
  'floating-rail': ['浮动工具轨', '侧边图标轨', '上下文胶囊', '磨砂抽屉', 'rail', 'pod', 'dock'],
  'floating-panel': ['浮动检视面板', '磨砂面板', '凹陷井槽', '属性面板', 'inspector', 'well', 'panel'],
  avatar: ['头像', '头像组'],
  badge: ['角标', '徽章', '红点', '未读数'],
  tag: ['标签'],
  kbd: ['快捷键', '键盘', '按键', '热键', 'shortcut'],
  'status-badge': ['状态', '徽标'],
};

export function buildSearchEntries() {
  const components = componentCatalog.map(component => {
    const group = componentGroupLabels.get(component.group) ?? { zh: component.group, en: component.group };
    return {
      id: `component:${component.id}`,
      kind: 'component',
      group,
      title: { zh: component.name, en: component.name },
      description: { zh: component.summary, en: component.summaryEn },
      href: component.detail ? `#/components/${component.id}` : '#/components',
      keywords: [component.id, group.zh, group.en, '组件', 'component', ...(componentAliases[component.id] ?? [])],
    };
  });
  const patterns = patternCatalog.map(pattern => {
    const group = patternGroupLabels.get(pattern.group) ?? { zh: pattern.group, en: pattern.group };
    return {
      id: `pattern:${pattern.id}`,
      kind: 'pattern',
      group,
      title: pattern.title,
      description: pattern.summary,
      href: `#/patterns/${pattern.id}`,
      keywords: [pattern.id, group.zh, group.en, '模式', 'pattern', 'recipe', ...(patternAliases[pattern.id] ?? [])],
    };
  });
  const icons = iconReference.map(icon => {
    const group = iconReferenceGroupLabels[icon.group];
    return {
      id: `icon:${icon.name}`,
      kind: 'icon',
      group,
      title: { zh: icon.name, en: icon.name },
      description: { zh: icon.zh, en: icon.en },
      href: '#/icons',
      keywords: [icon.name, group.zh, group.en, '图标', 'icon', 'lucide'],
    };
  });
  const changelogEntries = changelog.map(entry => {
    const group = changelogKindLabels[entry.kind];
    const details = entry.items.map(item => ({ zh: item.zh, en: item.en }));
    return {
      id: `changelog:${entry.date}`,
      kind: 'changelog',
      group,
      title: entry.title,
      description: { zh: `${entry.date} · ${entry.items.length} 项变更`, en: `${entry.date} · ${entry.items.length} updates` },
      href: '#/changelog',
      keywords: [entry.date, group.zh, group.en, ...details.flatMap(detail => [detail.zh, detail.en])],
      details,
    };
  });
  return [...pageEntries, ...patterns, ...components, ...icons, ...changelogEntries];
}

export function buildGeneratedSearch() {
  const rows = buildSearchEntries().map(entry => `  ${JSON.stringify(entry)},`).join('\n');
  return `// Generated by scripts/generate-search.mjs from component-catalog, pattern-catalog, icon-reference,
// changelog, and the page list in the generator. Do not edit by hand; run npm run search:generate.
import type { SiteSearchEntry } from './site-search';

export const siteSearchEntries: readonly SiteSearchEntry[] = [
${rows}
];
`;
}

function main() {
  const generated = buildGeneratedSearch();
  if (process.argv.includes('--check')) {
    let current;
    try { current = readFileSync(output, 'utf8'); }
    catch { throw new Error('site-search.generated.ts 缺失，请执行 npm run search:generate。'); }
    if (current !== generated) throw new Error('站点搜索索引与来源不一致，请执行 npm run search:generate。');
    console.log(`Site search index matches sources (${buildSearchEntries().length} entries).`);
  } else {
    writeFileSync(output, generated);
    console.log(`Generated site search index (${buildSearchEntries().length} entries).`);
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
