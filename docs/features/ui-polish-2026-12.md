---
maintenance: frozen
status: done
---

# F-03：UI 质感与一致性精修（2026-12）

> 历史记录。F-03 仅覆盖 R1–R7 及所列补验。现行尺度和交互以[设计条例](../design/design-rules.md)与 [C-03](component-quality.md) 为准。本文中的版本、数量和后续事项均按当时范围理解。

状态：已完成并签收（2026-12-19，R1–R7 实现、现场复审重构与 Chrome / Safari / Firefox 跨端复验全部通过）。
主要归属：[F：视觉基础](../planning/topics.md#foundations)，协同 [C-02 共享组件](react-workbench-components.md)与 [E-03 组件站 1.0](component-site-1.md)。

## 目标与边界

在既有青玉 / 雾蓝配色身份、现代圆角方向与 [DR-01–DR-19](../design/design-rules.md) 基础上，系统性收敛组件与展示站的视觉细节、层次质感、暗色表现与微交互一致性。

- **不改共享组件公开 API 合同**（不删改 props、事件、路由或导出名称），保持对既有调用方与生成契约的兼容。
- **不新增运行时或构建依赖**，图标继续 `lucide-react`，字体继续 Inter Variable / JetBrains Mono Variable 策略。
- **不放宽可访问性与对比度底线**：正文对比度 ≥ 4.5:1，必要控件边界与可见焦点 ≥ 3:1（[02 色彩](../design/foundations/02-color.md)），遵守 DR-02（交互有可辨识承托）、DR-16（输入方式与触控命中）、DR-17（统一 chrome 尺度）、DR-18 / DR-19，保留 `prefers-reduced-motion` 与 `forced-colors` 降级。
- **不凭空新增组件或模式**，仍聚焦现有 31 个共享组件、4 个页面原语与展示站既有页面。

## 参考对照

按[通用 UI 参考索引](../design/references/README.md)与[shadcn/ui 与 Material 3 参考拆解](../design/references/shadcn-material3-audit.md)的边界，只观察视觉关系与交互手感，不复制代码、品牌色或素材：

| 参考来源 | 重点对照维度 | 排除项 |
| --- | --- | --- |
| shadcn/ui / Radix Themes | 按钮变体视觉重量、浮层柔和细边与双层阴影、表面阶梯、暗色边界提亮 | 不引入 Tailwind / CVA，不照搬纯黑白品牌 |
| `ext-01` BoardUI | 预览舞台与代码块一体化容器、组件页与模式页留白节奏 | 不导入代码或付费资产 |
| `ext-02` Bencho | 微交互手感（hover / active / 开关 / 折叠 / 复制的阻尼与过渡） | 不引入音效或重动效 |
| `ext-03` HeroUI Pro / `ext-04` beUI Pro | 中文排版密度、精致的预览切换工具条、卡片 hover 层次 | 只看公开视觉，不复制实现 |
| `ref-20` NuxtLabs / `ref-41–45` MiMo Code | 暗色卡片 / 边框 / 文字层次、技术展示页留白与内容承托 | 不借用配色与整页骨架 |

## 实施计划与进度

| 轮次 | 重点范围 | 状态 |
| --- | --- | --- |
| **R1 基底质感与一致性** | 升级 `tokens.json` 亮暗双层阴影（`shadow-raised` / `shadow-popup`）；统一浮层（`Select` / `Menu` / `Dialog` / `Tooltip`）柔和边框以消除线框感；统一全组件与展示站卡片的微交互 `transition` 与 `prefers-reduced-motion` 覆盖；优化 `Button:active` 按压反馈并修复 `--rd-text-muted` 未定义变量；核对并收敛零散硬编码圆角 | 已完成（2026-12-17） |
| **R2 核心组件与暗色模式精修** | 精修高频组件细节（`Button` ghost/secondary 层次、`Input`/`Select`/`Textarea`/`InputNumber`/`Upload` 焦点与悬停边界、`Table` 表头权重与行悬停、`Tabs`/`ToggleGroup` 滑块质感、`StatusBadge`/`Tag`/`Card`/`Dialog`/`Drawer` 细节）；专项审计并微调暗色模式表面阶梯、边框明度、选中态与代码高亮对比 | 已完成（2026-12-17） |
| **R3 展示站门面与示例舞台** | 升级组件页与模式页示例为「预览工具条 + 舞台 + 代码」一体化容器，将预览工具条的原生 `<select>` 替换为共享 `Select`（`size="sm"` + `surface="filled"`）；精修 Overview 概览页、Catalog / Patterns 卡片与排版节奏（标题字距、API/行为表头权重、卡片悬停微反馈与焦点环一致性）；复审移除目录/模式卡片重复分类行 | 已完成（2026-12-17） |
| **R4 剩余页面与移动底栏精修** | 统一 `#/document` 属性分隔线、标签样式与 callout 描边；修复 `#/foundations` 字体样式断链与按钮双语，补色块点击复制 token 与展板层次；精修 `.mobile-navigation` 悬浮底栏毛玻璃、阴影与切换过渡 | 已完成（2026-12-17） |
| **R5 目录分组筛选与代码高亮层次** | 为 `#/catalog` 增加轻量分组快捷筛选胶囊（中英双语、与搜索协同、键盘可用）；在 `scripts/generate-code.mjs` 扩展语义语法角色（组件标签 / 属性名 / 关键字 / 字符串 / 数值常量 / 注释），仅复用现有语义 token 不增色板 | 已完成（2026-12-17） |
| **R6 Overview 与 Platforms 门面精修** | 统一 `#/overview` 下半区「设计系统」与「Workbench 演示」的卡片语汇与视觉重量，支持 Hero 调色板点击复制 token，更新页脚说明；同步精修 `#/platforms` 卡片与边界区细节 | 已完成（2026-12-17） |
| **R7 组件微交互二轮精修** | 精修 `Checkbox` 勾选、`Radio` 内圆点、`Switch` 滑块触感、`Pagination` 激活页码、`TagInput` 与 `Upload` 列表项及 `Table` 行内操作质感，补齐 `prefers-reduced-motion` 覆盖 | 已完成（2026-12-17） |

## 2026-12-17 实施与验证摘要

- **Token 与组件层**：`packages/tokens/src/tokens.json`（及生成物 `packages/tokens/dist/tokens.css`）升级明暗双层 `shadow-raised` / `shadow-popup`，暗色 `border-soft` 微调 `#2F3D3E → #354547`；`packages/react/src/styles.css` 统一浮层柔和边界、补齐交互微过渡与 `prefers-reduced-motion` 降级、替换按钮按压内阴影为 `scale(.985)`、修复 `RadioGroup` 禁用标签 `--rd-text-muted`、补齐 `Input` 悬停/聚焦边框与 `InputNumber` 步进分隔、为 `StatusBadge` 与 `InlineAlert` 增加低对比内/外微边框、为 `Dialog` 增加轻毛玻璃遮罩与底栏柔底，并通过组件作用域 CSS 变量修正暗色分段控件抬升反转（兼容 `dark > light` 嵌套预览）与骨架屏高光方向。公开 API 合同与对比度底线不变。
- **展示站门面与舞台**：`apps/docs/src/doc-tools.tsx` 用共享 `Select`（`size="sm"`、`surface="filled"`）替换预览工具条的原生 `<select>`；`ComponentDetailPage.tsx` 与 `PatternDetailPage.tsx` 将预览与代码收口进一体化 `.doc-example__frame` 展示卡并配低强度点阵舞台（`forced-colors` 下自动隐藏）；同步精修 Overview / Catalog / Search / Settings / Foundations 卡片悬停、标题字距、API 与行为表头字重及代码标签胶囊样式；现场复审后移除 `CatalogPage` 与 `PatternsPage` 卡片内与分组标题重复的分类行，并将 `预览` 徽标右对齐。
- **验证证据**：`npm run build`、`npm run pack:verify` 通过；`tests/interaction.spec.mjs` 增至 36 项（新增一体化舞台与嵌套明暗/密度切换断言）全部通过（长套件中 1 项偶发 macOS 无头 Chrome 渲染进程回收，独立进程 669ms 通过）；Chrome 实图探针抓取 14 组 1440 / 390 / 320 明暗关键页截图（存放在忽略目录 `output/ui-polish-2026-12-17/`），0 横向溢出、0 `pageerror`。
- **未覆盖面**：本轮未重跑 Safari / Firefox 跨端复验，真实屏幕阅读器（VoiceOver / NVDA）、Windows 高对比、实体设备与真实浏览器 200% 缩放仍待补。

## 2026-12-17 R4–R7 深化打磨与验证摘要

- **R4 剩余页面与移动底栏**：统一 `#/document`（`apps/docs/src/styles.css`）属性分隔线（`--rd-border-soft`）、文档标签柔和边框与 `.article-callout` 描边、正文标题字距及编辑区阴影；修复 `FoundationsPage.tsx` 的 `.foundation-type-ui` 类名断链与状态按钮英文文案，并将 28 个色块升级为可点击复制 `--rd-*` token 的交互项；为 `.mobile-navigation` 增加轻毛玻璃底面、阴影与切换过渡（补齐 `prefers-reduced-motion`）。
- **R5 目录分组筛选与代码高亮**：`CatalogPage.tsx` 接入共享 `ToggleGroup`（`size="sm"`，单选）实现分组快捷筛选并与搜索框联动，顺手修正 390px 下工具栏计数居中对齐；`scripts/generate-code.mjs` 新增属性名（`tok-a`）与数值/布尔常量（`tok-n`）语法角色，组件标签（`tok-t`）映射到品牌青玉色，重新生成三份代码高亮产物并同步 `scripts/component-catalog.test.mjs`。
- **R6 Overview 与 Platforms 门面**：统一 `OverviewPage.tsx` 下半区「设计系统」与「Workbench 演示」的卡片语汇与图标盒承托，Hero 调色板 6 个色块支持点击复制 `--rd-*`，更新页脚基线说明；现场复审后重构 `PlatformsPage.tsx` 下半部分为等高双卡（「包坐标与支持范围」采用共享 `DescriptionList`、「职责分工与升级」采用三段式细分隔列表），替代原先空荡的两栏「Boundary」区。
- **R7 组件微交互二轮精修**：`packages/react/src/styles.css` 补齐 `Checkbox` 勾选缩放、`Radio` 圆点入场、`Switch` 滑块投影与缓动、`Pagination` 等宽数字与当前页字重、`TagInput` 删除按钮悬停、`Upload` 列表项悬停与进度条过渡及 `Accordion` 缓动统一，全部纳入 `prefers-reduced-motion` 降级。
- **验证证据**：`npm run build`、`npm run pack:verify` 通过；Playwright 交互断言增至 37 项（新增目录分组筛选、多角色高亮与色块点击复制断言），37/37 通过（全量中 1 项偶发 macOS 无头 Chrome 渲染进程退出，独立进程 692ms 通过）；Chrome 实图探针抓取 14 组 1440 / 390 / 320 明暗关键页截图（`output/ui-polish-r4-r7-2026-12-17/`），0 横向溢出、0 `pageerror`。

## 2026-12-19 跨端复验与正式签收

- **复验基线与环境**：基于提交 `cc6583b`（R1–R7 及平台与接入页双卡重构完整基线）执行 `npm run build` 生产构建，通过本地 preview（4510）与加载期错误注入代理（4511），在 **Firefox 159.0.1**（headless BiDi 9224）与 **Safari 27.3**（safaridriver 4452，WebDriver BiDi + W3C HTTP）上跑完同一套跨端断言脚本（`output/cross-browser-2026-12-19/`）。
- **覆盖矩阵**：7 组组合——1440×900 / 390×844 × 中英 × 明暗 6 组，另加 320×800 窄屏 1 组；逐项核对 R1/R2 双层阴影 token 与暗色 `#354547` 边框、R3 一体化示例舞台（0 原生 `<select>`、共享 `Select` 嵌套 `dark → light` 及密度切换、目录与模式卡片去重）、R4 文档页 callout、视觉基础 28 色块点击复制 / `.foundation-type-ui` 字号 / 英文按钮、移动底栏毛玻璃与 320px 零溢出、R5 目录 `ToggleGroup` 分组筛选与多角色代码高亮（`.tok-k` / `.tok-t` / `.tok-a`）、R6 概览页卡片与 6 色块复制 / 平台页等高双卡 `DescriptionList`、R7 设置页对齐与 Switch 切换 / 收起侧栏 56px×36 / 资源库表格与分页 / 图标 / 变更记录 / 搜索回归。
- **结果与实图**：Firefox 212/212（0 失败）、Safari 212/212（0 失败），合计 **424/424 全部通过**，0 加载期与交互期错误、0 横向溢出；14 张 Safari / Firefox 关键页实图（暗色 Tabs 舞台、暗/亮色平台页双卡、390px 暗色目录与移动底栏、暗色视觉基础色块复制、亮色概览页）已目视核对通过；4510 / 4511 / 4452 / 9224 端口与临时 Firefox profile 均已清理。
- **签收与未覆盖面**：F-03（R1–R7）按验收口径正式签收收口。真实屏幕阅读器（VoiceOver / NVDA）、Windows 真实高对比、实体设备与真实浏览器 200% 整页缩放仍待补，不据此扩大支持声明。

## 验收口径

- 自动检查：`npm run build`（含 `check:repo`、`test:repo`、`test:workbench`、`test:catalog`、`check:tokens`、`check:search`、`check:notices`、`type-check` 与 Vite 构建）与 `npm run test:interaction` 全部通过；变更 `packages/tokens` 或 `packages/react` 后通过 `npm run pack:verify`。
- 视觉与交互核对：桌面 1440、窄屏 390 / 320、亮暗双主题、键盘焦点环、`forced-colors` 与 `prefers-reduced-motion` 复核，无横向溢出与 `pageerror`，运行前后关键页截图留存在忽略目录 `output/` 供萝卜SAMA 复审。
- 如实记录未覆盖环境（如 Safari / Firefox 跨端重跑、真实屏幕阅读器、Windows 高对比与实体设备），不超证据范围做声明。
