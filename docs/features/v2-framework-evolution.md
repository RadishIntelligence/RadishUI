---
maintenance: frozen
status: done
---

# F-04 框架级视觉与组件体系演进（M1–M4）

> 历史记录。F-04 的 M1–M3 已完成，M4 并入 [F-05 Phase 6](antd-parity-roadmap.md)。主题与控件的维护入口为 [F-01](token-foundation.md) 和 [C-02](react-workbench-components.md)。本文中的版本、数量和后续事项均按当时范围理解。

2026-12-19 立项：按萝卜SAMA 决定，暂不向更多兄弟项目扩散、暂不启动 Flutter / Tauri，集中把 RadishUI 本体从「工程 Demo 观感」升级到「成熟、克制、富有高级感的产品级 UI 框架」。

对标参考：shadcn/ui、Radix Themes、Linear / Vercel Geist，以及既有归档参考（HeroUI Pro、beUI Pro、Bencho、BoardUI）。

## 总体阶段规划

| 阶段 | 核心目标 | 当前状态 |
| --- | --- | --- |
| **M1 视觉语言与材质底座重塑** | 方案 A：提纯青玉主轴、微冷陶瓷浅色与深炭黑暗色中性面、4 套官方主题色预设、5 档全局圆角预设、Button 七变体、顶部微高光与焦点光环 | 已签收并提交（`d3ee009`） |
| **M2 动效引擎与触感微交互** | 浮层对称进出场动画、`Tabs` / `ToggleGroup` 真实物理滑动指示器（含折行与 200% 降级）、Checkbox 路径勾绘、Switch 按压拉伸、Select 箭头旋转与 `prefers-reduced-motion` 全链路 | 已实现并提交（`9eb3c66`） |
| **M3 框架级组件深度补全** | `Toaster` + `toast()`、`<Theme>`、`Popover`、`Separator`、`Breadcrumb`（**M3-A `94bfcb5`**）；`Command / CommandDialog`、`Combobox`、`Slider`、`Progress`（**M3-B `bd015ce`**）；`Input` / `Select` / `Table` / `Card` 深度增强（**M3-C `bbf8bbf`**） | 已完成本地实现与提交 |
| **M4 展示站「去 Demo 化」品牌重构** | 已并入 [F-05 Phase 6](antd-parity-roadmap.md#phase-6旗舰级文档站与-playground设计基线与验收)：清理内部代号、分离设计系统主站与演示工作台、Bento 组件实景首页、全站浮动 Theme Studio、可视缩略图目录、组件页 Props Playground 与企业级综合演练场 | 已在 F-05 Phase 6 完成本地实现与 Chrome 验证 |

---

## M1 视觉语言与材质底座（方案 A · 已确认并落地）

### 1. 审定前对照实验

在改动任何正式包之前，先通过本地独立交互实验室（`output/m1-visual-lab/`，已忽略不入仓）完成新旧视觉直观对照与 **43 / 43 项 WCAG 2.1 对比度自动校验**，获萝卜SAMA 审阅确认后正式合入 `packages/tokens` 与 `packages/react`。

### 2. Token 架构升级（`packages/tokens`）

- **唯一机器来源**：[`packages/tokens/src/tokens.json`](../../packages/tokens/src/tokens.json)，由 [`scripts/generate-tokens.mjs`](../../scripts/generate-tokens.mjs) 校验亮暗键对称性及预设合法性后生成 [`packages/tokens/dist/tokens.css`](../../packages/tokens/dist/tokens.css)。
- **中性表面阶梯**：
  - 浅色陶瓷面：`bg-app #F7F9F8` → `bg-surface #FFFFFF` → `bg-elevated #FFFFFF` → `bg-muted #EFF3F1` → `bg-muted-hover #E5ECE9`，柔和建筑描边 `border-soft rgba(15, 31, 25, 0.08)`、`border-default rgba(15, 31, 25, 0.13)`，控件边框 `border-control #85958E`（白底 `3.14:1`）。
  - 深色炭黑面：`bg-app #0D1110` → `bg-surface #141A18` → `bg-elevated #1C2421` → `bg-muted #1B2320` → `bg-muted-hover #232D29`，细亮顶边 `specular-surface` 与多层阴影建立三层暗色纵深，控件边框 `border-control #62736C`（面底 `3.52:1`）。
- **提纯主轴与 4 套官方主题色（`data-rd-accent`）**：
  - 默认 `jade`（青玉）：浅色 `#157A5B`（白字 `5.29:1`）/ 深色 `#3FD09F`（深字 `#061A13` `9.21:1`），消除旧版「绿品牌 + 雾蓝主按钮」视觉割裂。
  - 另内置 `slate`（深墨）、`cobalt`（钴蓝）、`amber`（琥珀）三套官方预设，亮暗成对自动响应嵌套 `[data-rd-theme]`。
- **语义状态解耦**：
  - `state-success` 采用偏暖叶绿（`#1C743B` / `#6DD890`），与偏冷矿石青玉明确区分；
  - 新增 `state-info` / `state-info-soft`（`#1C5EB0` / `#7BB4FF`）承接信息提示，不再复用主操作色；
  - 保留 `state-danger` 为文字与边框语义色（`#B02A31` / `#F8969A`，深色面底与柔底均 ≥ `6.4:1`），新增 `danger-solid`（`#C6343B` / `#D1343B`）+ `text-on-danger`（`#FFFFFF`，≥ `4.92:1`）用于实心破坏性按钮，避免深色危险按钮偏粉失重。
- **5 档全局圆角预设（`data-rd-radius`）**：
  - `none`（0px 锐角）、`sm`（6px）、`md`（默认：控件/按钮 `8px`、面板 `14px`、外壳 `18px`）、`lg`（11px）、`full`（按钮 `999px` 保留经典药丸风格）。
- **动效与质感新角色**：新增 `motion-slow`、`ease-spring`、`ease-exit`、`focus-halo`、`specular-surface`、`specular-action`、`shadow-xs`、`text-tertiary`。
- **向后兼容**：保留既有全部 `--rd-*` 变量名，不破坏既有产品消费。

### 3. React 共享组件与样式升级（`packages/react`）

- **`Button` / `IconButton`**：`variant` 扩展至 7 个层级（`'primary' | 'soft' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'danger-soft'`）；`ghost` 改为静息透明、悬停显柔底；默认采用 `--rd-radius-button` 跟随全局圆角预设；补齐顶部微高光与按压微缩反馈。
- **`StatusBadge`**：`StatusTone` 新增 `'accent'`（青玉/主题色主轴），`'info'` 独立使用 `--rd-state-info` 蓝系；`InlineAlert` 默认 `info` 同步独立为蓝系。
- **表单与浮层材质**：`Input` / `Select` / `Textarea` / `InputOTP` 统一引入 3px 半透明焦点光环（`--rd-focus-halo`）并保留 `outline: 2px solid transparent` 兼容 Windows 高对比模式；`Dialog` / `Drawer` / `Menu` / `SelectContent` / `Tooltip` / `Toast` 统一采用三层抬升面 `--rd-bg-elevated` + 顶部微高光 + 柔化遮罩模糊。
- **表单控件手感**：`Switch` 采用亮白滑块与按压微拉伸弹性（`prefers-reduced-motion` 下保持静态）；`Checkbox` / `Radio` 统一 `1.5px` 描边与 `--rd-text-on-action` 对比度配对。

### 4. 展示站与契约同步（`apps/docs`）

- `FoundationsPage` 新增实时 `data-rd-accent`（4 套主题色）与 `data-rd-radius`（5 档圆角）切换条，并补全新增色板、圆角与 7 变体按钮预览。
- `Button` 与 `StatusBadge` 文档示例、Shiki 语法高亮主题映射（`.tok-k` 映射到 `--rd-state-info`）、`theme-init-code.ts`（`#F7F9F8` / `#0D1110`）、`component-api.generated.ts`、`component-code.generated.ts`、`llms.txt` / `llms-en.txt` 全链路重新生成并保持一致。

---

## M2 动效引擎与触感微交互（已实现并本地提交 `9eb3c66`）

- **对称进出场动画与防回滚焦点**：`Dialog` / `Drawer`（右侧与底部）/ `Select` / `Menu` / `Tooltip` 全部补齐 `data-state="closed"` 退场动画（`100–150ms ease-exit` + `pointer-events: none`），配合 Radix `Presence` 在 `animationend` 后干净卸载；`Overlays.tsx` 将 `onCloseAutoFocus` 升级为 `target.focus({ preventScroll: true })`，并同步将展示站窄屏目录抽屉跳转的聚焦延迟校准为 `180ms`，避免退场期间回焦误拉回视口顶部；`Accordion` 展开 `200ms` / 收起 `160ms` 区分进出节奏。
- **物理滑动指示器**：新增内部 Hook [`packages/react/src/useSlidingIndicator.ts`](../../packages/react/src/useSlidingIndicator.ts) 接入 `TabsList` 与单选 `ToggleGroup`（多选自动保持单项药丸），使用局部 `offset*` 坐标、双帧无跳变挂载（`ready → animated`）、`MutationObserver` + `ResizeObserver` + `document.fonts.ready` 自动同步；窄屏或 200% 缩放折行时自动回退单项背景，不出现错位滑块。
- **触感微交互**：`Checkbox` 采用自然左向右 SVG 路径勾绘动画（`CheckIcon` 路径方向优化 + `stroke-dashoffset`），`RadioGroup` 弹簧圆点与按压反馈，`Select` 展开箭头平滑旋转 `180deg`。
- **可访问性与降级**：`prefers-reduced-motion: reduce` 下所有进出场动画、滑块过渡与按压形变完全静音；`forced-colors: active` 下隐藏共享滑块并保留 `2px solid Highlight` 系统轮廓。详细参数见[05 动效](../design/foundations/05-motion.md#2026-12-19-m2-动效引擎与触感微交互)。

---

## M3-A 运行时主题壳与高频反馈/浮层基础（2026-12-22 · 已本地提交 `94bfcb5`）

零新增依赖（复用既有 `radix-ui@1.8.1` 与内置 `Icons.tsx`），100% 保持向后兼容：

- **`<Theme>`（[`packages/react/src/Theme.tsx`](../../packages/react/src/Theme.tsx)）**：声明式设置 `theme` / `accent` / `radius` / `density` 并支持 `asChild`；同时在 `packages/react/src/styles.css` 统一落地 `[data-rd-density="compact|standard|spacious"]` 控件/表格高度与粗指针触控映射（兼容既有 `html[data-density]`）。展示站 `doc-tools.tsx` 局部示例画布与 `FoundationsPage` 明暗对比卡已切换采用。
- **`Toaster` + 命令式 `toast()`（[`packages/react/src/Feedback.tsx`](../../packages/react/src/Feedback.tsx)）**：模块级 `useSyncExternalStore` 队列，支持 `toast()` / `toast.success()` / `toast.info()` / `toast.warning()` / `toast.error()` / `toast.dismiss()`、同 `id` 原地更新、4 方位定位（默认 `bottom-right`，窄屏自动居中并避让移动底栏）、`maxVisible` 优雅让位、操作按钮 `action`、悬停/聚焦暂停倒计时环、F8 进入与非模态回焦保护以及多 `<Toaster>` 挂载去重；完整保留旧受控 `<Toast>` 向后兼容。展示站 `App.tsx` 已切至 `<Toaster />` + `toast.success()`。
- **`Popover`（[`packages/react/src/Overlays.tsx`](../../packages/react/src/Overlays.tsx)）**：基于 `radix-ui` `Popover`，支持受控/非受控、`side` / `align` / `sideOffset` / `arrow` / `modal` / `ariaLabel`，复用 M1 `--rd-bg-elevated` 三层暗色抬升面与 M2 对称进出场动效（`rd-layer-in` / `rd-layer-out`）及无滚动回焦。展示站 `FoundationsPage` 页头已接入「当前预设」弹出面板。
- **`Separator`（[`packages/react/src/Layout.tsx`](../../packages/react/src/Layout.tsx)）**：基于 `radix-ui` `Separator`，支持 `horizontal` / `vertical` 与 `decorative` 语义、`forced-colors` 可见降级。展示站 `ArticlePage` 侧栏目录与文档属性间已采用。
- **`Breadcrumb`（[`packages/react/src/Navigation.tsx`](../../packages/react/src/Navigation.tsx)）**：原生 `<nav aria-label>` + `<ol>` 语义，默认末项 `aria-current="page"`，支持 `href` 链接、`onClick` 按钮回调与自定义 `separator`，窄屏自然折行。展示站 `PageHeader`、`FoundationsPage` 与 `ComponentDetailPage` 已真实采用。
- **契约与验证**：组件目录增至 39 条（36 内部稳定 / 3 预览）、138 个示例、343 行双语 API、179 条行为声明、99 条搜索索引；`npm run build`、`npm run pack:verify`（`@radishintelligence/radish-ui-react` 24 文件 / `40.6 kB`）、Playwright 42/42 与 9 组 1440 / 390 / 320 明暗实图核对全部通过（详见 [2026-W52 开发记录](../devlogs/2026-W52.md)）。

---

## M3-B 高阶交互与数据展示组件（2026-12-22 · 已本地提交 `bd015ce`）

零新增依赖（复用既有 `radix-ui@1.8.1` 内置 `Slider` / `Progress` / `Dialog` / `Popover` 原语，仅在 `Icons.tsx` 新增 1 个内置 `SearchIcon` 保持零 `lucide-react` 强依赖）：

- **`Command` 与 `CommandDialog`（[`packages/react/src/Command.tsx`](../../packages/react/src/Command.tsx)）**：提供内嵌可搜索命令列表与全站 `⌘K` / `Ctrl+K` 快捷命令面板；采用 WAI-ARIA `combobox` + `listbox` + `group` + `aria-activedescendant` 组合与同步派生高亮（杜绝快输即按 Enter 的竞态）、自动跳过禁用项、快捷键提示、空态 `role="status"` 播报及无滚动回焦。展示站 `App.tsx` 与 `Shell.tsx` 已接入全局 `⌘K` 快捷命令面板（支持直达页面/组件/模式与切换外观）。
- **`Combobox`（[`packages/react/src/Command.tsx`](../../packages/react/src/Command.tsx)）**：共享可搜索列表引擎 + `Popover` 浮层，触发器样式与 `Select` 统一，支持分组、关键词过滤、`FormField` 上下文与校验错误关联。展示站 `FoundationsPage` 已接入「快速定位组件」选择器。
- **`Slider`（[`packages/react/src/Slider.tsx`](../../packages/react/src/Slider.tsx)）**：基于 `radix-ui` `Slider`，支持单值与双滑块区间、`minStepsBetweenThumbs`、方向键 / PageUp / PageDown / Home / End 键盘步进、3px 焦点光环、44px 粗指针热区与 `FormField` 错误关联。展示站 `FoundationsPage` 字阶区已接入正文预览字号实时调节滑块。
- **`Progress`（[`packages/react/src/Progress.tsx`](../../packages/react/src/Progress.tsx)）**：基于 `radix-ui` `Progress`，支持确定态平滑过渡与 `value={null}` 不定态加载、5 档语义色阶与 3 档高度、`prefers-reduced-motion` 静态降级及 `forced-colors` 系统轮廓。展示站 `ArticlePage` 侧栏已接入实时阅读进度条。
- **契约与验证**：目录增至 43 条（40 内部稳定 / 3 预览）、150 个示例、412 行双语 API、194 条行为声明、103 条搜索索引；`npm run build`、`npm run pack:verify`（`@radishintelligence/radish-ui-react` 27 文件 / `46.4 kB`）、Playwright 43/43 与 8 组 1440 / 390 / 320 明暗实图核对全部通过（详见 [2026-W52 开发记录](../devlogs/2026-W52.md)）。

---

## M3-C 既有高频组件深度增强（2026-12-22 · 已完成本地实现与验收）

零新增依赖、100% 向后兼容既有 DOM 结构与调用方签名：

- **`Input`（[`packages/react/src/Fields.tsx`](../../packages/react/src/Fields.tsx)）**：新增 `prefix` / `suffix` / `clearable` / `clearLabel` / `onClear`；未启用增强时保持纯原生 `<input>` 零结构变化，启用时渲染 `.rd-input-group`（3px `:focus-within` 光环、清除后自动回焦并触发原生输入事件）。展示站 `CatalogPage` 搜索框已直接采用。
- **`Select`（[`packages/react/src/Fields.tsx`](../../packages/react/src/Fields.tsx)）**：新增 `groups`（`SelectOptionGroup`）与 `SelectOption.icon`；通过 Radix `Select.Group` / `Label` / `Separator` 渲染分组，项前图标同步映射到触发器选中态。
- **`Table`（[`packages/react/src/Table.tsx`](../../packages/react/src/Table.tsx)）**：新增组件级 `density`（`compact` / `standard` / `spacious`）与可组合原语 `TableSortButton`、`TableSelectCheckbox`（支持 `indeterminate` 半选态、`aria-checked="mixed"` 与选中行柔底）；同步修复 `.rd-checkbox-box` 增加 `pointer-events: none` 消除子元素指针拦截。
- **`Card`（[`packages/react/src/Layout.tsx`](../../packages/react/src/Layout.tsx)）**：新增 `CardHeader`（`title` / `description` / `action` 或自由子内容）、`CardBody`、`CardFooter` 复合插槽，与现有平铺 `<Card>` 用法 100% 兼容。
- **契约与验证**：43 个目录条目（40 内部稳定 / 3 预览）、154 个示例、435 行双语 API、197 条行为声明、103 条搜索索引；顺手将 `PlatformsPage` 写死的旧组件计数改为动态读取 `componentCatalog`；`npm run build`、`npm run pack:verify`（`@radishintelligence/radish-ui-react` 27 文件 / `49.1 kB`）、Playwright 44/44 与 6 组 1440 / 390 / 320 明暗实图核对全部通过（详见 [2026-W52 开发记录](../devlogs/2026-W52.md)）。

---

## M4 展示站「去 Demo 化」品牌重构（已并入 F-05 Phase 6 完成）

- 已于 2026-12-23 在 [F-05 Phase 6](antd-parity-roadmap.md#phase-6旗舰级文档站与-playground设计基线与验收)（`27c11eb`）全部落地：清理展示站面向外部访问者的内部工程代号、分离设计系统主站与演示工作台、交付 Bento 真实组件交互首页、全站浮动 Theme Studio、70 条目可视缩略图目录、交互式 Props Playground 与企业级综合演练场；
- 同日完成 Chrome（51/51）、Firefox 159.0.1（165/165）与 Safari 27.3（165/165）三端全量复验，并提交跨端修复（`35396cd`）。

## 验收与边界

- 验收标准：WCAG 2.1 对比度全项达标（正文 ≥ 4.5:1、控件边界 ≥ 3:1）、`npm run build` / `npm run pack:verify` / Playwright 交互回归全绿、1440 / 390 / 明暗与多预设实图核对无溢出与对比度问题。
- 遗留边界：F-04 / F-05 三端跨浏览器复验已于 2026-12-23 完成；真实屏幕阅读器（VoiceOver / NVDA）、Windows 真实高对比实机、实体设备与真实 200% 整页缩放仍为长期未覆盖项。
