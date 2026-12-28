---
maintenance: living
---

# 能力专题地图

[整体规划](roadmap.md)定义阶段和出口，[当前规划](current.md)给出顺位与停止线。下表每个编号只对应一个主责入口。独立专题维护实施状态、验收办法与证据链接。协同方按编号引用，不另建任务。

<a id="foundations"></a>

## F：视觉基础

让颜色、尺度、排版和状态在各平台表达一致。依据[设计资料](../design/README.md)与[设计系统契约](../development/design-system.md)，由代表场景确认语义和亮暗对应。生成结果可复核，批准范围可追溯。产品专属视觉由各产品维护。

| 子专题 | 主责入口 | 协同与范围 |
| --- | --- | --- |
| F-01 Token 与生成管线 | [单一来源与产物](../features/token-foundation.md) | C-02、E-02 消费 |
| F-02 视觉基准与资料来源 | [代表场景与批准范围](../features/visual-baseline-proposal.md) | E-02 运行验证 |
| F-03 视觉精修 | [R1–R7](../features/ui-polish-2026-12.md) | 历史专项，组件与页面 |
| F-04 框架演进 | [M1–M4](../features/v2-framework-evolution.md) | 历史专项，M4 归并 F-05 |
| F-05 组件库建设 | [Phase 1–6](../features/antd-parity-roadmap.md) | 历史专项，后续需求按能力归属 |

<a id="components"></a>

## C：跨平台通用组件

向产品提供可复用的 API、状态和交互。依赖 F 的语义与 E 的真实组合。每个平台分别验证公开接口、键盘、焦点、异常恢复、视觉与消费兼容。[Flutter](../../packages/flutter/README.md)等待真实试点和产物约定。业务数据、权限与路由留在产品。

| 子专题 | 主责入口 | 协同与范围 |
| --- | --- | --- |
| C-01 首个 React 组件 | [Button 工程预览](../features/react-button.md) | 历史基线，E-01 |
| C-02 React 共享组件 | [组件合同与验收](../features/react-workbench-components.md) | F-01、F-02、E-02、E-03 |
| C-03 组件质量与生命周期 | [采用状态与质量验收](../features/component-quality.md) | C-02、E-03、E-04 |

<a id="examples"></a>

## E：展示、页面范例与产品采用

用真实组件演示组合和接入方式，依赖 F 与 C。分别核验范例可运行、文档与源码一致、产品按固定版本采用。视觉批准、站点部署、产品上线独立记录。产品仓持有自己的实施清单。

| 子专题 | 主责入口 | 协同与范围 |
| --- | --- | --- |
| E-01 展示站工程预览 | [首次运行](../features/docs-preview.md) | 历史基线，C-01、G-02 |
| E-02 工作台代表页 | [页面、数据与验收](../features/workbench-preview.md) | F-02、C-02 |
| E-03 组件站与模式 | [目录、用法和生成链路](../features/component-site-1.md) | C-02、G-02 |
| E-04 产品采用与升级 | [采用、升级与回滚](../features/product-adoption.md) | F-02 试点、C-02、G-04 |

<a id="engineering"></a>

## G：工程协作与交付

提供可复现的开发、验证、部署与发行路径。依赖[架构](../architecture/overview.md)、[治理决策](../adr/0001-branch-and-pr-governance.md)及各专题的支持边界。按交付对象核实本地检查、实际 CI、远端规则、托管或包消费与回滚。

| 子专题 | 主责入口 | 协同与范围 |
| --- | --- | --- |
| G-01 仓库与协作治理 | [实施与验收](../development/repository-governance.md#实施与验收) | 全部专题 |
| G-02 展示站托管 | [部署说明](../deployment/hosting.md) | E-02、E-03 |
| G-03 初始工程集成 | [初始化验收](../features/bootstrap.md) | 历史基线，F-01、C-01、E-01 |
| G-04 受限组件包发行 | [发行门禁](../features/release.md) | F-01、C-02、E-04 |

## 配套资料

| 资料 | 主责编号 | 用途 |
| --- | --- | --- |
| [家族组件需求盘点](../features/family-component-demand.md) | C-02 | 历史需求抽样 |
| [家族 UI 归集](../features/family-ui-consolidation.md) | C-02 | 已关闭的归集计划与共性边界 |
| [版本化文档](../features/versioned-docs.md) | E-03 | 快照触发条件 |
| [RadishX 全站采用记录](../features/radishx-refactor-plan.md) | E-04 | 路线 1 的受控产物与验收 |
| [首版发行准备](../features/release-readiness.md) | G-04 | 首版决策与迁移 |
