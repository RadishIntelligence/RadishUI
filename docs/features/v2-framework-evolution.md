# F-04 框架级视觉与组件体系演进（M1–M4）

2026-12-19 立项：按萝卜SAMA 决定，暂不向更多兄弟项目扩散、暂不启动 Flutter / Tauri，集中把 RadishUI 本体从「工程 Demo 观感」升级到「成熟、克制、富有高级感的产品级 UI 框架」。

对标参考：shadcn/ui、Radix Themes、Linear / Vercel Geist，以及既有归档参考（HeroUI Pro、beUI Pro、Bencho、BoardUI）。

## 总体阶段规划

| 阶段 | 核心目标 | 当前状态 |
| --- | --- | --- |
| **M1 视觉语言与材质底座重塑** | 方案 A：提纯青玉主轴、微冷陶瓷浅色与深炭黑暗色中性面、4 套官方主题色预设、5 档全局圆角预设、Button 七变体、顶部微高光与焦点光环 | 已签收并提交（`d3ee009`） |
| **M2 动效引擎与触感微交互** | 浮层对称进出场动画、`Tabs` / `ToggleGroup` 真实物理滑动指示器（含折行与 200% 降级）、Checkbox 路径勾绘、Switch 按压拉伸、Select 箭头旋转与 `prefers-reduced-motion` 全链路 | 已实现并提交（`9eb3c66`） |
| **M3 框架级组件深度补全** | `Toaster` 堆叠队列 + 命令式 `toast()`；新增 `Popover`、`Command / Combobox`、`Slider`、`Progress`、`Separator`、`Breadcrumb`；增强 `Input` 前后缀/清除、`Select` 分组/图标、`Table` 排序/选择、`Card` 复合结构与 `<Theme>` 运行时配置 | 下一步（待启动） |
| **M4 展示站「去 Demo 化」品牌重构** | 清理内部代号（`F-02.4` / `E-03`）、分离设计系统主站与演示工作台、Bento 组件实景首页、全站浮动 Theme Studio、可视缩略图目录与交互式 Props Playground | 待启动 |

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

## 下一步：M3 框架级组件深度补全（待启动，建议拆为 3 个可独立验收的小批次）

1. **M3-A：运行时主题壳与高频反馈/浮层基础**
   - `<Theme accent radius theme density>` 声明式运行时配置组件（同时兼容手动 `data-rd-*` 属性）；
   - `Toaster` 多条堆叠队列 + 命令式 `toast()` / `toast.success()` / `toast.error()` / `toast.dismiss()` API（保留旧 `<Toast>` 向后兼容）；
   - `Popover`（基于 Radix Popover，带对称进出动画、碰撞避让与箭头）；
   - `Separator` 与 `Breadcrumb`（语义分隔与导航路径）。
2. **M3-B：高阶交互与数据展示组件**
   - `Command` / `Combobox`（`⌘K` 快捷命令面板与可搜索选择器，支持键盘导航、分组、快捷键提示与空态）；
   - `Slider`（基于 Radix Slider，单值/区间、键盘步进与焦点光环）与 `Progress`（确定态与不定态进度条）。
3. **M3-C：既有高频组件深度增强（全量向后兼容）**
   - `Input` 支持 `prefix` / `suffix` / `clearable`；
   - `Select` 支持选项分组（`groups`）与项前图标；
   - `Table` 支持列排序指示、多选复选框行与紧凑/常规密度统一；
   - `Card` 支持复合结构插槽（`CardHeader` / `CardBody` / `CardFooter`）与现有平铺用法兼容。

> M3 每批完成后同步补齐组件目录、中英双语 API / 行为声明 / 示例、`llms.txt` 与 Playwright 交互断言；待 M3 收口后进入 **M4（展示站去 Demo 化、Bento 首页、全站浮动 Theme Studio、可视目录缩略图与 Props Playground）**，并在 M3/M4 关键里程碑节点统一补做 Safari / Firefox 跨端复验。

## 验收与边界

- 验收标准：WCAG 2.1 对比度全项达标（正文 ≥ 4.5:1、控件边界 ≥ 3:1）、`npm run build` / `npm run pack:verify` / Playwright 交互回归全绿、1440 / 390 / 明暗与多预设实图核对无溢出与对比度问题。
- 遗留边界：跨浏览器（Safari / Firefox）全量复验可随 M2 合并阶段复查或在版本发行前统一完成；真实屏幕阅读器与 Windows 高对比实机测试仍为长期未覆盖项。
