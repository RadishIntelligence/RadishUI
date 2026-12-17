# 当前规划

2026-12-17 更新：[F-03 UI 质感与一致性精修](../features/ui-polish-2026-12.md) R1–R3（含目录/模式卡片复审去重）已提交；经萝卜SAMA 确认继续深化 UI 打磨，顺位推进 **R4–R7**（剩余页面与移动底栏、目录分组筛选与代码高亮层次、概览与平台门面、组件微交互二轮精修）。

**当前目标**　完成 [F-03 UI 质感与一致性精修](../features/ui-polish-2026-12.md) R4–R7，在不改共享 API 合同、不增依赖、守住对比度与可访问性底线的前提下，把整站各页面与组件细节统一到同一水准。

**接手动作**　按 R4 → R5 → R6 → R7 顺位实施，完成后跑全量 `npm run build`、`npm run pack:verify`、`npm run test:interaction` 与 1440 / 390 / 320 明暗视觉核对，交萝卜SAMA 复审。

**完成条件**　R4–R7 实现、测试与多视口明暗视觉核对通过，经萝卜SAMA 视觉复审后再决定后续出口（P2 RadishX About `26.12.1` 升级或 P3 Flutter 试点）。

**停止条件**　没有实际复用需求不新增组件或模式，没有真实弃用数据不加弃用徽标；不借视觉打磨破坏公开 API 或 WCAG 对比度底线；不未经授权扩大产品采用、启动跨仓操作或执行发行与部署。

## 本轮已签收的复审项（2026-12-14）

| 复审入口 | 收口状态与证据 |
| --- | --- |
| [P5-⑤ 组件状态](../features/component-site-1.md#p5-status-2026-11-29) | 已签收；目录 32 内部稳定 / 3 预览、组件页与变更记录计数、Safari / Firefox 证据一致 |
| [P5-⑥ 双语说明](../features/component-site-1.md#p5-llms-bilingual-2026-12-02) | 已签收；`llms.txt` / `llms-en.txt` 互链、通道口径与示例代码边界一致 |
| [P5-⑧ 模式层](../features/component-site-1.md#p5-patterns-2026-12-03) | 已签收；4 张模式卡、7 个章节、95 条搜索、4 个组合示例与 2026-12-14 视觉 / DR-01 / DR-18 修订已通过[跨端复验](../features/component-site-1.md#cross-browser-patterns-polish-2026-12-14)（Chrome 35/35、Safari 153/153、Firefox 153/153） |

仅整理文档运行 `npm run check:repo`。若后续产生实现修订，按 [package.json](../../package.json) 选择 `npm run test:catalog`、`npm run test:workbench` 或相应交互检查。视觉变化复核 1440 / 390 / 320 与 200% 缩放、明暗、键盘和焦点。真实屏幕阅读器 VoiceOver / NVDA、Windows 高对比、实体设备及真实 200% 证据仍待补，不能据此扩大支持声明。

## 当前范围

- [组件站 1.0](../features/component-site-1.md) 已内部收口。优先完善本站共享组件、文档和视觉，Workbench 是唯一承载页面。页面通过业务参数和 `size` 使用组件，不堆叠尺寸覆盖。保留 lucide-react、Inter Variable / JetBrains Mono Variable 与 CJK 回退策略。
- [P4 用量复核](../features/family-component-demand.md#2026-11-23-复核p4-下一项的真实用量与承载)后，其余组件等实际承载场景，优先组合现有能力。不以组件数量判断完成度。
- RadishX About 只在 Button / Dialog 使用 `@radish-ui/*` 的 `26.11.1` 本地包。[首版发行](../devlogs/2026-W49.md#26121-发行执行)已验证 `@radishintelligence/radish-ui-*` 的 `26.12.1` 受限安装，消费方尚未迁移。等实际升级获确认后，在同一页面记录迁移耗时、替换掉的本地代码、仍需的例外、交互差异与回滚结果，再决定是否扩大采用范围。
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
