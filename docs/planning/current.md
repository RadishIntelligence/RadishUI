# 当前规划

2026-12-23 更新：[F-04 M1–M3](../features/v2-framework-evolution.md) 与 **[F-05 Antd 级组件库长期建设计划](../features/antd-parity-roadmap.md) Phase 1–6**（`47cfdc5`、`c3ea01c`、`c706302`、`b819422`、`9e85b0e`、`6f50c10`、`27c11eb`）均已完成本地提交，且 **F-05 全量里程碑三端复验（Chrome 51/51、Firefox 159.0.1 165/165、Safari 27.3 165/165）全部零失败通过**，复验定位的 `Toaster` 未聚焦 Escape 守卫与 `ThemeStudio` 重置焦点留存修复已本地提交（`35396cd`）。

**当前目标**　F-05（Phase 1–6）工程实现与三端全量复验已完整收口；下一轮开工由萝卜SAMA 按下方建议顺位拍板具体方向。

**接下来的事项（接手清单与下一步建议）**
1. **真实业务页面采用与体验打磨（建议优先）**：按真实场景需要，评估将高频 `preview` 组件（如 `Badge`、`Spin`、`Popconfirm`、`DatePicker`、`Statistic`、`Steps`、`Typography`、`ScrollArea`）自然接入展示站与演示工作台，缩小 `preview` 占比并用真实交互细节继续打磨；同步整理展示站 `changelog.ts` 记录 F-04 / F-05 演进里程碑。
2. **下一次受限发行与版本化文档评估（需单独授权）**：F-04 + F-05 已交付 70 个目录条目（较 `26.12.1` 新增 35 条并完成三端全量复验），可评估规划下一版受限 GitHub Packages 发行窗口，并按[版本化文档评估](../features/versioned-docs.md)确认是否启用 `next` + `latest stable` 双通道快照。
3. **兄弟产品升级采用评估（需跨仓授权）**：在组件包新版本就绪后，评估 RadishX 等家族产品按需升级消费新组件（`ConfigProvider`、`Theme`、`Toaster`、`DataTable`、`DateRangePicker`、`Image` 灯箱等），由真实产品使用反哺共享 API 演进。
4. **辅助技术与真机证据补齐（长期基线）**：补齐真实屏幕阅读器（VoiceOver / NVDA）、Windows 真实高对比、实体移动设备与真实浏览器 200% 整页缩放证据；React 18 / SSR 与 Flutter 试点继续等待真实需求触发后再启。

**完成条件**　每个 Phase 保持 100% 向后兼容，同步完成双语 API / 示例 / 行为声明 / `llms.txt` / 搜索索引生成、全量 `build` / `pack:verify` / Playwright 回归与明暗/窄屏实图核对。

**停止条件**　未获跨仓与发行授权前不修改 RadishX 仓库、不新增依赖、不发包、不推送或部署；不把官网品牌/领域视觉搬入 RadishUI 通用层；不放宽 WCAG 对比度与可访问性底线。

## 已签收的复审项

| 复审入口 | 收口状态与证据 |
| --- | --- |
| [P5-⑤ 组件状态](../features/component-site-1.md#p5-status-2026-11-29) | 2026-12-14 已签收；目录 32 内部稳定 / 3 预览、组件页与变更记录计数、Safari / Firefox 证据一致 |
| [P5-⑥ 双语说明](../features/component-site-1.md#p5-llms-bilingual-2026-12-02) | 2026-12-14 已签收；`llms.txt` / `llms-en.txt` 互链、通道口径与示例代码边界一致 |
| [P5-⑧ 模式层](../features/component-site-1.md#p5-patterns-2026-12-03) | 2026-12-14 已签收；4 张模式卡、7 个章节、95 条搜索、4 个组合示例与 2026-12-14 视觉 / DR-01 / DR-18 修订已通过[跨端复验](../features/component-site-1.md#cross-browser-patterns-polish-2026-12-14)（Chrome 35/35、Safari 153/153、Firefox 153/153） |
| [F-03 UI 质感与一致性精修](../features/ui-polish-2026-12.md#2026-12-19-跨端复验与正式签收) | 2026-12-19 已签收；R1–R7 与平台页重构通过 `build`、`pack:verify`、Chrome Playwright 37/37 及 Firefox 212/212 + Safari 212/212 跨端复验（含 320px 窄屏与 14 张实图核对） |
| [F-05 Antd 级组件库建设（Phase 1–6）](../features/antd-parity-roadmap.md#2026-12-23-f-05-全量里程碑三端复验chrome--safari--firefox) | 2026-12-23 已完成本地实现与三端全量复验；70 个目录条目（41 内部稳定 / 29 预览）、零新增运行依赖，通过 `build`、`pack:verify`、Chrome Playwright 51/51 及 Firefox 159.0.1（165/165）+ Safari 27.3（165/165）全量复验（含 70/70 组件页遍历与 16 张双端实图核对） |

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
