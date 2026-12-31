---
maintenance: living
---

# 当前规划

> **生命周期状态：`MAINTENANCE`（长期维护线）** — 2026-12-31 随 [`v26.12.3-release`](https://github.com/RadishIntelligence/RadishUI/releases/tag/v26.12.3-release) 正式发行转入长期维护模式。按 [AGENTS.md](../../AGENTS.md) 规则，默认锁定只读；无故障修复、安全响应、上游依赖漏洞或萝卜SAMA 明确恢复指令不启动新功能开发。

2026-12-31 更新。React 19 客户端与 tokens 的最近一次[受限发行](../devlogs/2026-W53.md#26123-正式发行pr-11-合并master-回灌-dev-与转入-maintenance-长期维护线)为 `26.12.3`（合并提交 `dd15c3f710c5e4ec340d44d73a8e8fb0c87d777f`，`v26.12.3-release`），`master → dev` 已完成快进回流。

## 接下来的事项

> 仅限维护与显式触发条件。

| 触发条件 | 可交付结果 | 完成条件 |
| --- | --- | --- |
| 出现线上故障、无障碍/兼容性缺陷或安全漏洞 | [C-03](../features/component-quality.md) 与 [G-04](../features/release.md) 实施定向最小修复与回归验证 | 补齐复现断言，验证受影响的包与展示站路径，必要时经授权发布补丁版本 |
| 获萝卜SAMA 明确恢复指令与跨仓授权后 | [E-04](../features/product-adoption.md) 评估 RadishX 等产品升级至 `26.12.3` 的收益、成本与回滚路径 | 比较已采用版本、组件组合、兼容性、验证与回滚，给出是否升级的结论；实际升级另行确认 |
| 获明确恢复指令且家族素材库补齐低优先缺口后 | [E-03](../features/component-site-1.md) 择期接入剩余品牌动效/状态插画缺口 | 新增素材均经来源、许可与 SHA-256 核对，经 P1 授权后入仓 |
| 出现真实外部旧版查询或非 Web 试点诉求时 | [E-03](../features/component-site-1.md) 重评[版本化文档](../features/versioned-docs.md)，或按 [P3 Flutter 边界](flutter-boundary.md) 评估非 Web 试点 | 明确独立试点、范围、产物格式与授权后再启动 |

## 当前范围

- [组件目录](../../apps/docs/src/component-catalog.ts)区分站内稳定（57）与预览（14），共 71 项；[模式目录](../../apps/docs/src/pattern-catalog.ts)共 8 项。全部 14 项预览组件均已配备交互式 Props Playground（全站共 39 项），全部 71 个组件详情页均支持一键复制 AI 上下文 Markdown；`@radishintelligence/radish-ui-tokens` 同步导出 CSS 变量、Tailwind CSS v4 `@theme`、W3C DTCG JSON 与 TypeScript 常量。
- [RadishX 既有采用](../features/radishx-refactor-plan.md)只覆盖对应受控产物。新增产品试点、Flutter / Tauri、React 18 与完整框架级 SSR / RSC 水合暂缓（Node `renderToString` 烟雾与按模块 `'use client'` 边界已纳入本仓门禁）。
- [验证边界](../architecture/overview.md#平台边界)保留原生 200% 页面缩放、VoiceOver / NVDA、Windows 真实高对比与实体移动设备缺口。影响目标场景的缺陷仍需处理。

## 当前停止线

- 按[协作规范](../development/collaboration.md#操作与授权)仅交付本地差异或获授权的本地提交。跨仓、依赖、发行和远端操作单独判断授权。产品品牌与领域能力留在消费方。
- [跨框架行为层与 Agent 运行时桥接](../features/component-site-1.md#contract-and-behavior-2026-11-18)维持不引入的决定。归档预览与评审记录原位保护，停用的历史 `.pen` 源稿与 `2026-11-03` 首稿归档于仓外 `../../HistoricalAssets/RadishUI/`；受限参考与私人材料留在仓库外。
- 组件演进保持向后兼容，配套双语契约、示例和生成物。晋级复核构建、打包、交互、明暗与窄屏。
- 纯文档至少运行 `npm run check:repo` 和 `npm run test:repo`，核对章节链接与体量。实现与视觉变化依[仓库治理](../development/repository-governance.md#验证入口与-ci)和[设计系统契约](../development/design-system.md#验收与证据)按范围验收。

## 按需追溯

[路线图](roadmap.md) · [专题地图](topics.md) · [12 月 12 日整理前快照](2026-12-12-history.md) · [周志](../devlogs/) · [生产证据](../deployment/hosting.md#production-evidence)
