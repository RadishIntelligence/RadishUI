import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { componentCatalog, componentGroups } from '../apps/docs/src/component-catalog.ts';
import { patternCatalog } from '../apps/docs/src/pattern-catalog.ts';
import { pilotDocs } from '../apps/docs/src/component-api.generated.ts';
import { behaviorSourceLabels, behaviorTopicLabels } from '../apps/docs/src/component-api-types.ts';
import { latestReleaseUrl, siteVersion } from '../apps/docs/src/site-version.ts';

const root = new URL('../', import.meta.url);
const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));

export function buildLlmsText(workspaceVersion = pkg.version) {
  return buildDocument('zh', workspaceVersion);
}

export function buildLlmsTextEn(workspaceVersion = pkg.version) {
  return buildDocument('en', workspaceVersion);
}

function header(locale, workspaceVersion) {
  const primitiveCount = componentCatalog.filter(entry => entry.group === 'primitives').length;
  const componentCount = componentCatalog.length - primitiveCount;
  if (locale === 'en') {
    return [
      '# RadishUI',
      '',
      `> RadishUI is the React design system and component documentation site from RadishIntelligence. The latest confirmed release of the React and tokens packages is ${siteVersion} on restricted GitHub Packages. Configure the @radishintelligence registry and read credentials before importing.`,
      '',
      '- Docs channel: Workspace latest / next',
      `- Workspace package version: ${workspaceVersion}`,
      `- Latest confirmed release: ${siteVersion} (${latestReleaseUrl})`,
      '- Version boundary: This workspace may include components, page primitives, or props that have yet to ship. '
        + 'Verify the installed versions of `@radishintelligence/radish-ui-react` and `@radishintelligence/radish-ui-tokens` in the target project’s lockfile before use.',
      '- Site status describes adoption on real pages of this site. “stable” means adopted internally and “preview” means examples or playgrounds only. Check product adoption and release availability separately.',
      `- Entries: ${componentCatalog.length} (${componentCount} components + ${primitiveCount} page primitives)`,
      `- Patterns: ${patternCatalog.length}`,
      '- Docs: https://ui.radishx.com',
      '- Chinese: https://ui.radishx.com/llms.txt',
      '',
      'Releases come from `site-version.ts` and the workspace version from the root `package.json`. '
        + 'Entries use `component-catalog.ts`, React props, JSDoc and defaults in `packages/react/src`, API fallbacks in `component-api.ts`, and behavior in `component-behavior.ts`. '
        + 'Run `npm run llms:generate` to update and `npm run test:catalog` to check for drift.',
      '',
    ];
  }
  return [
    '# RadishUI',
    '',
    `> RadishUI 是 RadishIntelligence 的 React 设计系统与组件文档站。React 与 tokens 包最近确认的受限 GitHub Packages 发行版本为 ${siteVersion}。导入前需配置 @radishintelligence registry 与读取凭据。`,
    '',
    '- 文档通道：工作区最新 / next',
    `- 工作区包版本：${workspaceVersion}`,
    `- 最近确认发行：${siteVersion}（${latestReleaseUrl}）`,
    '- 版本边界：工作区可能包含尚未发行的组件、页面原语或属性。使用前请核对目标项目锁文件中 `@radishintelligence/radish-ui-react` 和 `@radishintelligence/radish-ui-tokens` 的版本。',
    '- 站内状态只表示本站真实页面的采用情况。stable 表示内部稳定，preview 表示预览，只有示例或演练场。产品采用和包发行需分别核实。',
    `- 条目：${componentCatalog.length} 个（${componentCount} 个组件 + ${primitiveCount} 个页面原语）`,
    `- 模式：${patternCatalog.length}`,
    '- 文档：https://ui.radishx.com',
    '- English: https://ui.radishx.com/llms-en.txt',
    '',
    '确认发行取自 `site-version.ts`，工作区版本取自根 `package.json`。'
      + '组件条目由 `component-catalog.ts`、`packages/react/src` 的 props 类型、JSDoc、解构默认值、`component-api.ts` 的 API 回退与 `component-behavior.ts` 的行为声明生成。'
      + '运行 `npm run llms:generate` 更新，`npm run test:catalog` 检查漂移。',
    '',
  ];
}

