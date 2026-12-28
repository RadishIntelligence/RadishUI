---
maintenance: living
---

# 当前规划

2026-12-28 更新。React 19 客户端与 tokens 的最近一次[受限发行](../devlogs/2026-W52.md#26122-正式发行pr-10-合并master-回灌-dev-与显式授权合并条款同步)为 `26.12.2`。展示站文档反映工作区最新内容。模式页与变更记录修订、[组织标识候选色](../design/foundations/02-color.md#组织标识候选色)属于发行后的站点变化，未改变正式主题。

## 接下来的事项

| 顺位与条件 | 可交付结果 | 完成条件 |
| --- | --- | --- |
| 本仓进行中 | 文档事实校正、三级规划整理、专题维护入口与历史分离、自动检查 | 分批核对契约、链接、归属与体量，验证记录归[本周](../devlogs/2026-W53.md) |
| 获得跨仓授权后 | [E-04](../features/product-adoption.md) 评估 RadishX 等产品升级至 `26.12.2` 的收益和成本 | 比较已采用版本、组件组合、兼容性、验证与回滚，给出是否升级的结论。实际升级另行确认 |
| 有使用反馈时 | [C-03](../features/component-quality.md) 改善预览组件、稳定性与可访问性 | 根据具体场景补充交互和失败恢复证据，真实页面采用后复核状态 |
| 有外部旧版查询需求时 | [E-03](../features/component-site-1.md) 重评[版本化文档](../features/versioned-docs.md) | 明确需保留的版本、快照范围、成本与旧版预览策略 |

## 当前范围

- [组件目录](../../apps/docs/src/component-catalog.ts)区分站内稳定与预览。Calendar、InputOTP、Accordion、ContextMenu、HoverCard、Skeleton 尚无 Props Playground。真实需求决定是否补充。
- [RadishX 既有采用](../features/radishx-refactor-plan.md)只覆盖对应受控产物。新增产品试点、Flutter / Tauri、React 18 与 SSR / RSC 暂缓。
- [验证边界](../architecture/overview.md#平台边界)保留原生 200% 页面缩放、VoiceOver / NVDA、Windows 真实高对比与实体移动设备缺口。影响目标场景的缺陷仍需处理。

## 当前停止线

- 按[协作规范](../development/collaboration.md#操作与授权)仅交付本地差异或获授权的本地提交。跨仓、依赖、发行和远端操作单独判断授权。产品品牌与领域能力留在消费方。
- [跨框架行为层与 Agent 运行时桥接](../features/component-site-1.md#contract-and-behavior-2026-11-18)维持不引入的决定。归档设计源、预览和评审记录原位保护。受限参考与私人材料留在仓库外。
- 组件演进保持向后兼容，配套双语契约、示例和生成物。晋级复核构建、打包、交互、明暗与窄屏。
- 纯文档至少运行 `npm run check:repo` 和 `npm run test:repo`，核对章节链接与体量。实现与视觉变化依[仓库治理](../development/repository-governance.md#验证入口与-ci)和[设计系统契约](../development/design-system.md#验收与证据)按范围验收。

## 按需追溯

[路线图](roadmap.md) · [专题地图](topics.md) · [12 月 12 日整理前快照](2026-12-12-history.md) · [周志](../devlogs/) · [生产证据](../deployment/hosting.md#production-evidence)
