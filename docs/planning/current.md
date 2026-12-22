# 当前规划

2026-12-22 更新：[F-03 UI 质感与一致性精修](../features/ui-polish-2026-12.md) R1–R7 已签收；[RadishX 采用 RadishUI 重构](../features/radishx-refactor-plan.md) 路线 1 已完成本地提交与三端验收并完成首轮实战反哺批次（`2c9ef86`）。按萝卜SAMA 决定（暂不向外围产品扩散、暂不启动 Flutter / Tauri），当前主线为 **[F-04 框架级视觉与组件体系演进（M1–M4）](../features/v2-framework-evolution.md)**：**M1（`d3ee009`）、M2（`9eb3c66`）、M3-A（`94bfcb5`）与 M3-B（`bd015ce`）均已完成本地提交，M3-C（`Input` / `Select` / `Table` / `Card` 深度增强）已完成本地实现、全链路验证与实图核对（M3 全三批收口）**，下一步按序进入 **M4（展示站「去 Demo 化」品牌重构）**。

**当前目标**　完成 M3-C 本地提交与 M3 阶段性跨端复验评估，随后推进 **F-04 M4（展示站「去 Demo 化」品牌重构）**。

**接下来的事项（接手清单）**
1. **M3-A（已本地提交 `94bfcb5`）**：已交付 `<Theme>`、`Toaster` + `toast()`、`Popover`、`Separator`、`Breadcrumb` 与展示站真实采用。
2. **M3-B（已本地提交 `bd015ce`）**：已交付 `Command` / `CommandDialog`（全站 `⌘K` 快捷命令面板）、`Combobox`、`Slider`、`Progress` 与展示站真实采用。
3. **M3-C（已完成本地差异，待审阅/提交）**：已交付 `Input` 前后缀/一键清除、`Select` 选项分组与图标、`Table` 排序/多选/密度、`Card` 复合插槽及展示站采用与回归（43 条目 / 40 稳定 / 3 预览 / 154 示例 / 435 API 行 / Playwright 44/44，详见 [2026-W52 开发记录](../devlogs/2026-W52.md)）。
4. **M4（下一步主线）**：展示站清理内部代号（`F-02.4` / `E-03`）、分离设计系统主站与演示工作台、Bento 组件实景首页、全站浮动 Theme Studio、可视缩略图目录与交互式 Props Playground。
5. **跨端统一复验节点**：在 M3 / M4 关键收口节点补跑 Safari / Firefox 全量跨端复验；未获明确授权不推送、不发包、不触发生产部署。

**完成条件**　M3 每个子批次均保持向后兼容，同步完成双语 API / 示例 / 行为声明 / `llms.txt` / 搜索索引生成、全量 `build` / `pack:verify` / Playwright 回归与明暗/窄屏实图核对。

**停止条件**　未获跨仓与发行授权前不修改 RadishX 仓库、不新增依赖、不发包、不推送或部署；不把官网品牌/领域视觉搬入 RadishUI 通用层；不放宽 WCAG 对比度与可访问性底线。

## 已签收的复审项

