---
maintenance: living
---

# F-01 Token 来源、主题与 CSS 管线

主要归属 [F 视觉基础](../planning/topics.md#foundations)。约束见[设计系统契约](../development/design-system.md)。

## 场景与边界

[token JSON](../../packages/tokens/src/tokens.json) 含 `shared`、`radii`、`light`、`dark`、`accents` 五个顶层键。[生成器](../../scripts/generate-tokens.mjs)校验亮暗对称与 224 组 WCAG 2.1 对比度，并输出受版本控制的 [tokens.css](../../packages/tokens/dist/tokens.css)、Tailwind CSS v4 `@theme`（`dist/tailwind.css`）、W3C DTCG JSON（`dist/tokens.dtcg.json`）与 JS/TS 语义常量（`dist/index.js` / `dist/index.d.ts`）。

默认亮色、jade、md，提供四套主题色与五档圆角。现行动效快、基础、慢分别为 120 / 180 / 240ms。细节见[现行预设](#2026-12-19-f-04-m1-方案-a主题色预设圆角预设与材质动效扩展)。尚未提供 Flutter Dart 导出。

## 变更与消费

1. 从[设计资料](../design/README.md)核对角色和适用状态。改变现有语义、默认值或平台输出先确认影响与迁移。
2. 在 JSON 调整共享值与成对主题角色。圆角预设只能引用共享键，主题色预设需同时覆盖亮暗并使用既有主题键。校验及重建步骤见[正常、失败与恢复](#正常失败与恢复)。
3. [React 样式](../../packages/react/src/styles.css)通过包路径引入产物。核对默认与切换后的对比度、局部主题、焦点和禁用状态。运行 [E-02](workbench-preview.md) 的代表组合，按 [G-04](release.md) 核对实际打包。生成一致性和视觉批准分开记录。

## 现代圆角的语义映射

2026-11-04 按所有者授权，将接受的视觉方向用于本仓首轮 Web 实施。保留既有 token 角色，补齐原生候选中真实需要的状态与尺度；Pen 的 `mr-*` 不直接成为运行时前缀，也不把历史 family-ui 同名值混入生成器。

| 设计角色 | 运行时 token |
| --- | --- |
| canvas / surface / soft / selected | bg-app / bg-surface / bg-muted / bg-selected |
| 主文字 / 辅助文字 / 操作文字 | text-primary / text-secondary / text-action |
| 装饰分隔 / 必要控件边界 | border-soft / border-control |
| 主操作底 / 底上文字 | action-primary / text-on-action |
| 品牌识别 | brand-primary / brand-soft，不兼任成功状态 |
| success / warning / danger | state-* 与 state-*-soft 成对定义 |
| 抬升 / 弹层 / 遮罩 | shadow-raised / shadow-popup / overlay |
| 填充控件表面 | control-surface-filled（可选 `surface="filled"` 字段） |

2026-11-07 的 B2 增加 `control-surface-filled`，作为可选 `surface="filled"` 字段的填充表面；默认 outline 字段继续使用 `bg-surface` + `border-control`。设置页当时作为首个采用页面改用 filled；2026-11-08 设置页 4 个字段改为横向 RadioGroup，filled Select 保留在组件示例与其他页面；资源库等仍为 outline，默认不受影响。

字级使用 rem，控件高度通过密度调整。触控尺寸与输入设备的边界见[设计条例](../design/design-rules.md#dr-16)。

受限发行后的语义删除、改名与默认值变更需说明兼容影响和迁移路径。

## 动效语义 token（2026-11-14）

浮层入场试点新增两个共享 token；取值仍是候选，不随本轮冻结：

| token | 值 | 用途 |
| --- | --- | --- |
| motion-fast | 120ms | Tooltip 等短反馈入场 |
| ease-enter | cubic-bezier(.2, .8, .2, 1) | 浮层与 Toast 入场缓动 |

当时 `motion-base` 为 160ms，退出缓动尚未定义。12 月 19 日方案已替换这组试点取值。

## 正常、失败与恢复

修改 JSON 后运行 `npm run tokens:generate`，与 CSS 一起提交；`npm run check:tokens` 核对一致性。当前脚本校验亮暗键集合相同、token 名与值的基本格式；无效输入或过期产物使命令失败，不静默接受或手工修补 CSS。修正来源、重新生成，再运行 `npm run build`；新增格式或平台另行确认生成责任和消费路径。

## 实施与验收

| 工作项 | 状态 | 完成依据与限制 |
| --- | --- | --- |
| F-01.1 JSON 来源、CSS 生成与一致性入口 | 已完成（P0 工程预览） | 2026-11-02 构建与历史双端检查见[开发记录](../devlogs/2026-W45.md)；不代表取值正式获批 |
| F-01.2 现代圆角语义映射与嵌套明暗 | 已完成（本地 Web 范例） | JSON / CSS 一致性、明暗缩略图、三页与 200% 基础文字放大通过；34 组实际 token 实色对照通过（B2 新增 `control-surface-filled` 未计入该次口径），范围见本周记录 |

本专题验收要求 JSON / CSS 可追溯、一致性检查失败可观察、React 与展示站消费真实产物。视觉批准需单独登记，当前基线见[色彩与主题](../design/foundations/02-color.md)。

2026-11-15 所有者选定青玉 / 雾蓝配色，JSON / CSS 与对比度检查已更新（见 [02 色彩](../design/foundations/02-color.md#2026-11-15-青玉--雾蓝)）；所有者于 2026-11-15 确认最终视觉，纳入 F-02.4 配色补充。


2026-11-08 字体栈更新：`font-sans` 优先 `'Inter Variable'` / Inter，`font-mono` 优先 `'JetBrains Mono Variable'` / JetBrains Mono，缺失时回退系统字体。Web 范例已引入 OFL fontsource 包；React 组件包由消费者提供字体或使用回退栈。

## 2026-12-19 实战反哺补充：应用标题字阶与 `control-height-lg`

经 RadishX 真实站点重构验证，在既有 `font-size-xs (12px)` / `sm (13px)` / `base (14px)` / `body (16px)` 与 `title (28px)` 之间存在常见应用标题字阶缺口，同时展示型主 CTA 需要 `38px` 控件高度；本轮向 `shared` 新增 4 个向后兼容 token：

| token | 值 | 用途 |
| --- | --- | --- |
| `font-size-lg` | `1.125rem`（18px） | 卡片 / 小节标题 |
| `font-size-xl` | `1.25rem`（20px） | 区块标题 |
| `font-size-2xl` | `1.5rem`（24px） | 紧凑页面主标题 |
| `control-height-lg` | `38px` | `Button` / `IconButton` `size="lg"` 高度 |

## 2026-12-19 F-04 M1 方案 A：主题色预设、圆角预设与材质动效扩展

在保持全部既有 `--rd-*` 变量名向后兼容的前提下，[F-04 M1](v2-framework-evolution.md)（`d3ee009`）将 `packages/tokens/src/tokens.json` 与 `scripts/generate-tokens.mjs` 扩展为四段结构（`shared`、`radii`、`light`/`dark`、`accents`）：

- **明暗三层中性与青玉主轴**：浅色陶瓷底 `#F7F9F8` / `#FFFFFF`、深色炭黑三层 `#0D1110` / `#141A18` / `#1C2421`（新增 `bg-elevated`、`bg-muted-hover`、`text-tertiary`、`border-default`、`border-control-hover`、`specular-surface`、`specular-action`、`focus-halo`、`shadow-xs`）；默认 `jade` 青玉主轴统一 `brand-primary` 与 `action-primary`，语义状态独立拆分叶绿 `state-success`、蓝系 `state-info`、文字/边框 `state-danger` 与实心深绯红 `danger-solid` + `text-on-danger`。
- **5 档全局圆角预设（`data-rd-radius`）**：`none` / `sm` / `md`（默认：`radius-button` 与 `radius-control` 为 `8px`，`radius-panel` 为 `14px`）/ `lg` / `full`（按钮 `999px`），生成器校验所有预设键均存在于 `shared`。
- **4 套官方主题色预设（`data-rd-accent`）**：`jade`（默认）/ `slate` / `cobalt` / `amber`，生成器校验每套预设的亮暗键对称性且均属于 `light`/`dark` 合法角色，并生成支持嵌套 `[data-rd-theme]` 的选择器。
- **M2 动效语义 token**：新增 `motion-slow (240ms)`、`ease-spring` 与 `ease-exit`，并将 `motion-base` 调整为 `180ms`，由 M2（`9eb3c66`）浮层对称退场与物理滑动指示器直接消费。详细色值与 43/43 WCAG 2.1 核验见 [02 色彩](../design/foundations/02-color.md#2026-12-19-m1-方案-a青玉主轴四套主题色与五档圆角)。
