---
maintenance: living
projectLifecycle: active
---

# 当前规划

2027-01-02 更新。React 19 客户端与 tokens 的最近一次[受限发行](../devlogs/2026-W53.md#26123-正式发行pr-11-合并master-回灌-dev-与转入-maintenance-长期维护线)为 `26.12.3`（合并提交 `dd15c3f710c5e4ec340d44d73a8e8fb0c87d777f`，`v26.12.3-release`），`master → dev` 已完成快进回流。项目处于正式版后的正常持续迭代阶段；`dev` 在发行后已完成 `Tag` / `StatusBadge` 网格防拉伸修复、随包 `llms.txt` 组合约束补齐、随包 `radish-ui` Skill 与 DOM 几何体检 CLI（`radish-ui-audit`）落地、仓库治理契约升级，以及展示站 Phase 2 品牌素材（`10A` / `10B` / `10C`）与 `06CD` 反馈分流接入，详见[2027-W01 周志](../devlogs/2027-W01.md)，尚未发起新版本发行。

## 接下来的事项

| 顺位与条件 | 可交付结果 | 完成条件 |
| --- | --- | --- |
| 持续迭代（消费体验、AI 工程化与组件质量） | [C-02](../features/react-workbench-components.md) 与 [C-03](../features/component-quality.md) 持续深化随包 `radish-ui` Skill、`radish-ui-audit` 几何体检、高频组件能力与缺陷修复；按真实任务评估剩余 14 项 `preview` 组件的采用机会 | 不为凑数强行接入；新增或调整能力配套双语契约、单测、交互/几何回归与无障碍证据 |
| 本仓展示站 `06E` 收口与剩余尾项 | [E-03](../features/component-site-1.md) 与 [缺口清单](../design/sources/brand-assets-gap-list.md) 推进本仓真机/高对比/读屏验证，待本仓收口后再择期向 RadishX / RadishInk 推广 `11B` 等套件 | 新增素材均经来源、许可与 SHA-256 核对，经 P1 授权后入仓 |
| 计划下一受限发行批次前 | [G-04](../features/release.md) 核对版本坐标、变更记录、包产物清单、支持矩阵与回滚路径 | 获 P1 发行授权后按发布流程执行，不提前改动包版本 |
| 获跨仓授权后 | [E-04](../features/product-adoption.md) 评估 RadishX 等产品升级至 `26.12.3` 或后续候选版本的收益、成本与回滚路径 | 比较已采用版本、组件组合、兼容性、验证与回滚，给出是否升级的结论；实际升级另行确认 |
| 出现真实外部旧版查询或非 Web 试点诉求时 | [E-03](../features/component-site-1.md) 重评[版本化文档](../features/versioned-docs.md)，或按 [P3 Flutter 边界](flutter-boundary.md) 评估非 Web 试点 | 明确独立试点、范围、产物格式与授权后再启动 |

## 当前范围

- [组件目录](../../apps/docs/src/component-catalog.ts)区分站内稳定（65）与预览（18），共 83 项；[模式目录](../../apps/docs/src/pattern-catalog.ts)共 9 项。全部 18 项预览组件（含画布工作台三原语 `CanvasStage` / `FloatingRail` / `FloatingPanel`）、6 项 AI 原语及高频核心组件均已配备交互式 Props Playground（全站共 63 项），全部 83 个组件详情页均支持一键复制 AI 上下文 Markdown；`@radishintelligence/radish-ui-tokens` 同步导出 CSS 变量、Tailwind CSS v4 `@theme`、W3C DTCG JSON 与 TypeScript 常量；`@radishintelligence/radish-ui-react` 在 `dev` 工作区已随包提供离线 `llms.txt`、`skills/radish-ui/SKILL.md` 与含 9 项规则（含实测 WCAG 对比度自检）的 `radish-ui-audit` CLI。
- [RadishX 既有采用](../features/radishx-refactor-plan.md)只覆盖对应受控产物。新增产品试点、Flutter / Tauri、React 18 与完整框架级 SSR / RSC 水合暂缓（Node `renderToString` 烟雾与按模块 `'use client'` 边界已纳入本仓门禁）。
- [验证边界](../architecture/overview.md#平台边界)已于 2027-01-02 补齐 Chrome 159 原生 200% 整页缩放实测（`1920×1080` / `1440×900` / `1280×720` 共 81/81 通过）；VoiceOver / NVDA、Windows 真实高对比与实体移动设备因环境条件暂缓，仍保留为未验证边界。影响目标场景的缺陷仍需处理。

## 当前停止线

- 按[协作规范](../development/collaboration.md#操作与授权)仅交付本地差异或获授权的本地提交。跨仓、依赖、发行和远端操作单独判断授权。产品品牌与领域能力留在消费方。
- [跨框架行为层与 Agent 运行时桥接](../features/component-site-1.md#contract-and-behavior-2026-11-18)维持不引入的决定。归档预览与评审记录原位保护，停用的历史 `.pen` 源稿与 `2026-11-03` 首稿归档于仓外 `../../HistoricalAssets/RadishUI/`；受限参考与私人材料留在仓库外。
- 组件演进保持向后兼容，配套双语契约、示例和生成物。晋级复核构建、打包、交互、明暗与窄屏。
- 纯文档至少运行 `npm run check:repo` 和 `npm run test:repo`，核对章节链接与体量。实现与视觉变化依[仓库治理](../development/repository-governance.md#验证入口与-ci)和[设计系统契约](../development/design-system.md#验收与证据)按范围验收。

## 按需追溯

[路线图](roadmap.md) · [专题地图](topics.md) · [12 月 12 日整理前快照](2026-12-12-history.md) · [周志](../devlogs/) · [生产证据](../deployment/hosting.md#production-evidence)
