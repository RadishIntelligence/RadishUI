---
maintenance: living
---

# 当前规划

2026-12-31 更新。React 19 客户端与 tokens 的最近一次[受限发行](../devlogs/2026-W52.md#26122-正式发行pr-10-合并master-回灌-dev-与显式授权合并条款同步)为 `26.12.2`。`dev` 工作区已完成发行后工程硬化与 C-02 高频组件深化（`@layer radish` 样式隔离、按模块 ESM 与 `'use client'` 边界、Node SSR 烟雾与 Token 自动 WCAG 对比度门禁、`Form` 表单级 `disabled`/`readOnly` 透传、`DataTable` 服务端受控协议 / 窄容器卡片 / 列显隐工具栏、`DatePicker` 手输解析与只读、`Kbd` 键帽原语、07 家族动效对齐与展示站品牌 Phase 1 / 分包懒加载），尚未发起新版本发行。

## 接下来的事项

| 顺位与条件 | 可交付结果 | 完成条件 |
| --- | --- | --- |
| 下一轮本仓演进（推荐优先） | [C-03](../features/component-quality.md) 与 [E-03](../features/component-site-1.md) 将核心 `preview` 组件（`DataTable`、`DateRangePicker`、`Skeleton`、`Steps` 等）接入站内真实页面任务并扩充模式库（多步向导、批量勾选操作栏等） | 完成键盘、焦点与失败恢复证据后按目录静态检查规则晋级 `stable`，模式目录与双语示例同步 |
| 视觉防护网与素材补齐后 | [E-03](../features/component-site-1.md) 建立代表页可控视觉基线比对脚本，并在家族素材库补齐剩余低优先缺口后择期接入 | 脚本可在本机复现明暗与桌面/窄屏标本对照；新增素材均经来源、许可与 SHA-256 核对 |
| 出现独立分段语义需求时 | [C-02](../features/react-workbench-components.md) 复核是否需在现有 `ToggleGroup` 之外拆分 `Segmented` 或增强其形态 | 先核对现有原语边界，避免与 `ToggleGroup` 重复派生公开 API |
| 获得跨仓授权后 | [E-04](../features/product-adoption.md) 评估 RadishX 等产品升级至最新候选版本的收益和成本 | 比较已采用版本、组件组合、兼容性、验证与回滚，给出是否升级的结论。实际升级另行确认 |
| 有外部旧版查询需求时 | [E-03](../features/component-site-1.md) 重评[版本化文档](../features/versioned-docs.md) | 明确需保留的版本、快照范围、成本与旧版预览策略 |

## 当前范围

- [组件目录](../../apps/docs/src/component-catalog.ts)区分站内稳定（50）与预览（21），共 71 项。全部 21 项预览组件均已配备交互式 Props Playground（全站共 39 项），全部 71 个组件详情页均支持一键复制 AI 上下文 Markdown；`@radishintelligence/radish-ui-tokens` 同步导出 CSS 变量、Tailwind CSS v4 `@theme`、W3C DTCG JSON 与 TypeScript 常量。
- [RadishX 既有采用](../features/radishx-refactor-plan.md)只覆盖对应受控产物。新增产品试点、Flutter / Tauri、React 18 与完整框架级 SSR / RSC 水合暂缓（Node `renderToString` 烟雾与按模块 `'use client'` 边界已纳入本仓门禁）。
- [验证边界](../architecture/overview.md#平台边界)保留原生 200% 页面缩放、VoiceOver / NVDA、Windows 真实高对比与实体移动设备缺口。影响目标场景的缺陷仍需处理。

## 当前停止线

- 按[协作规范](../development/collaboration.md#操作与授权)仅交付本地差异或获授权的本地提交。跨仓、依赖、发行和远端操作单独判断授权。产品品牌与领域能力留在消费方。
- [跨框架行为层与 Agent 运行时桥接](../features/component-site-1.md#contract-and-behavior-2026-11-18)维持不引入的决定。归档预览与评审记录原位保护，停用的历史 `.pen` 源稿与 `2026-11-03` 首稿归档于仓外 `../../HistoricalAssets/RadishUI/`；受限参考与私人材料留在仓库外。
- 组件演进保持向后兼容，配套双语契约、示例和生成物。晋级复核构建、打包、交互、明暗与窄屏。
- 纯文档至少运行 `npm run check:repo` 和 `npm run test:repo`，核对章节链接与体量。实现与视觉变化依[仓库治理](../development/repository-governance.md#验证入口与-ci)和[设计系统契约](../development/design-system.md#验收与证据)按范围验收。

## 按需追溯

[路线图](roadmap.md) · [专题地图](topics.md) · [12 月 12 日整理前快照](2026-12-12-history.md) · [周志](../devlogs/) · [生产证据](../deployment/hosting.md#production-evidence)