| 复审入口 | 收口状态与证据 |
| --- | --- |
| [P5-⑤ 组件状态](../features/component-site-1.md#p5-status-2026-11-29) | 2026-12-14 已签收；目录 32 内部稳定 / 3 预览、组件页与变更记录计数、Safari / Firefox 证据一致 |
| [P5-⑥ 双语说明](../features/component-site-1.md#p5-llms-bilingual-2026-12-02) | 2026-12-14 已签收；`llms.txt` / `llms-en.txt` 互链、通道口径与示例代码边界一致 |
| [P5-⑧ 模式层](../features/component-site-1.md#p5-patterns-2026-12-03) | 2026-12-14 已签收；4 张模式卡、7 个章节、95 条搜索、4 个组合示例与 2026-12-14 视觉 / DR-01 / DR-18 修订已通过[跨端复验](../features/component-site-1.md#cross-browser-patterns-polish-2026-12-14)（Chrome 35/35、Safari 153/153、Firefox 153/153） |
| [F-03 UI 质感与一致性精修](../features/ui-polish-2026-12.md#2026-12-19-跨端复验与正式签收) | 2026-12-19 已签收；R1–R7 与平台页重构通过 `build`、`pack:verify`、Chrome Playwright 37/37 及 Firefox 212/212 + Safari 212/212 跨端复验（含 320px 窄屏与 14 张实图核对） |

仅整理文档运行 `npm run check:repo`。若后续产生实现修订，按 [package.json](../../package.json) 选择 `npm run test:catalog`、`npm run test:workbench` 或相应交互检查。视觉变化复核 1440 / 390 / 320 与 200% 缩放、明暗、键盘和焦点。真实屏幕阅读器 VoiceOver / NVDA、Windows 高对比、实体设备及真实 200% 证据仍待补，不能据此扩大支持声明。

## 当前范围

- [组件站 1.0](../features/component-site-1.md) 已内部收口。优先完善本站共享组件、文档和视觉，Workbench 是唯一承载页面。页面通过业务参数和 `size` 使用组件，不堆叠尺寸覆盖。保留 lucide-react、Inter Variable / JetBrains Mono Variable 与 CJK 回退策略。
- [P4 用量复核](../features/family-component-demand.md#2026-11-23-复核p4-下一项的真实用量与承载)后，其余组件等实际承载场景，优先组合现有能力。不以组件数量判断完成度。
- RadishX 全站采用重构已完成本地提交（`94438df` 与顶栏 `28px` 对齐 `cc4ceda`），并反哺本仓完成首轮 React 依赖减负与组件/Token 补强（`2c9ef86`）；当前暂停新增外部试点与 Flutter / Tauri，按 [F-04 框架级演进计划](../features/v2-framework-evolution.md) 先完成本体 M1 → M4 升级。
- [版本化文档评估](../features/versioned-docs.md)已完成；2026-12-14 已完成站点与 `llms` 的「工作区最新 / next」语义校准并链接 `v26.12.1-release` 发行说明。第二次正式发行前或出现外部旧版需求时，再确认 `26.12.1` 快照、`next` 与 `latest stable` 双通道及第 9 节的保留策略。目前暂不实施完整版本化。

## 当前停止线

- 本阶段开发提交保留在本地 `dev`。推送、PR Checks、合并与部署不默认执行，也不主动建议或反复征询。仅在发版或所有者主动要求时考虑 `dev` → `master`，各项动作单独授权。
- About 采用已闭环。新增兄弟项目试点、外部采用、Flutter、跨仓操作、后续组件包发行、tag、Release 和部署需另行确认。
- 不引入跨框架行为层与 Agent 运行时桥接（`@ui-sdk/*`、Agent Bridge / WebMCP）。重评触发点见[组件站 1.0](../features/component-site-1.md#contract-and-behavior-2026-11-18)。Playwright 已于 2026-11-22 经所有者确认入仓（只用预装 Chrome）；新增其他测试依赖（jsdom / happy-dom 等）仍需单独确认。
- React 18 / Flutter 支持、组件包发行、字体策略、全站 token 与 family-ui 资料迁移不随试点自动进入，也不作为本次有限采用的前置条件。未覆盖平台与辅助技术如实记录；影响所选关键路径的缺陷仍需处理。
- 原生稿十二组合及两个控件板属于静态设计证据。受限参考留在仓库外的私有本地库，外部截图和私人材料不进入公开资产。
- 晋级历史标题例外限定于所有者核准的三个完整 SHA。后续 PR 仍按[仓库治理](../development/repository-governance.md#稳定主线晋级与回流)审阅与合并。

## 按需追溯

[路线图](roadmap.md) · [专题地图](topics.md) · [历史批次与原始证据索引](2026-12-12-history.md) · [协作规范](../development/collaboration.md)

后续仅在顺位、范围、阻塞、完成条件或停止线改变时改本页。验证细节和提交记录写入对应专题与周志。
