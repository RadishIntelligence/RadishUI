import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import React from 'react';
import { renderToString } from 'react-dom/server';

const root = fileURLToPath(new URL('../', import.meta.url));
const distDir = resolve(root, 'packages/react/dist');
const distEntry = resolve(distDir, 'index.js');

assert.ok(
  existsSync(distEntry),
  '缺少 packages/react/dist/index.js，请先运行 npm run build:packages。',
);

const UI = await import(pathToFileURL(distEntry).href);
const h = React.createElement;

const serverSafeModules = new Set([
  'Empty.js',
  'Icons.js',
  'Kbd.js',
  'Result.js',
  'Sparkline.js',
  'Steps.js',
  'Timeline.js',
  'agentLogic.js',
  'canvasLogic.js',
  'cascaderLogic.js',
  'codeBlockLogic.js',
  'colorLogic.js',
  'dataTableLogic.js',
  'dateUtils.js',
  'formControlLogic.js',
  'formListLogic.js',
  'index.js',
  'pagination.js',
  'resizableLogic.js',
  'slidingLogic.js',
  'sparklineLogic.js',
  'transferLogic.js',
  'treeLogic.js',
]);

function renderStrict(element, label = 'element') {
  const errors = [];
  const originalError = console.error;
  console.error = (...args) => {
    errors.push(args.map(String).join(' '));
  };
  try {
    const html = renderToString(element);
    assert.equal(errors.length, 0, `${label} SSR 输出控制台错误：${errors.join(' | ')}`);
    return html;
  } finally {
    console.error = originalError;
  }
}

test('Node SSR 环境无浏览器全局对象，且 dist 按模块精确区分 use client 边界', () => {
  assert.equal(typeof globalThis.window, 'undefined');
  assert.equal(typeof globalThis.document, 'undefined');

  const jsFiles = readdirSync(distDir).filter(name => name.endsWith('.js')).sort();
  assert.ok(jsFiles.length >= 50, `预期按模块产物 >= 50 个，实际 ${jsFiles.length}`);

  let clientCount = 0;
  let serverSafeCount = 0;
  for (const name of jsFiles) {
    const code = readFileSync(resolve(distDir, name), 'utf8');
    const hasDirective = code.startsWith("'use client';\n") || code.startsWith('"use client";\n');
    if (serverSafeModules.has(name)) {
      assert.equal(hasDirective, false, `${name} 为纯服务端安全模块或桶入口，不应标记 'use client'`);
      serverSafeCount += 1;
    } else {
      assert.equal(hasDirective, true, `${name} 使用客户端 Hook 或 Radix 原语，必须以 'use client' 开头`);
      clientCount += 1;
    }
  }
  assert.equal(serverSafeCount, serverSafeModules.size);
  assert.ok(clientCount >= 38, `客户端模块数量不足：${clientCount}`);
});