function compositionRules(locale) {
  if (locale === 'en') {
    return [
      '## Design & Composition Rules',
      '',
      'Follow these rules when composing pages with RadishUI so generated screens stay restrained, consistent, and free of redundant chrome:',
      '',
      '- **DR-01 (No filler subtitles)**: Omit generic descriptive subtitles under page, section, and group headings. '
        + 'Keep explanatory copy only for first-time setup prerequisites, error recovery steps, or irreversible impact.',
      '- **DR-18 (Strict hint admission)**: Leave `hint` and `description` empty by default on controls, switches, and buttons. '
        + 'Write one short factual sentence only when it communicates (1) irreversible or invisible consequences, '
        + '(2) hard constraints the label/options cannot show (length, format, uniqueness, scope), or (3) how to fix an error. '
        + 'Never restate the label, default option, or disabled state.',
      '- **Single primary action per region**: Keep at most one `Button variant="primary"` '
        + '(or `danger` in destructive confirmation) per toolbar, card, or dialog footer; '
        + 'layer secondary actions with `secondary`, `soft`, or `ghost`.',
      '- **DR-02 (Flat static content, legible interactive affordance)**: Render read-only attributes and metadata flat in layout '
        + '(such as `DescriptionList` with `Separator`) rather than wrapping them as clickable cards. '
        + 'Give interactive entries and grouped navigation a clear surface, border, or shared rail so affordance never depends on hover alone.',
      '- **DR-06 & DR-08 (Purposeful containers, task-focused toolbars)**: Never nest cards inside cards, '
        + 'never wrap every list row in its own `Card`, and never add decorative KPI strips or filler blocks to pad whitespace. '
        + 'Keep search, filters, and primary actions tied to the page task.',
      '- **DR-12 (Card typography hierarchy — Large → Medium → Fine)**: Keep the primary title dominant and metadata secondary. '
        + 'For card headers, place the main title on the left and a compact `Tag` or `StatusBadge` on the right (prefer `CardHeader`); '
        + 'never stack a tiny `Tag` or eyebrow above a larger heading and medium body copy (creating a jarring small → large → medium inversion).',
      '- **DR-17 (Unified toolbar control heights)**: Controls sitting in the same horizontal toolbar or filter row must share one height scale. '
        + 'Pair `ToggleGroup` or `TabsList` at `size="md"` (34px) alongside `Input`, `Select`, or `Button` (34px); '
        + 'reserve `size="sm"` for isolated compact chrome (such as a header theme switcher) or a fully small secondary row.',
      '- **Semantic status independence**: Keep `accent` (brand/action) separate from business states '
        + '(`success`, `warning`, `danger`, `info`), and pair color with text or icons so state never relies on color alone.',
      '- **DR-15 (Fixed single-screen workbenches)**: For scanning/selection workbenches (tables, queues), '
        + 'keep the header, toolbar, and `Pagination` visible while only the main data region scrolls. '
        + 'Reading and form pages may scroll as a whole, with one primary scroll owner per page.',
      '- **DR-16 & container-aware responsiveness**: Reflow by available width rather than device labels, '
        + 'and verify both `fine` and `coarse` pointers (at least 44×44px touch targets; text inputs and selects keep visual height as hit area). '
        + '`Pagination`, `Transfer`, `Form` (`layout="horizontal"`), and `Upload` file lists use `@container` queries '
        + 'and adapt automatically inside drawers, sidebars, or split panes.',
      '- **DR-19 (Label alignment)**: Align field labels with the first line of their control—vertically centered '
        + 'for single-line inputs/selects/switches, top-aligned for multi-line or grouped controls (`Textarea`, `Upload`, card selectors).',
      '- **Tokens & boundaries**: Express theme, accent, radius, and density through `--rd-*` semantic tokens, `<Theme>`, `size`, and `variant` '
        + 'instead of overriding shared control heights/padding in page CSS or duplicating components. '
        + 'Keep HTTP, auth, routing, and domain state in the consuming app, '
        + 'and distinguish loading, empty, and error states explicitly (`Spin`, `Empty`, `Result`, `InlineAlert`).',
      '',
    ];
  }
  return [
    '## 设计与组合约束（Design & Composition Rules）',
    '',
    '使用 RadishUI 组合页面时遵循以下规范，避免冗余文案、线框堆砌与窄容器错位：',
    '',
    '- **DR-01（标题下不放泛泛副标题）**：页面、区域与分组标题下方默认不配介绍性副标题；'
      + '仅在首次向导前提、错误恢复指引或不可逆影响说明时保留。',
    '- **DR-18（控件说明准入制）**：控件、开关、按钮的 `hint` / `description` 默认留空。'
      + '仅当表达以下三类信息时写一句事实说明：（1）不可逆或不可见后果；'
      + '（2）标签和选项表达不了的硬约束（长度、格式、唯一性、生效范围）；'
      + '（3）失败后的具体改法。禁止复述标签、默认选项或禁用态。',
    '- **单区域唯一主操作**：同一工具栏、卡片或弹窗底栏至多保留 1 个 `Button variant="primary"`'
      + '（破坏性确认中使用 `danger`）；其余操作通过 `secondary`、`soft`、`ghost` 分层。',
    '- **DR-02（静态平铺、交互可辨）**：只读属性、参数和小列表直接平铺'
      + '（如 `DescriptionList` 搭配 `Separator`），不包成伪卡片；'
      + '独立入口与成组导航通过清晰底板、边界或控件样式表达可操作性，不能仅靠 hover 才可发现。',
    '- **DR-06 与 DR-08（容器有职责、工具栏收敛到任务）**：禁止卡片套卡片、'
      + '禁止为每条列表行逐条套 `Card`，不为填满空白追加装饰性 KPI 卡带；'
      + '搜索、筛选与主操作围绕当前主任务组织。',
    '- **DR-12（卡片信息层级：大 → 中 → 细）**：对象名称或主标题居主导，元信息退居辅助。'
      + '卡片头部优先使用 `CardHeader` 或「主标题居左 + 精巧 `Tag` / `StatusBadge` 居右」的同行结构，'
      + '禁止把更小的分类 `Tag` 或 eyebrow 单独压在主标题正上方，造成「小、大、中」视觉倒挂。',
    '- **DR-17（同排控件高度对齐）**：同一工具栏或筛选行内的控件必须使用同一尺度。'
      + '当 `ToggleGroup` / `TabsList` 与 `Input`、`Select` 或 `Button` 并排组合时，统一使用 `size="md"`（34px）保持齐平；'
      + '`size="sm"` 仅用于顶栏极简开关（如主题切换）或整行紧凑副操作条。',
    '- **状态语义独立**：主题主轴（`accent`）与业务状态（`success` / `warning` / `danger` / `info`）严格解耦，'
      + '所有状态表达均配文字或图标，不只靠颜色区分。',
    '- **DR-15（工作台固定单屏）**：以扫描与选择为主的工作台默认固定单屏——'
      + '标题、筛选工具栏与 `Pagination` 保持可见，仅主列表区滚动；'
      + '阅读与表单页可整页滚动，同一页面只保留一个主要滚动所有者。',
    '- **DR-16 与容器自适应**：按可用宽度重排而非按设备型号判断，同时校验 `fine` / `coarse` 指针'
      + '（触屏命中区至少 44×44px，文本输入与选择器按控件视觉高度例外）。'
      + '`Pagination`、`Transfer`、`Form`（`layout="horizontal"`）与 `Upload` 文件列表内置 `@container` 容器查询，'
      + '放入 Drawer、侧栏或分栏时自动重排。',
    '- **DR-19（标签对齐首行）**：字段标签对齐控件首行——单行控件（输入框、下拉、开关）垂直居中，'
      + '多行或成组高控件（`Textarea`、`Upload`、主题选择卡）贴顶对齐。',
    '- **Token 与职责边界**：外观、主题色、圆角与密度统一通过 `--rd-*` 语义 token、`<Theme>`、`size` 与 `variant` 表达，'
      + '禁止页面 CSS 硬写尺寸覆盖共享控件变量或复制平行组件实现。'
      + 'HTTP、鉴权、路由与业务状态留在消费方，加载、空态与错误通过 `Spin` / `Empty` / `Result` / `InlineAlert` 显式区分，'
      + '不把请求失败伪装成空列表。',
    '',
  ];
}

