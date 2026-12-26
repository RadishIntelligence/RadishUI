---
maintenance: living
---

# 当前规划

2026-12-26 更新：本日完成 **核心复合组件纯逻辑单测门禁与边界修复**（`68c54fb`）、**21 项预览组件打磨与 32 项 Props Playground**（`d44d002`）、**`26.12.2` 发版前置整理与三端增量复验**（`1a3d536`，Firefox 159.0.1 17/17 + Safari 27.3 17/17 + Chrome 59/59），并完成 **`26.12.2` 正式受限发行闭环**：[PR #10](https://github.com/RadishIntelligence/RadishUI/pull/10) 合入 `master`（`fbdc0e5`）、`master → dev` 快进回灌（远端 `0 0`）、[Vercel 生产部署](https://vercel.com/dabailuobo/radish-ui/HQ8AMUcsPjq4t2j6FbdFGytJbM52)成功、受限 GitHub Packages `next` / `latest` 与独立 `Registry Consumer` 认证消费验收全部通过，发布 [v26.12.2-release](https://github.com/RadishIntelligence/RadishUI/releases/tag/v26.12.2-release)；同步按所有者指示在 `AGENTS.md` 与协作文档中放开“针对具体 PR 获当次明确授权时允许 AI 代为合并”。

**当前目标**　`26.12.2`（`v26.12.2-release`）受限包与生产展示站已正式交付并回灌 `dev`；下一顺位按需推进 **RadishX 等家族产品升级采用 `26.12.2` 组件包评估**，以及按真实使用反馈演进剩余轻量预览组件与长期基线。

**接下来的事项（接手清单与下一步建议）**
1. **兄弟产品升级采用评估（需跨仓授权）**：基于已发布的 `@radishintelligence/radish-ui-react@26.12.2` / `@radishintelligence/radish-ui-tokens@26.12.2`，评估 RadishX 等家族产品按需升级消费新能力（`ConfigProvider`、`Theme`、`Toaster`、`DataTable`、`DateRangePicker`、`Image` 灯箱等），由真实产品使用反哺共享 API 演进。
2. **剩余轻量预览组件与长期基线（按需触发）**：剩余 6 项轻量预览组件（`Calendar`、`InputOTP`、`Accordion`、`ContextMenu`、`HoverCard`、`Skeleton`）待真实场景需要时再补 Playground 或推进采用；真实屏幕阅读器（VoiceOver / NVDA）、Windows 真实高对比、实体移动设备、React 18 / SSR 与 Flutter 试点继续等待真实需求触发后再启。
3. **版本化文档触发观察**：`26.12.2` 按 2026-12-26 决议维持「工作区最新 / next + GitHub Release」，待未来出现外部旧版查询需求时再按[版本化文档评估](../features/versioned-docs.md)触发方案 B 快照。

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
| [采用深化、体量清零与模式/演练场增量三端及 200% 缩放复验](../devlogs/2026-W52.md#2026-12-25-增量跨端复验与真实-200-整页缩放实测) | 2026-12-25 已完成本地验证；目录 49 内部稳定 / 21 预览、6 项模式、22 个 Props Playground、活跃源码 0 体量超标，通过 Chrome Playwright 57/57、Firefox 159.0.1（27/27）、Safari 27.3（27/27）及真实 200% 整页缩放（44/44）与双端/缩放实图核对 |
| [核心复合组件纯逻辑单测门禁与边界修复](../devlogs/2026-W52.md#核心复合组件纯逻辑抽离单测门禁与边界缺陷修复) | 2026-12-26 已本地提交（`68c54fb`）；7 个内部纯逻辑 `.ts` 模块、14 组 `test:react` 单测接入 `npm run check` 与 `pr-check.yml`，通过 `build`、`pack:verify`、57/57 Playwright 回归与活跃源码 0 体量超标 |
| [21 项预览组件体验打磨与 Props Playground 扩展](../devlogs/2026-W52.md#21-项预览组件体验与无障碍审计打磨及-props-playground-扩展22--32) | 2026-12-26 已本地提交（`d44d002`）；6 组预览交互/无障碍/粗指针/高对比修复与 10 项预览复合组件演练场（总计 32 项，保持 49/21 诚实双轨），通过 `build`（`test:react` 15/15）、`pack:verify`、59/59 Playwright 与 10 组 1440/390/320 明暗实图核对 |
| [`26.12.2` 正式受限发行与三端增量复验](../devlogs/2026-W52.md#26122-正式发行pr-10-合并master-回灌-dev-与显式授权合并条款同步) | 2026-12-26 已完成闭环；PR #10 合入 `master`（`fbdc0e5`）、`master → dev` 快进回灌（`0 0`）、Vercel 生产部署成功、`release.yml` Dry run / `next` / `latest` 与双次 `Registry Consumer` 认证消费及回滚全绿，发布 [v26.12.2-release](https://github.com/RadishIntelligence/RadishUI/releases/tag/v26.12.2-release) |

仅整理文档运行 `npm run check:repo`。若后续产生实现修订，按 [package.json](../../package.json) 选择 `npm run test:catalog`、`npm run test:workbench` 或相应交互检查。视觉变化复核 1440 / 390 / 320 与 200% 缩放、明暗、键盘和焦点。真实屏幕阅读器 VoiceOver / NVDA、Windows 高对比与实体设备证据仍待补，不能据此扩大支持声明。

## 当前范围

- Workbench 的「视觉基础 → 品牌色板」提供[组织标识候选色](../design/foundations/02-color.md#组织标识候选色)本地预览，保留第一轮七色与界面底色的对照。正式主题、组件包与发行计划保持不变。
- [组件站 1.0](../features/component-site-1.md) 已内部收口。优先完善本站共享组件、文档和视觉，Workbench 是唯一承载页面。页面通过业务参数和 `size` 使用组件，不堆叠尺寸覆盖。保留 lucide-react、Inter Variable / JetBrains Mono Variable 与 CJK 回退策略。
- [P4 用量复核](../features/family-component-demand.md#2026-11-23-复核p4-下一项的真实用量与承载)后，其余组件等实际承载场景，优先组合现有能力。不以组件数量判断完成度。
- RadishX 全站采用重构已完成本地提交（`94438df` 与顶栏 `28px` 对齐 `cc4ceda`），并反哺本仓完成首轮 React 依赖减负与组件/Token 补强（`2c9ef86`）；本体 [F-04（M1–M3）](../features/v2-framework-evolution.md) 与 [F-05（Phase 1–6）](../features/antd-parity-roadmap.md) 已完成本地收口，当前继续暂停新增外部试点与 Flutter / Tauri。
- [版本化文档评估](../features/versioned-docs.md)已完成；2026-12-14 已完成站点与 `llms` 的「工作区最新 / next」语义校准并链接 `v26.12.1-release` 发行说明；2026-12-26 经所有者再次确认，面向下一版受限发行 `26.12.2`（`v26.12.2-release`）继续顺延双通道快照，待出现外部旧版需求时再触发实施。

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