test('全部 83 项组件条目可在无 DOM 的 Node SSR 环境下零报错渲染', () => {
  const noop = () => {};
  const treeNodes = [{ key: 'root', label: 'RadishUI', children: [{ key: 'react', label: 'React' }] }];
  const tableColumns = [
    { key: 'name', title: '名称', dataIndex: 'name', sortable: true },
    { key: 'count', title: '数量', dataIndex: 'count' },
  ];
  const tableData = [{ id: 'r1', name: 'Button', count: 1 }];

  const cases = [
    ['button', h(UI.Button, null, '提交')],
    ['icon-button', h(UI.IconButton, { label: '关闭' }, '×')],
    ['form-field', h(UI.FormField, { label: '名称', name: 'title' }, h(UI.Input, { defaultValue: 'RadishUI' }))],
    ['form', h(UI.Form, { onSubmit: noop }, h(UI.FormList, { items: ['a'], onChange: noop, renderItem: item => h('span', null, item) }))],
    ['input', h(UI.Input, { placeholder: '输入名称', clearable: true, showCount: true })],
    ['password-input', h(UI.PasswordInput, { defaultValue: 'secret' })],
    ['input-number', h(UI.InputNumber, { value: 10, onValueChange: noop, min: 0, max: 100 })],
    ['textarea', h(UI.Textarea, { defaultValue: '说明文本', showCount: true, maxLength: 100 })],
    ['input-otp', h(UI.InputOTP, { length: 4, value: '12', onChange: noop })],
    ['select', h(UI.Select, { label: '类型', value: 'a', onValueChange: noop, options: [{ value: 'a', label: '方案 A' }] })],
    ['combobox', h(UI.Combobox, { value: 'a', onValueChange: noop, options: [{ value: 'a', label: '选项 A' }] })],
    ['multi-select', h(UI.MultiSelect, { value: ['a'], onChange: noop, options: [{ value: 'a', label: '选项 A' }] })],
    ['cascader', h(UI.Cascader, { value: ['east', 'sh'], onChange: noop, options: [{ value: 'east', label: '华东', children: [{ value: 'sh', label: '上海' }] }] })],
    ['slider', h(UI.Slider, { defaultValue: [40], label: '音量' })],
    ['color-picker', h(UI.ColorPicker, { value: '#157A5B', onChange: noop })],
    ['calendar', h(UI.Calendar, { value: '2026-12-30', onChange: noop })],
    ['date-picker', h(UI.DatePicker, { value: '2026-12-30', onChange: noop })],
    ['date-range-picker', h(UI.DateRangePicker, { value: ['2026-12-01', '2026-12-30'], onChange: noop })],
    ['time-picker', h(UI.TimePicker, { value: '09:30', onChange: noop })],
    ['tree-select', h(UI.TreeSelect, { nodes: treeNodes, value: 'react', onChange: noop })],
    ['tag-input', h(UI.TagInput, { value: ['tokens'], onValueChange: noop, draft: '', onDraftChange: noop, onAdd: noop, addLabel: '添加', removeLabel: tag => `删除 ${tag}` })],
    ['upload', h(UI.Upload, { files: [{ id: 'f1', name: 'spec.md', size: 128, type: 'text/markdown', progress: 100 }], onFilesSelected: noop, onRemove: noop, removeLabel: f => `移除 ${f.name}`, prompt: '拖入文件，或点击选择' })],
    ['radio-group', h(UI.RadioGroup, { label: '模式', value: 'a', onValueChange: noop, options: [{ value: 'a', label: '标准' }] })],
    ['avatar', h(UI.AvatarGroup, null, h(UI.Avatar, { name: 'Radish' }))],
    ['badge', h(UI.Badge, { count: 3 }, h('span', null, '消息'))],
    ['tag', h(UI.Tag, null, '稳定')],
    ['kbd', h(UI.Kbd, { size: 'sm' }, '⌘K')],
    ['toggle-group', h(UI.ToggleGroup, { label: '密度', value: 'md', onValueChange: noop, items: [{ value: 'md', label: '标准' }] })],
    ['checkbox', h(UI.Checkbox, { defaultChecked: true }, '同意条款')],
    ['checkbox-group', h(UI.CheckboxGroup, { label: '范围', value: ['a'], onValueChange: noop, options: [{ value: 'a', label: 'Web' }] })],
    ['rate', h(UI.Rate, { value: 4, onChange: noop })],
    ['transfer', h(UI.Transfer, { dataSource: [{ key: 'k1', label: '项 1' }], targetKeys: ['k1'], onChange: noop })],
    ['switch', h(UI.Switch, { checked: true, onCheckedChange: noop }, '启用')],
    ['tabs', h(UI.Tabs, { value: 't1', onValueChange: noop }, h(UI.TabsList, { items: [{ value: 't1', label: '概览' }] }), h(UI.TabsContent, { value: 't1' }, '正文'))],
    ['status-badge', h(UI.StatusBadge, { tone: 'success' }, '通过')],
    ['dialog', h(UI.Dialog, { open: false, onOpenChange: noop, title: '标题' }, '内容')],
    ['confirm-dialog', h(UI.ConfirmDialog, { open: false, onOpenChange: noop, title: '确认', description: '说明', confirmLabel: '确认', onConfirm: noop })],
    ['accordion', h(UI.Accordion, { type: 'single', defaultValue: 'i1', items: [{ value: 'i1', title: '问题', content: '答案' }] })],
    ['drawer', h(UI.Drawer, { open: false, onOpenChange: noop, title: '详情' }, '抽屉内容')],
    ['menu', h(UI.Menu, { trigger: h(UI.Button, null, '更多'), items: [{ id: 'edit', label: '编辑', onSelect: noop }] })],
    ['popover', h(UI.Popover, { trigger: h(UI.Button, null, '详情'), ariaLabel: '浮层' }, '浮层正文')],
    ['popconfirm', h(UI.Popconfirm, { title: '恢复默认？', onConfirm: noop, trigger: h(UI.Button, null, '重置') })],
    ['context-menu', h(UI.ContextMenu, { items: [{ id: 'copy', label: '复制', onSelect: noop }] }, h('div', null, '右键区'))],
    ['hover-card', h(UI.HoverCard, { trigger: h('span', null, '悬停') }, '卡片正文')],
    ['inline-alert', h(UI.InlineAlert, { tone: 'info', title: '提示' }, '说明内容')],
    ['empty', h(UI.Empty, { title: '暂无数据' })],
    ['result', h(UI.Result, { status: 'success', title: '操作成功' })],
    ['skeleton', h(UI.Skeleton, { width: 120, height: 16 })],
    ['progress', h(UI.Progress, { value: 64, label: '进度' })],
    ['spin', h(UI.Spin, { spinning: true, tip: '加载中', action: h(UI.Button, { size: 'sm' }, '取消') }, h('div', null, '内容'))],
    ['toast', h(UI.Toast, { open: true, onOpenChange: noop, title: '已保存' })],
    ['toaster', h(UI.Toaster, null)],
    ['tooltip', h(UI.Tooltip, { content: '提示' }, h(UI.Button, null, '悬停'))],
    ['pagination', h(UI.Pagination, { page: 1, totalPages: 5, totalItems: 50, onPageChange: noop })],
    ['table-of-contents', h(UI.TableOfContents, { items: [{ id: 'intro', label: '简介' }], activeId: 'intro' })],
    ['breadcrumb', h(UI.Breadcrumb, { items: [{ label: '首页', href: '#/' }, { label: '组件' }] })],
    ['command', h(UI.Command, { items: [{ id: 'c1', label: '搜索', onSelect: noop }] })],
    ['command-dialog', h(UI.CommandDialog, { open: false, onOpenChange: noop, items: [{ id: 'c1', label: '搜索', onSelect: noop }] })],
    ['steps', h(UI.Steps, { current: 1, items: [{ title: '第一步' }, { title: '第二步' }] })],
    ['nav-menu', h(UI.NavMenu, { selectedKey: 'home', items: [{ key: 'home', label: '首页' }] })],
    ['card', h(UI.Card, null, h(UI.CardHeader, null, '标题'), h(UI.CardBody, null, '内容'), h(UI.CardFooter, null, '操作'))],
    ['section', h(UI.Section, { title: '分节' }, '正文')],
    ['description-list', h(UI.DescriptionList, { items: [{ label: '版本', value: '26.12.2' }] })],
    ['table', h(UI.Table, { label: '基础表' }, h('thead', null, h('tr', null, h('th', null, h(UI.TableSelectCheckbox, { checked: false, label: '全选', onCheckedChange: noop })), h('th', null, h(UI.TableSortButton, { direction: 'asc', onSort: noop }, '名称')))), h('tbody', null, h('tr', null, h('td', null, '1'), h('td', null, 'A'))))],
    ['tree', h(UI.Tree, { nodes: treeNodes, defaultExpandAll: true, label: '目录树' })],
    ['data-table', h(UI.DataTable, { label: '数据表', rowKey: 'id', columns: tableColumns, data: tableData, manual: true, sort: { key: 'name', direction: 'asc' }, filters: { name: ['Button'] }, renderCard: row => h('div', null, row.name) })],
    ['timeline', h(UI.Timeline, { items: [{ time: '10:00', title: '发布' }], pending: '进行中' })],
    ['statistic', h(UI.Statistic, { title: '组件数', value: 72, size: 'lg', trend: 'up', trendValue: '+1', trendVariant: 'subtle', caption: '较昨日' })],
    ['sparkline', h(UI.Sparkline, { data: [10, 18, 14, 24], variant: 'tick', highlightRange: [2, 3], caption: '近 4 天', label: '近 4 天趋势' })],
    ['image', h(UI.Image, { src: 'data:image/svg+xml,<svg/>', alt: '示例图', width: 120, height: 80 })],
    ['typography', h('div', null, h(UI.Typography.Title, { level: 3 }, '标题'), h(UI.Typography.Text, { code: true, copyable: true }, 'npm run build'), h(UI.Typography.Paragraph, { ellipsis: 2 }, '段落正文'))],
    ['separator', h(UI.Separator, null)],
    ['theme', h(UI.Theme, { theme: 'dark', accent: 'cobalt', radius: 'lg', density: 'compact' }, '主题内容')],
    ['config-provider', h(UI.ConfigProvider, { locale: UI.enUS, size: 'sm' }, h(UI.Spin, { spinning: true }))],
    ['scroll-area', h(UI.ScrollArea, { height: 120, fade: true }, h('div', null, '滚动内容'))],
    ['code-block', h(UI.CodeBlock, { title: 'Button.tsx', language: 'diff', diff: true, showLineNumbers: true, code: '-old\n+new' })],
    ['resizable', h(UI.Resizable, { defaultSize: 45, primary: h('div', null, '左栏'), secondary: h('div', null, '右栏') })],
    ['prompt-input', h(UI.PromptInput, { defaultValue: '/find', badge: '组件助手', commands: [{ id: '/find', label: '/find' }] })],
    ['conversation', h(UI.Conversation, { label: '对话' }, h(UI.Message, { role: 'assistant', author: '助手', streaming: true }, '正在分析'))],
    ['reasoning-steps', h(UI.ReasoningSteps, { status: 'thinking', steps: [{ id: '1', title: '检索目录', status: 'running' }] })],
    ['plan-card', h(UI.PlanCard, { title: '切换主题', status: 'pending', tasks: [{ id: '1', label: '应用暗色', status: 'todo' }], onApprove: noop })],
    ['tool-call', h(UI.ToolCallGroup, { duration: '0.4s' }, h(UI.ToolCall, { name: 'catalog.search', status: 'success', args: { query: 'table' }, result: { count: 4 } }))],
    ['message-actions', h(UI.MessageActions, { copyText: '测试内容', version: 2, versionCount: 3, onVersionChange: noop, onRegenerate: noop, onFeedback: noop, feedbackReasons: ['不准确'] })],
    ['canvas-stage', h(UI.CanvasStage, { identity: h('span', null, 'RadishFlow'), inspectorSide: 'right' }, h('div', null, '画布内容'))],
    ['floating-rail', h(UI.FloatingRail, { items: [{ key: 'fit', label: '全图', icon: h('span', null, 'F') }], defaultActiveKey: 'fit', pod: { key: 'R101', eyebrow: 'EQUIP', label: 'R101', tone: 'accent' } })],
    ['floating-panel', h(UI.FloatingPanel, { eyebrow: 'EQUIP · R-101', title: '反应釜', onClose: noop }, h(UI.PanelWell, { title: '工况', meta: 'Design' }, '75.0 °C'))],
  ];

  for (const [id, element] of cases) {
    const html = renderStrict(h(UI.ConfigProvider, { locale: UI.zhCN }, element), id);
    assert.equal(typeof html, 'string', `${id} SSR 未返回字符串`);
    if (!['dialog', 'confirm-dialog', 'drawer', 'command-dialog', 'toaster'].includes(id)) {
      assert.ok(html.length > 0, `${id} SSR 返回了空 HTML`);
    }
  }

  // Verify Theme & ConfigProvider SSR HTML attributes and locale propagation
  const themeHtml = renderStrict(
    h(UI.ConfigProvider, { locale: UI.enUS },
      h(UI.Theme, { theme: 'dark', accent: 'amber', radius: 'sm', density: 'compact' },
        h(UI.Pagination, { page: 2, totalPages: 4, totalItems: 40, onPageChange: noop }),
      ),
    ),
  );
  assert.match(themeHtml, /data-rd-theme="dark"/);
  assert.match(themeHtml, /data-rd-accent="amber"/);
  assert.match(themeHtml, /data-rd-radius="sm"/);
  assert.match(themeHtml, /data-rd-density="compact"/);
  assert.match(themeHtml, /40 items/);

  // Verify DataTable renders both table, toolbar, and narrow card container cleanly in SSR
  const dtHtml = renderStrict(
    h(UI.DataTable, {
      label: 'SSR 数据表',
      rowKey: 'id',
      columns: tableColumns,
      data: tableData,
      manual: true,
      columnVisibility: true,
      sort: { key: 'name', direction: 'asc' },
      renderCard: row => h('span', null, `Card:${row.name}`),
    }),
  );
  assert.match(dtHtml, /rd-datatable--cards/);
  assert.match(dtHtml, /rd-datatable__toolbar/);
  assert.match(dtHtml, /aria-sort="ascending"/);
  assert.match(dtHtml, /Card:Button/);

  // Verify Form disabled/readOnly propagation, DatePicker allowInput, and Kbd SSR HTML
  const formHtml = renderStrict(
    h(UI.Form, { readOnly: true },
      h(UI.FormField, { label: '名称' }, h(UI.Input, { defaultValue: 'RadishUI' })),
      h(UI.FormField, { label: '日期' }, h(UI.DatePicker, { allowInput: true, defaultValue: '2026-12-31' })),
      h(UI.Kbd, { size: 'sm' }, '⌘K'),
    ),
  );
  assert.match(formHtml, /data-readonly="true"/);
  assert.match(formHtml, /readOnly=""/);
  assert.match(formHtml, /rd-picker__input/);
  assert.match(formHtml, /<kbd[^>]*class="rd-kbd rd-kbd--sm"[^>]*>⌘K<\/kbd>/);

  // Verify Statistic lg/subtle/footer + Sparkline tick/dot/empty SSR HTML
  const statHtml = renderStrict(
    h(UI.Statistic, {
      title: '活跃批次',
      value: 1284,
      size: 'lg',
      trend: 'up',
      trendValue: '+6.4%',
      trendVariant: 'subtle',
      caption: '较上月同期',
      footer: h(UI.Sparkline, { data: [4, 8, 12], variant: 'dot', highlightRange: [1, 2], label: '趋势点阵' }),
    }),
  );
  assert.match(statHtml, /rd-statistic--lg/);
  assert.match(statHtml, /rd-statistic__trend--subtle/);
  assert.match(statHtml, /rd-sparkline--dot/);
  assert.match(statHtml, /role="img" aria-label="趋势点阵"/);
  assert.equal(renderStrict(h(UI.Sparkline, { data: [], label: '空序列' })), '');

  // Verify CodeBlock & Resizable SSR HTML semantics (including enUS locale propagation)
  const codeHtml = renderStrict(
    h(UI.ConfigProvider, { locale: UI.zhCN },
      h(UI.CodeBlock, { title: 'patch.diff', language: 'diff', diff: true, showLineNumbers: true, code: '-a\n+b' }),
    ),
  );
  assert.match(codeHtml, /rd-code-block__stat--add/);
  assert.match(codeHtml, /data-diff="add"/);
  const codeEnHtml = renderStrict(
    h(UI.ConfigProvider, { locale: UI.enUS },
      h(UI.CodeBlock, { title: 'patch.diff', diff: true, maxLines: 1, code: '-a\n+b' }),
    ),
  );
  assert.match(codeEnHtml, /1 additions, 1 deletions/);
  assert.match(codeEnHtml, /Show 1 more lines/);
  const splitHtml = renderStrict(
    h(UI.Resizable, { defaultSize: 42, handleLabel: '调整比例', primary: h('div', null, '左'), secondary: h('div', null, '右') }),
  );
  assert.match(splitHtml, /role="separator"/);
  assert.match(splitHtml, /aria-valuenow="42"/);

  // Verify AI Agent primitives SSR HTML semantics
  const agentHtml = renderStrict(
    h(UI.ConfigProvider, { locale: UI.zhCN },
      h(UI.Conversation, { label: '助手对话' },
        h(UI.Message, { role: 'assistant', author: 'Radish 助手', streaming: true },
          h(UI.ReasoningSteps, { status: 'done', summary: '已思考', duration: '0.5s', steps: [{ id: '1', title: '检索' }] }),
          h(UI.PlanCard, { title: '执行计划', status: 'pending', tasks: [{ id: '1', label: '确认步骤' }], onApprove: noop }),
        ),
      ),
    ),
  );
  assert.match(agentHtml, /role="log"/);
  assert.match(agentHtml, /aria-relevant="additions"/);
  assert.match(agentHtml, /aria-busy="true"/);
  assert.match(agentHtml, /rd-reasoning__duration/);
  assert.match(agentHtml, /inert=""/);
  assert.match(agentHtml, /rd-plan-card__title/);

  // Verify AI Agent primitives propagate ConfigProvider enUS locale and Phase 2 attributes
  const agentEnHtml = renderStrict(
    h(UI.ConfigProvider, { locale: UI.enUS },
      h(UI.Conversation, null,
        h(UI.Message, { role: 'assistant', status: 'error', quietActions: true, actions: h(UI.Button, { size: 'sm' }, 'Retry') },
          h(UI.ReasoningSteps, {
            status: 'thinking',
            startedAt: 1_700_000_000_000,
            steps: [{ id: '1', title: 'Read catalog', meta: 'catalog.search', duration: '0.3s', status: 'running' }],
          }),
          h(UI.PlanCard, {
            title: 'Apply theme',
            status: 'pending',
            risk: 'high',
            tasks: [{ id: '1', label: 'Switch dark', detail: 'Token check failed', status: 'error' }],
            details: h('p', null, 'Details'),
            onApprove: noop,
            onReject: noop,
            onRetryStep: noop,
          }),
        ),
      ),
      h(UI.PromptInput, { defaultValue: '/', commands: [{ id: '/find', label: '/find' }], menuPlacement: 'bottom', attachments: h(UI.Tag, null, 'tokens.json') }),
    ),
  );
  assert.match(agentEnHtml, /aria-label="Conversation"/);
  assert.match(agentEnHtml, /data-status="error"/);
  assert.match(agentEnHtml, /rd-message__actions" data-quiet=""/);
  assert.match(agentEnHtml, /Reasoning…/);
  assert.match(agentEnHtml, /catalog\.search/);
  assert.match(agentEnHtml, /aria-current="step"/);
  assert.match(agentEnHtml, /High risk/);
  assert.match(agentEnHtml, /rd-button--danger/);
  assert.match(agentEnHtml, /Token check failed/);
  assert.match(agentEnHtml, /rd-plan-card__retry/);
  assert.match(agentEnHtml, /Awaiting approval/);
  assert.match(agentEnHtml, /Execution checklist/);
  assert.match(agentEnHtml, /aria-expanded="false"/);
  assert.match(agentEnHtml, /rd-prompt-input__attachments/);
  assert.match(agentEnHtml, /data-placement="bottom"/);
  assert.match(agentEnHtml, /aria-label="Send prompt"/);

  // Verify ToolCall / ToolCallGroup and MessageActions SSR HTML semantics in enUS
  const phase3EnHtml = renderStrict(
    h(UI.ConfigProvider, { locale: UI.enUS },
      h(UI.ToolCallGroup, { duration: '0.5s' },
        h(UI.ToolCall, {
          name: 'tokens.audit',
          status: 'error',
          args: { level: 'AA' },
          error: 'Timed out',
          onRetry: noop,
        }),
      ),
      h(UI.MessageActions, {
        copyText: 'Reply body',
        version: 2,
        versionCount: 3,
        onVersionChange: noop,
        onRegenerate: noop,
        onFeedback: noop,
        feedbackReasons: ['Inaccurate'],
        quiet: true,
      }),
    ),
  );
  assert.match(phase3EnHtml, /Used 1 tool/);
  assert.match(phase3EnHtml, /Arguments/);
  assert.match(phase3EnHtml, /Timed out/);
  assert.match(phase3EnHtml, /rd-tool-call__retry/);
  assert.match(phase3EnHtml, /role="toolbar"/);
  assert.match(phase3EnHtml, /aria-label="Message actions"/);
  assert.match(phase3EnHtml, /2 \/ 3/);
  assert.match(phase3EnHtml, /rd-message-actions" data-quiet=""/);

  // Verify CanvasStage, FloatingRail, and FloatingPanel SSR HTML semantics in enUS
  const canvasEnHtml = renderStrict(
    h(UI.ConfigProvider, { locale: UI.enUS },
      h(UI.CanvasStage, {
        inspectorSide: 'left',
        identity: h('span', null, 'Plant A'),
        rail: h(UI.FloatingRail, {
          items: [{ key: 'fit', label: 'Whole plant', icon: h('span', null, 'F') }],
          defaultActiveKey: 'fit',
          pod: { key: 'FAIL16', eyebrow: 'FAIL', label: '16', tone: 'danger' },
        }),
        inspector: h(UI.FloatingPanel, {
          eyebrow: 'EQUIP · R-101',
          title: 'Reactor',
          onClose: noop,
        }, h(UI.PanelWell, { title: 'Telemetry', meta: '2' }, '75.0 °C')),
      }, h('div', null, 'Canvas')),
    ),
  );
  assert.match(canvasEnHtml, /aria-label="Canvas workbench"/);
  assert.match(canvasEnHtml, /data-identity-hidden=""/);
  assert.match(canvasEnHtml, /aria-label="Floating rail"/);
  assert.match(canvasEnHtml, /aria-label="FAIL 16"/);
  assert.match(canvasEnHtml, /aria-label="Close panel"/);
  assert.match(canvasEnHtml, /rd-panel-well/);
});