function buildDocument(locale, workspaceVersion) {
  const en = locale === 'en';
  const lines = [...header(locale, workspaceVersion), ...compositionRules(locale)];
  if (patternCatalog.length) {
    lines.push(en ? '## Patterns' : '## 模式（Patterns）', '');
    for (const pattern of patternCatalog) {
      lines.push(`### ${en ? pattern.title.en : pattern.title.zh}`, '');
      lines.push(en
        ? `- Page: https://ui.radishx.com/#/patterns/${pattern.id}`
        : `- 页面：https://ui.radishx.com/#/patterns/${pattern.id}`);
      lines.push(en ? `- Summary: ${pattern.summary.en}` : `- 摘要：${pattern.summary.zh}`);
      const components = pattern.components.map(id => componentCatalog.find(entry => entry.id === id)?.name).filter(Boolean);
      lines.push(en ? `- Composition: ${components.join(', ')}` : `- 组合：${components.join('、')}`);
      for (const adopted of pattern.adoptedIn) {
        lines.push(en ? `- Adopted in: ${adopted.label.en} (${adopted.href})` : `- 采用：${adopted.label.zh}（${adopted.href}）`);
      }
      const related = pattern.related.map(id => patternCatalog.find(item => item.id === id)).filter(Boolean);
      lines.push(en
        ? `- Related patterns: ${related.map(item => item.title.en).join(', ')}`
        : `- 相关模式：${related.map(item => item.title.zh).join('、')}`, '');
    }
  }
  for (const group of componentGroups) {
    const entries = componentCatalog.filter(entry => entry.group === group.id);
    if (entries.length === 0) continue;
    lines.push(en ? `## ${group.labelEn}` : `## ${group.label}（${group.labelEn}）`, '');
    for (const entry of entries) {
      const doc = pilotDocs[entry.id];
      if (!doc) throw new Error(`缺少组件契约：${entry.id}`);
      lines.push(`### ${entry.name}`, '');
      lines.push(en
        ? `- Page: https://ui.radishx.com/#/components/${entry.id}`
        : `- 页面：https://ui.radishx.com/#/components/${entry.id}`);
      lines.push(en ? `- Site status: ${entry.status}` : `- 站内状态：${entry.status}`);
      lines.push(en ? `- Summary: ${entry.summaryEn}` : `- 摘要：${entry.summary}`);
      lines.push(en ? '- Import:' : '- 导入：', '', '```ts', ...doc.importCode.split('\n'), '```', '');
      lines.push(en ? 'Props:' : '属性：', '');
      for (const row of doc.api) {
        const rawName = row.component ? `${row.component}.${row.name}` : row.name;
        // `其余属性` is the authored fallback row name; it is a label, not a code identifier.
        const name = en ? rawName.replaceAll('其余属性', 'Other props') : rawName;
        const meta = [en ? `type \`${row.type}\`` : `类型 \`${row.type}\``];
        // Default values are source literals and stay as written (some are Chinese demo defaults);
        // in English, backticks keep them out of the prose-language check below.
        if (row.defaultValue) meta.push(en ? `default \`${row.defaultValue}\`` : `默认 ${row.defaultValue}`);
        if (row.required) meta.push(en ? 'required' : '必填');
        lines.push(`- \`${name}\` — ${meta.join(en ? '; ' : '；')} — ${en ? row.descriptionEn : row.description}`);
      }
      lines.push('', en ? 'Behavior and accessibility:' : '行为与可访问性：', '');
      for (const item of doc.behavior) {
        const topic = en ? behaviorTopicLabels[item.topic].en : behaviorTopicLabels[item.topic].zh;
        const source = en ? behaviorSourceLabels[item.source].en : behaviorSourceLabels[item.source].zh;
        lines.push(`- ${topic} · ${source}${en ? ': ' : '：'}${en ? item.textEn : item.text}`);
      }
      const related = doc.related.map(id => componentCatalog.find(entry => entry.id === id)?.name).filter(Boolean);
      lines.push('', `${en ? 'Related: ' : '相关：'}${related.length ? related.join(en ? ', ' : '、') : (en ? 'None' : '无')}`, '');
    }
  }
  return `${lines.join('\n').trimEnd()}\n`;
}

const outputs = [
  { file: new URL('apps/docs/public/llms.txt', root), label: 'llms.txt', build: buildLlmsText },
  { file: new URL('apps/docs/public/llms-en.txt', root), label: 'llms-en.txt', build: buildLlmsTextEn },
];

function main() {
  if (process.argv.includes('--check')) {
    for (const output of outputs) {
      if (!existsSync(output.file)) throw new Error(`${output.label} 缺失，请执行 npm run llms:generate`);
      if (readFileSync(output.file, 'utf8') !== output.build()) throw new Error(`${output.label} 与组件契约不一致，请执行 npm run llms:generate`);
    }
    console.log('llms.txt and llms-en.txt match component contracts.');
    return;
  }
  mkdirSync(fileURLToPath(new URL('apps/docs/public/', root)), { recursive: true });
  for (const output of outputs) writeFileSync(output.file, output.build());
  console.log('Generated apps/docs/public/llms.txt and llms-en.txt.');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
