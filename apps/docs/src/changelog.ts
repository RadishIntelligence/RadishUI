export type ChangelogKind = 'components' | 'site' | 'engineering' | 'verification';

/** 变更类型的显示文案；变更记录页与站点搜索共用同一来源。 */
export const changelogKindLabels: Record<ChangelogKind, { zh: string; en: string }> = {
  components: { zh: '共享组件', en: 'Shared components' },
  site: { zh: '展示站', en: 'Showcase' },
  engineering: { zh: '工程与发布', en: 'Engineering' },
  verification: { zh: '验证', en: 'Verification' },
};

export interface ChangelogItem {
  zh: string;
  en: string;
  /** 站内深链；由 `test:workbench` 校验目标存在。 */
  href?: string;
}

export interface ChangelogEntry {
  /** ISO 日期；条目按日期倒序。 */
  date: string;
  kind: ChangelogKind;
  title: { zh: string; en: string };
  items: readonly ChangelogItem[];
}

/**
 * 组件站与共享组件的内部变更记录。正式版本、Git tag 与 Release 在发行任务中另行创建；
 * 本文件只记录已进入展示站或共享包的变更，条目来源是 docs/devlogs/，不代替版本策略。
 */
export const changelog: readonly ChangelogEntry[] = [
  {
    date: '2027-01-02',
    kind: 'components',
    title: {
      zh: 'AI Agent 纯 UI 原语、微交互精修、随包 Skill / 体检 CLI 与级联层加固',
      en: 'AI Agent UI primitives, micro-interaction polish, bundled Skill / audit CLI & cascade-layer hardening',
    },
    items: [
      {
        zh: '新增 CodeBlock（零高亮器 Diff / 行号 / 折叠 / 复制）、Resizable（可拖拽分栏与键盘步进）'
          + '及 4 项纯 UI AI Agent 原语（PromptInput、Conversation / Message、ReasoningSteps、PlanCard），'
          + '均接入展示站 #/assistant 组件助手工作台与首页快捷入口并晋级 stable（目录增至 78 项：63 内部稳定 / 15 预览）。',
        en: 'Added CodeBlock (zero-highlighter diff, line numbers, collapse, copy), Resizable (pointer and keyboard split panes), '
          + 'and 4 pure-UI AI Agent primitives (PromptInput, Conversation/Message, ReasoningSteps, PlanCard), '
          + 'adopted in the #/assistant workbench and overview quick dock and promoted to stable (78 entries: 63 stable / 15 preview).',
        href: '#/assistant',
      },
      {
        zh: '精修全站同心圆角、微压阻尼、双层图标叠化（.rd-icon-swap）、Toast 纵深堆叠与 toast.promise() 异步流转、'
          + 'ScrollArea 边缘渐隐遮罩（fade）与 Upload 拖入纹理反馈；修复 6 处未定义样式 token，'
          + '并在组件包样式入口前置声明 @layer reset, base, radish;，根治未分层全局复位覆盖按钮链接颜色与字重问题。',
        en: 'Polished concentric radii, damped press feedback, dual-layer icon swaps (.rd-icon-swap), stacked Toast depth '
          + 'with toast.promise(), ScrollArea edge fade masks, and Upload drag feedback; fixed 6 undefined CSS tokens '
          + 'and prepended @layer reset, base, radish; so element resets never clobber component styles.',
        href: '#/components/toast',
      },
      {
        zh: '模式目录扩充至 9 项（新增 ai-agent-workspace 协同与审批工作台），交互式 Props Playground 扩充至 58 项'
          + '（覆盖全部 15 项预览组件、4 项 AI 原语与 12 项高频核心组件）；'
          + '随包提供离线 llms.txt、skills/radish-ui/SKILL.md 与内置 9 项规则（含实测 WCAG 对比度检查）的 radish-ui-audit CLI。',
        en: 'Expanded patterns to 9 scenarios (adding ai-agent-workspace) and interactive Props Playgrounds to 58 entries '
          + '(covering all 15 preview components, 4 AI primitives, and 12 core components); '
          + 'bundled offline llms.txt, skills/radish-ui/SKILL.md, and the 9-rule radish-ui-audit CLI with rendered WCAG contrast auditing.',
        href: '#/patterns/ai-agent-workspace',
      },
      {
        zh: '展示站接入 Phase 2 精选品牌素材（英文 OG 同步、10B 动效标本、10C/10C-states 独立状态插画与 06CD 错误分流），'
          + '补齐 Chrome 159 原生 200% 整页缩放实测（81/81）并加固浮层可用高度滚动约束，视觉回归基线扩展至 8 代表页 / 32 份标本。',
        en: 'Integrated Phase 2 showcase brand assets (English OG sync, 10B motion specimens, 10C state illustrations, and 06CD error splitting), '
          + 'passed native Chrome 159 200% zoom testing (81/81) with viewport-clamped popovers, '
          + 'and expanded visual baselines to 8 pages / 32 specimens.',
        href: '#/foundations',
      },
    ],
  },
  {
    date: '2026-12-31',
    kind: 'components',
    title: {
      zh: '26.12.3 发行批次：高频组件深化、Kbd 原语、7 项实战晋级与三端视觉闭环',
      en: '26.12.3 release batch: component deepening, Kbd primitive, 7 real-page promotions & cross-browser visual loop',
    },
    items: [
      {
        zh: '深化 Form 表单级 disabled / readOnly 上下文透传（子控件显式属性优先）、DataTable 列显隐工具栏与窄容器卡片态精简、DatePicker 手输解析与只读模式，并新增纯服务端安全原语 Kbd（接入侧栏与 Command 快捷提示）。',
        en: 'Added Form-level disabled/readOnly propagation (with child prop precedence), DataTable column-visibility toolbar and compact card mode, DatePicker manual text parsing and read-only mode, plus the server-safe Kbd primitive adopted in the shell and Command.',
        href: '#/components/kbd',
      },
      {
        zh: 'DataTable、DateRangePicker、Skeleton、Steps、MultiSelect、ContextMenu 与 Accordion 接入资源库、文档与平台接入页真实任务并晋级 stable（目录更新为 71 项：57 内部稳定 / 14 预览）；模式库由 6 项扩充至 8 项（新增批量勾选操作栏与多步表单向导）。',
        en: 'Adopted DataTable, DateRangePicker, Skeleton, Steps, MultiSelect, ContextMenu, and Accordion across Resources, Document, and Platforms pages and promoted them to stable (71 entries: 57 stable / 14 preview); expanded patterns from 6 to 8 scenarios.',
        href: '#/resources',
      },
      {
        zh: '新增零外部依赖的代表页可控视觉基线与 PNG 像素比对脚本（24 份标本），并完成 Firefox 159.0.1 与 Safari 27.3 定向跨端复验，同步修复 Spin 遮罩操作区短容器溢出与 Safari API 表格默认值列断字。',
        en: 'Added a zero-dependency 24-specimen visual baseline & PNG pixel-diff CLI, completed targeted Firefox 159.0.1 and Safari 27.3 verification, and fixed Spin overlay action overflow and Safari API table default-value wrapping.',
        href: '#/platforms',
      },
    ],
  },
  {
    date: '2026-12-30',
    kind: 'engineering',
    title: {
      zh: '样式级联层隔离、SSR / WCAG 自动门禁、多格式 Token 与 AI 上下文复制',
      en: '@layer radish isolation, SSR / WCAG gates, multi-format tokens & AI context copy',
    },
    items: [
      {
        zh: '组件包接入 @layer radish 级联层隔离、preserveModules 按模块 ESM 与自动 \'use client\' 指令边界，并接入无 DOM Node renderToString SSR 烟雾门禁与 Token 224 组 WCAG 2.1 对比度硬门禁。',
        en: 'Wrapped component styles in @layer radish, enabled preserveModules ESM with automatic per-module \'use client\' directives, and added Node renderToString SSR smoke and 224-pair Token WCAG 2.1 contrast gates.',
        href: '#/platforms',
      },
      {
        zh: 'DataTable 新增服务端受控排序/筛选协议（sort / filters / manual）与 @container 窄容器卡片降级；Pagination、Transfer、Form 与 Upload 同步升级为容器查询，Spin 补齐等待取消插槽与底层 inert 阻断。',
        en: 'Enhanced DataTable with controlled manual server sorting/filtering and @container card fallback, upgraded Pagination/Transfer/Form/Upload to container queries, and added Spin cancel actions with inert masking.',
        href: '#/components/data-table',
      },
      {
        zh: '@radishintelligence/radish-ui-tokens 扩展单源多格式导出（CSS 变量、Tailwind CSS v4 @theme、W3C DTCG JSON 与 TS 常量）；预览组件 Props Playground 全覆盖（39 项），全部组件页新增一键复制双语 AI 上下文 Markdown。',
        en: 'Expanded @radishintelligence/radish-ui-tokens to output CSS variables, Tailwind v4 @theme, W3C DTCG JSON, and TS constants; achieved full preview Playground coverage (39 total) and added one-click bilingual AI context Markdown copy on every component page.',
        href: '#/catalog',
      },
    ],
  },
  {
    date: '2026-12-26',
    kind: 'engineering',
    title: {
      zh: '26.12.2 发行批次：纯逻辑单测门禁、预览组件打磨与 32 项演练场',
      en: '26.12.2 release batch: pure-logic tests, preview polish & 32 playgrounds',
    },
    items: [
      {
        zh: '抽离日期/时间、树形、取色器、数据表、级联、动态列表与穿梭框 7 个无 React 依赖纯逻辑模块，接入 Node 24 原生 test:react 单测门禁（15/15）并修复 7 处边界缺陷。',
        en: 'Extracted 7 framework-free logic engines (date/time, tree, color, DataTable, cascader, FormList, Transfer), wired Node 24 native test:react (15/15), and fixed 7 edge-case bugs.',
        href: '#/components/data-table',
      },
      {
        zh: '完成全部 21 项预览组件交互与无障碍审计打磨：补齐 DateRangePicker 双月键盘导航、Image 灯箱重置视图/快捷键与矮视口底栏加固及失效地址恢复、NavMenu 收起浮层自动关闭、Steps 禁用态及粗指针/高对比适配。',
        en: 'Polished all 21 preview components with dual-month DateRangePicker keyboard navigation, Image lightbox reset/shortcuts, short-viewport toolbar clamping and src recovery, NavMenu collapsed popover auto-close, Steps disabled cues, and coarse-pointer/forced-colors parity.',
        href: '#/components/date-range-picker',
      },
      {
        zh: '交互式 Props Playground 扩展至 32 个组件（新增 MultiSelect、Cascader、ColorPicker、DateRangePicker、TimePicker、TreeSelect、Transfer、NavMenu、Image 与 CheckboxGroup），严格维持 49 内部稳定 / 21 预览诚实双轨。',
        en: 'Expanded interactive Props Playgrounds to 32 components (adding MultiSelect, Cascader, ColorPicker, DateRangePicker, TimePicker, TreeSelect, Transfer, NavMenu, Image, and CheckboxGroup) while keeping the honest 49 stable / 21 preview split.',
        href: '#/components/image',
      },
      {
        zh: '根、React、tokens 与展示站四个 workspace 及 package-lock.json 统一提升至 26.12.2，并通过 Chrome（59/59）、Firefox 159.0.1（17/17）与 Safari 27.3（17/17）定向增量复验及 release:check 发布门禁。',
        en: 'Bumped root, React, tokens, docs workspaces and package-lock.json to 26.12.2, verified incrementally across Chrome (59/59), Firefox 159.0.1 (17/17), and Safari 27.3 (17/17), and passed release:check.',
        href: '#/platforms',
      },
    ],
  },
  {
    date: '2026-12-25',
    kind: 'components',
    title: {
      zh: '高频组件真实采用、模式层扩充与属性演练场深化',
      en: 'Real-page adoption, pattern expansion & playground deepening',
    },
    items: [
      {
        zh: 'Badge、Popconfirm、Spin、Result、Timeline、Statistic、Typography 与 ScrollArea 八项高频组件自然接入展示站与演示工作台，目录状态更新为 49 个内部稳定与 21 个预览。',
        en: 'Adopted Badge, Popconfirm, Spin, Result, Timeline, Statistic, Typography, and ScrollArea across showcase and workbench pages, updating the catalog to 49 stable and 21 preview entries.',
        href: '#/catalog',
      },
      {
        zh: '变更记录页改用共享 Timeline 与 Typography 呈现，补齐 12 月完整演进里程碑并同步站点搜索索引。',
        en: 'Upgraded the changelog page with shared Timeline and Typography primitives, adding December milestones and refreshing the site search index.',
        href: '#/changelog',
      },
      {
        zh: '偏好设置页「恢复默认」接入 Popconfirm 原地确认，文档与资源库加载及异常态切换为共享 Spin 与 Result，平台页包坐标支持 Typography 一键复制。',
        en: 'Preferences restore-defaults now uses inline Popconfirm, document and resource loading/error views use Spin and Result, and platform package coordinates support Typography one-click copy.',
        href: '#/settings',
      },
      {
        zh: '模式库扩充至 6 项真实场景（新增「异步加载与异常恢复」与「轻量确认与草稿保护」），交互式属性演练场扩展至 22 个高频组件（新增 Popconfirm、Spin、Timeline、DataTable、DatePicker、Tree、Tabs 与 Drawer）。',
        en: 'Expanded the pattern library to 6 real scenarios (adding Async loading & recovery and Inline safeguard & draft reset) and extended the interactive Props Playground to 22 components (adding Popconfirm, Spin, Timeline, DataTable, DatePicker, Tree, Tabs, and Drawer).',
        href: '#/patterns',
      },
    ],
  },
  {
    date: '2026-12-23',
    kind: 'components',
    title: { zh: '企业级组件矩阵完备、旗舰展示站与三端全量复验', en: 'Enterprise component suite, flagship showcase & cross-browser pass' },
    items: [
      {
        zh: '零新增运行依赖补齐表单增强（PasswordInput / showCount / CheckboxGroup / FormList）、复合选择器（MultiSelect / Cascader / Rate / ColorPicker）与纯原生 Intl 日期时间体系（Calendar / DatePicker / DateRangePicker / TimePicker）。',
        en: 'Shipped zero-extra-dependency form upgrades (PasswordInput, showCount, CheckboxGroup, FormList), compound inputs (MultiSelect, Cascader, Rate, ColorPicker), and native Intl date/time pickers.',
        href: '#/components/date-range-picker',
      },
      {
        zh: '新增企业级数据与展示组件：Tree、TreeSelect、声明式 DataTable、Transfer、Steps、NavMenu、Timeline、Statistic、Result、Image 预览灯箱与 Typography，并深化 Progress 环形/仪表盘、Tabs 垂直/可编辑与 Drawer 四方位。',
        en: 'Added Tree, TreeSelect, declarative DataTable, Transfer, Steps, NavMenu, Timeline, Statistic, Result, Image lightbox, and Typography, plus circular Progress, vertical/editable Tabs, and four-sided Drawer.',
        href: '#/components/data-table',
      },
      {
        zh: '展示站升级为 Bento 实景交互首页、全站浮动 Theme Studio、70 条目可视缩略图目录、交互式 Props Playground 与企业级综合演练场，目录扩展至 70 个条目。',
        en: 'Upgraded the showcase with an interactive Bento overview, floating Theme Studio, 70 visual catalog thumbnails, interactive Props Playground, and an enterprise playground across 70 catalog entries.',
        href: '#/playground',
      },
      {
        zh: '完成 Chrome（51/51）、Firefox 159.0.1（165/165）与 Safari 27.3（165/165）全量跨端复验，并修复 Toaster 未聚焦 Escape 争抢与 ThemeStudio 重置焦点留存问题。',
        en: 'Passed full cross-browser verification across Chrome (51/51), Firefox 159.0.1 (165/165), and Safari 27.3 (165/165), fixing Toaster unfocused Escape interception and ThemeStudio reset focus retention.',
      },
    ],
  },
  {
    date: '2026-12-22',
    kind: 'components',
    title: { zh: '运行时主题壳、高阶交互与全局配置底座', en: 'Runtime Theme shell, high-level controls & ConfigProvider' },
    items: [
      {
        zh: '新增声明式 Theme、堆叠队列 Toaster 与命令式 toast()、Popover、Separator、Breadcrumb、CommandDialog（⌘K）、Combobox、Slider 与 Progress，并增强 Input 前后缀清除、Select 分组图标、Table 排序/半选与 Card 复合插槽。',
        en: 'Added declarative Theme, stacked Toaster with imperative toast(), Popover, Separator, Breadcrumb, CommandDialog (⌘K), Combobox, Slider, and Progress, plus Input affixes/clear, Select groups/icons, Table sort/selection, and Card slots.',
        href: '#/components/theme',
      },
      {
        zh: '新增 ConfigProvider（内置 zhCN / enUS 国际化字典与默认尺寸）及 Badge、AvatarGroup、Spin、Popconfirm、ContextMenu、HoverCard 与 ScrollArea。',
        en: 'Added ConfigProvider with built-in zhCN / enUS dictionaries alongside Badge, AvatarGroup, Spin, Popconfirm, ContextMenu, HoverCard, and ScrollArea.',
        href: '#/components/config-provider',
      },
    ],
  },
  {
    date: '2026-12-19',
    kind: 'components',
    title: { zh: '新一代视觉材质底座与物理动效引擎', en: 'Refined surface system & tactile motion engine' },
    items: [
      {
        zh: '解除 React 组件包对 lucide-react 的运行时强依赖并内置基础 UI 图标；Button 新增 asChild 与七档层级变体。',
        en: 'Removed the hard lucide-react runtime dependency by bundling core UI icons, and expanded Button with asChild and seven hierarchy variants.',
        href: '#/components/button',
      },
      {
        zh: '重塑微冷陶瓷浅色与三层炭黑暗色表面阶梯，引入 4 套主题色预设（jade / slate / cobalt / amber）、5 档全局圆角预设与 3px 焦点光环，全部通过 WCAG 2.1 对比度校验。',
        en: 'Refined ceramic light and charcoal dark surface ladders with 4 accent presets (jade, slate, cobalt, amber), 5 radius scales, and 3px focus halos passing WCAG 2.1 contrast checks.',
        href: '#/foundations',
      },
      {
        zh: '补齐全部浮层对称进退场动效与无滚动回焦、Tabs / ToggleGroup 物理滑动指示器、Checkbox 路径勾绘与 Switch 按压微拉伸，全链路响应 prefers-reduced-motion 与 forced-colors。',
        en: 'Shipped symmetric overlay motion with scroll-safe focus return, sliding Tabs / ToggleGroup indicators, Checkbox stroke drawing, and Switch press physics with reduced-motion and forced-colors fallbacks.',
      },
    ],
  },
  {
    date: '2026-12-17',
    kind: 'site',
    title: { zh: '界面质感精修与平台接入页重构', en: 'Visual polish pass & platforms page redesign' },
    items: [
      {
        zh: '精修浅色基底质感、暗色卡片层次、目录筛选交互与示例舞台框架，清理目录与模式卡片内重复标签。',
        en: 'Polished light surface depth, dark card contrast, catalog filters, and example frames while removing duplicate category labels.',
        href: '#/catalog',
      },
      {
        zh: '重构平台与接入页下半部分为双卡「包坐标与支持范围」及「职责分工与升级」，并附 FOUC-free 主题初始化高亮代码块。',
        en: 'Redesigned the Platforms page with dual cards for package coordinates and adoption boundaries plus a highlighted FOUC-free theme init snippet.',
        href: '#/platforms',
      },
      {
        zh: '完成 Firefox 与 Safari 212/212 跨端复验（含 320px 极窄屏与明暗实图核对）。',
        en: 'Completed 212/212 cross-browser verification in Firefox and Safari across desktop, 390px, and 320px light/dark views.',
      },
    ],
  },
  {
    date: '2026-12-14',
    kind: 'site',
    title: { zh: '工作区通道语义校准与文案精简', en: 'Workspace channel calibration & copy cleanup' },
    items: [
      {
        zh: '展示站版本卡、概览、平台页与双语 llms.txt 校准为「工作区最新 / next」，并显式链接最近稳定发行说明 v26.12.1-release。',
        en: 'Calibrated showcase cards and bilingual llms.txt to Workspace latest / next with explicit links to the v26.12.1-release notes.',
        href: '#/changelog',
      },
      {
        zh: '清理页面与示例中的冗余辅助小字，优化偏好设置页对齐、图标参考页高亮复制与收起侧栏 56px 比例，完成模式层三端复验签收。',
        en: 'Trimmed redundant helper copy, refined preferences alignment, icon code copy, and collapsed 56px rail geometry, and closed cross-browser pattern verification.',
      },
    ],
  },
  {
    date: '2026-12-03',
    kind: 'site',
    title: { zh: '模式层与组合示例上线', en: 'Patterns layer & composed recipes' },
    items: [
      {
        zh: '新增模式页与 4 个由稳定共享组件组成的真实场景（资源浏览、偏好设置表单、新建资源对话框、破坏性操作确认），同步接入站点搜索与双语 llms.txt。',
        en: 'Added the Patterns section and 4 real scenarios composed from stable shared components (resource browser, settings form, create-resource dialog, destructive confirmation), indexed in site search and llms.txt.',
        href: '#/patterns',
      },
      {
        zh: '完成版本化文档评估：确立第二次正式发行后启用 next + latest stable 双通道与发布时只读快照的演进契约。',
        en: 'Completed versioned-docs evaluation, establishing a dual-channel next + latest stable snapshot contract for future formal releases.',
      },
    ],
  },
  {
    date: '2026-12-02',
    kind: 'engineering',
    title: { zh: '26.12.1 正式发行', en: '26.12.1 release' },
    items: [
      {
        zh: '根、React、tokens 与展示站四个 workspace 版本提升到 26.12.1，package-lock.json 同步；React 与 tokens 两个包的 private 移除，展示站包保持 private。',
        en: 'Raised the root, React, tokens, and docs workspaces to version 26.12.1 and synced package-lock.json; removed private from React and tokens while docs stays private.',
      },
      {
        zh: '发行门禁 npm run release:check -- --publish --expect-version 26.12.1 在干净工作区通过，校验 tarball、类型声明、tokens CSS 与包元数据。',
        en: 'The release check gate passed on a clean tree, verifying tarballs, type declarations, tokens CSS, and package metadata.',
      },
      {
        zh: 'PR #9 合并到 master 后，Dry run 与 next 发布通过；认证消费者安装 react@next 与 tokens@26.12.1，类型、CSS、生产构建与回滚验证通过。',
        en: 'After PR #9 merged to master, dry-run and next publish passed; an authenticated consumer verified types, CSS, production build, and rollback.',
        href: '#/platforms',
      },
      {
        zh: 'latest 提升后两个包在受限 GitHub Packages 的 next / latest 均指向 26.12.1；v26.12.1-release tag 与 GitHub Release 已发布，Vercel 生产自动部署成功。',
        en: 'After promotion, both packages point next and latest to 26.12.1 on restricted GitHub Packages; v26.12.1-release tag, GitHub Release, and Vercel deployment succeeded.',
      },
    ],
  },
  {
    date: '2026-11-25',
    kind: 'site',
    title: { zh: '组件文档双语文案首批', en: 'Bilingual component docs, first batch' },
    items: [
      {
        zh: '组件目录摘要与 119 个示例的标题 / 说明新增英文文案，英文切换下目录与组件页同步显示；组件页与图标页的复制按钮文案同时跟随语言，中文源仍为唯一来源。',
        en: 'Added English copy for catalog summaries and 119 examples; catalog, component pages, and copy buttons follow the language switch while Chinese stays single-sourced.',
        href: '#/catalog',
      },
      {
        zh: '站点搜索索引的组件说明改用英文摘要，英文查询结果与目录一致。',
        en: 'Site search now uses the English catalog summaries for component entries, matching the catalog in English.',
      },
      {
        zh: 'API 说明（282 行）与行为声明（158 条）补齐英文，组件页 API 表与键盘 / 可访问性表按语言切换；行为主题与来源标签同步双语。',
        en: 'API descriptions (282 rows) and behavior declarations (158 entries) gained English copy; API and keyboard/a11y tables follow the language switch.',
        href: '#/components/button',
      },
      {
        zh: '旧 #/components 单页参考退役：访问时重定向到 #/catalog，“全部示例”重复入口移除，站点搜索页面索引由 10 个减为 9 个。',
        en: 'Retired the legacy single-page #/components reference, redirecting to #/catalog and removing duplicate entries.',
      },
      {
        zh: '示例代码、工作台合成数据与 llms.txt 不在本批范围。',
        en: 'Example code, workbench synthetic data, and llms.txt stayed out of this batch.',
      },
      {
        zh: '交互断言增至 30 项，新增英文语言下的目录、组件页、搜索与复制按钮检查。',
        en: 'Interaction assertions grew to 30 with English-language checks for catalog, component pages, search, and copy buttons.',
      },
      {
        zh: '新增 Upload 文件附件字段（选择 / 拖拽 / 移除 / 调用方校验 / 进度插槽）进入组件目录，资源新建与详情接入附件元数据；当时共 35 个条目 / 31 个组件、122 个示例。',
        en: 'Added the Upload file attachment field to the catalog with attachment metadata in resource creation and details (35 entries / 31 components, 122 examples at that milestone).',
        href: '#/components/upload',
      },
      {
        zh: '补跨端与辅助技术证据：Safari 加载期日志（26 次加载 0 错误）、Firefox 9 页完整键盘遍历、Safari 8 页焦点环遍历与英文模式 Safari / Firefox 92 项复验。',
        en: 'Added cross-environment evidence: Safari load-time logs (26 loads, 0 errors), Firefox 9-page keyboard traversal, Safari 8-page focus traversal, and 92 English checks.',
      },
    ],
  },
  {
    date: '2026-11-24',
    kind: 'site',
    title: { zh: '站点搜索、InputNumber、Empty 与验收收口', en: 'Site search, InputNumber, Empty, and acceptance audit' },
    items: [
      {
        zh: '新增 #/search 站点搜索：索引页面、组件、图标与变更记录，侧栏与窄屏页头提供入口。',
        en: 'Added #/search site search indexing pages, components, icons, and changelog entries from the sidebar and mobile header.',
        href: '#/search',
      },
      {
        zh: '组件站 1.0 验收收口审计通过：32 个组件页 × 1440 / 390 × 明暗共 128 次加载，未发现产品级差距。',
        en: 'Completed the component site 1.0 acceptance audit across 32 pages at 1440 / 390 in light and dark (128 loads) with no product-level gaps.',
      },
      {
        zh: '新增共享 InputNumber：受控数值、min / max / step、方向键与失焦钳制；设置页每页条数成为首个真实承载。',
        en: 'Added shared InputNumber with controlled values, min / max / step, arrow keys, and blur clamping; resource page size is its first real use.',
        href: '#/components/input-number',
      },
      {
        zh: '设置页新增资源库每页条数（5–50），偏好存储升级到 v3 并迁移旧数据；资源库分页消费该值。',
        en: 'Settings gained resource page size (5–50); preference storage moved to v3 with migration, and resource pagination consumes the value.',
        href: '#/settings',
      },
      {
        zh: '新增共享 Empty：图标 / 标题 / 说明 / 操作与 start / center、fill 两种空态编排；目录与资源空态已采用。',
        en: 'Added shared Empty with icon, title, description, action, alignment, and fill; catalog and resource empty states now use it.',
        href: '#/components/empty',
      },
      {
        zh: '交互断言扩至 29 项，固化全量组件页结构、390 溢出、暗色代表页、站点搜索、数字输入与空态采用检查。',
        en: 'Interaction assertions grew to 29, covering component structure, 390 overflow, dark pages, site search, numeric input, and empty states.',
      },
    ],
  },
  {
    date: '2026-11-23',
    kind: 'components',
    title: { zh: '描述列表与组件页目录', en: 'Description list and component page outline' },
    items: [
      {
        zh: '新增页面原语 DescriptionList（原生 dl 语义、行式窄栏排版），资源详情、文档属性与版本弹窗已采用。',
        en: 'Added DescriptionList (native dl semantics, single-column metadata rows); adopted in resource details, document properties, and version dialogs.',
        href: '#/components/description-list',
      },
      {
        zh: '组件页统一 1184 内容宽；≥1100px 右侧目录、窄屏抽屉与章节深链（本条目即指向 API 深链）。',
        en: 'Component pages share an 1184px content width with a right outline at ≥1100px, mobile drawer, and section deep links.',
        href: '#/components/description-list/doc-api',
      },
      {
        zh: 'Safari 27 与 Firefox 159 定向复验通过：1440 明暗 / 1024 / 390 明暗，布局、目录、深链与表单校验正常。',
        en: 'Safari 27 and Firefox 159 directed verification passed across 1440, 1024, and 390 light/dark views for layout, outline, deep links, and validation.',
      },
      {
        zh: '完成家族真实用量审计（只读），按证据确认目录扩展下一项。',
        en: 'Completed a read-only family usage audit and confirmed the next catalog extension by evidence.',
      },
    ],
  },
  {
    date: '2026-11-22',
    kind: 'components',
    title: { zh: '表单编排、抽屉底部方位与交互断言', en: 'Form orchestration, bottom drawer, and interaction assertions' },
    items: [
      {
        zh: '新增共享 Form：noValidate 提交、调用方校验、首个错误字段聚焦；资源新建与文档编辑已采用。',
        en: 'Added shared Form with noValidate submission, caller-owned validation, and first-error focus; used in resource creation and document editing.',
        href: '#/components/form',
      },
      {
        zh: 'Drawer 增加 side="bottom" 方位，工作台窄屏资源详情改用底部编排，不新增第二套浮层。',
        en: 'Drawer gained side="bottom"; narrow resource details use the bottom sheet instead of a page-level overlay.',
        href: '#/components/drawer',
      },
      {
        zh: '代码高亮改为构建期生成（Shiki），不进入浏览器包。',
        en: 'Code highlighting is generated at build time with Shiki and stays out of the browser bundle.',
      },
      {
        zh: 'Playwright 交互断言入仓并进入 CI，覆盖键盘、焦点、ARIA、强制颜色与页面冒烟。',
        en: 'Playwright interaction assertions entered the repository and CI, covering keyboard, focus, ARIA, forced colors, and page smoke.',
      },
    ],
  },
  {
    date: '2026-11-21',
    kind: 'site',
    title: { zh: 'API 契约与用法深度', en: 'API contract and usage depth' },
    items: [
      {
        zh: 'API 表与 llms.txt 改由源码 props 类型、JSDoc 与解构默认值生成，漂移由 check 拦截。',
        en: 'API tables and llms.txt are generated from source prop types, JSDoc, and destructured defaults, with drift blocked by check.',
      },
      {
        zh: '逐组件行为归属与可访问性声明（键盘 / 焦点 / ARIA / 已知限制）进入组件页与 llms.txt。',
        en: 'Per-component behavior attribution and accessibility declarations feed component pages and llms.txt.',
        href: '#/components/button',
      },
      {
        zh: '示例深度覆盖六组，共 106 个示例；每个示例支持主题与密度预览。',
        en: 'Example depth covers six groups with 106 examples; each example previews theme and density.',
      },
    ],
  },
  {
    date: '2026-11-19',
    kind: 'site',
    title: { zh: '组件目录与独立文档页', en: 'Component catalog and dedicated pages' },
    items: [
      {
        zh: '目录页提供搜索、分组、状态与深链。',
        en: 'The catalog provides search, grouping, status, and deep links.',
        href: '#/catalog',
      },
      {
        zh: '30 个条目（27 个组件与 Card / Section / Table 页面原语）全部迁入独立页。',
        en: 'All 30 entries (27 components plus Card / Section / Table primitives) moved to dedicated pages.',
        href: '#/components/card',
      },
      {
        zh: '完成首轮用法复审，修正 Select 与 Tabs 示例代码和预览不一致。',
        en: 'Completed initial usage review and fixed Select / Tabs snippets that disagreed with their previews.',
      },
    ],
  },
  {
    date: '2026-11-17',
    kind: 'site',
    title: { zh: '组件站 1.0 启动', en: 'Component site 1.0 started' },
    items: [
      {
        zh: '所有者确认下一阶段为组件站 1.0：先做文档 / API / 用法深度，再扩目录。',
        en: 'Confirmed component site 1.0: deepen documentation, API, and usage before expanding the catalog.',
      },
      {
        zh: '首批独立页 Button / Select / Tabs 上线，旧单页参考保留为过渡入口。',
        en: 'First dedicated pages for Button, Select, and Tabs shipped; the legacy single-page reference stayed as a transition entry.',
        href: '#/components/select',
      },
      {
        zh: '完成家族组件需求盘点（只读）；外部采用与 Flutter 暂缓。',
        en: 'Completed a read-only family component demand inventory; external adoption and Flutter stayed paused.',
      },
    ],
  },
];
