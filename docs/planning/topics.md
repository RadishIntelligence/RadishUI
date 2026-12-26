# 能力专题地图

本页连接[整体规划](roadmap.md)、大专题、子专题及唯一进度来源，不复制子专题任务状态。大专题在本文稳定章节中维护，子专题复用现有文档或单独成文；逻辑层级不要求目录强制搬迁。

架构、协作规则、设计系统契约和 ADR 是各专题引用的规范来源；当前顺位只在 [current](current.md)，日期化结果只在 [devlogs](../devlogs)。它们不是另一级功能规划，也不与子专题重复维护待办。

<a id="foundations"></a>

## F：视觉基础

用户价值：让颜色、尺度、排版和状态具有一致含义，平台产物能追溯共同设计来源。拥有 token 与正式视觉基准，不承接产品业务色彩规则。依赖真实代表场景及来源确认；向组件、页面范例和产品采用提供设计契约。

| 子专题 | 设计、实施进度与验收来源 | 协同 |
| --- | --- | --- |
| F-01 最小 token 来源与 CSS 管线 | [Token 基础](../features/token-foundation.md) | 组件消费、主题展示 |
| F-02 视觉基准与资料归集方案 | [视觉、代表页与资料归集提案](../features/visual-baseline-proposal.md) | C 首批组件边界、E 代表页与试点、G 跨仓迁移流程 |
| F-03 UI 质感与一致性精修 | [UI 质感与一致性精修（2026-12）](../features/ui-polish-2026-12.md) | C-02 共享组件视觉与微交互、E-03 展示站门面与示例舞台 |
| F-04 框架级视觉与组件体系演进（M1–M4） | [框架级演进计划](../features/v2-framework-evolution.md) | F-01 Token 管线、C-02 共享组件体系、E-03 展示站门面 |
| F-05 Antd 级高标准组件库长期建设（Phase 1–6） | [Antd 级高标准组件库长期建设计划](../features/antd-parity-roadmap.md) | C-02 共享组件生态、F-01 Token 底座、E-03 文档与 Playground |

正式视觉基准在 P1 根据已确认场景细化，F-02 先维护现状研究、本仓资料与代表页候选；先确认满意的第一版设计，再单独评估产品采用与跨仓资料切换。当前正文、索引与原生候选见[设计资料入口](../design/README.md)。依据[设计系统契约](../development/design-system.md)和[架构](../architecture/overview.md)约束来源与状态。完成条件是选定版本的 token 角色、亮暗对应、生成一致性、视觉确认及迁移影响均可复核；探索取值不能冒充家族定稿。

<a id="components"></a>

## C：跨平台通用组件

用户价值：产品直接消费已有的通用交互与样式，减少独立实现造成的偏差。拥有组件 API、状态、可访问性与平台实现；依赖 F 的设计基础，协同 E 的真实页面验收。业务数据、权限和路由留在产品侧。

| 子专题 | 设计、实施进度与验收来源 | 协同 |
| --- | --- | --- |
| C-01 React Button 工程预览 | [React Button](../features/react-button.md) | F-01、E-01 |
| C-02 Workbench 首批 React 组件 | [组件合同与验收](../features/react-workbench-components.md) | F-01 / F-02、E-02 |

Flutter 仍按[预留边界](../../packages/flutter/README.md)等待真实试点、范围和产物格式确认；本轮 React 工作面组件归 C-02。完成条件按选定组件 / 平台集合验收 API、键盘 / 焦点、关键状态、视觉和消费兼容，不能由首个 Button 推断全平台可用。 2026-11-12 起按 shadcn/ui 对标继续完善现有组件与页面承载；组件数量不代替完成度。

首批组件设计在 F-02 方案中协同确定，已实施的 React 合同、状态与后续用法展示统一归 C-02，不在 F-02 再复制一份实施进度。

家族产品的通用组件、视觉、图标、字体与 token 盘点由[家族 UI 通用组件与视觉统一](../features/family-ui-consolidation.md)维护；产品仓只读，不将盘点视为接入授权。

<a id="examples"></a>

## E：展示、页面范例与产品采用

用户价值：在完整内容和真实组合中确认共同体验，并让产品有明确的采用与升级路径。拥有展示入口、页面组合、视觉基准的运行场景和接入验收；依赖 F 与 C，托管能力由 G 提供。不维护共享组件的第二份演示实现。

| 子专题 | 设计、实施进度与验收来源 | 协同 |
| --- | --- | --- |
| E-01 独立展示站工程预览 | [展示与交互范例](../features/docs-preview.md) | F-01、C-01、G-02 |
| E-02 Workbench 三代表页运行范例 | [页面、数据与验收](../features/workbench-preview.md) | F-01 / F-02、C-02 |
| E-03 组件文档站 1.0（含模式层） | [组件站 1.0](../features/component-site-1.md) | C-02、F-02、G-02 |

代表工作台 / 设置页的本仓实施已进入 E-02，真实产品采用仍待独立确认，不虚列接入产品。完成条件是选定代表场景可运行、内容与状态可信，并有明确版本的视觉批准或真实产品采用证据；线上可访问只代表展示部署。

F-02 协调 R1–R3 的方案与来源；本仓代表页实现、组合与后续跨环境补验统一归 E-02。有限产品采用由本大专题归口，首个 About 试点的共享包输入与采用判断继续在 [F-02.6](../features/visual-baseline-proposal.md#finite-product-adoption) 协调，产品实施与验收由 RadishX `docs/features/radishui-pilot.md` 维护；不另建平行专题或复制产品待办。本仓范例完成、临时消费和正式采用分别记录。

E-03 组件站 1.0 关键演进摘要（详细验收见[组件站 1.0](../features/component-site-1.md)与对应周志）：

- **2026-11-12 – 11-18**：外部试点暂停（About 采用保留为已闭环记录），启动 E-03 组件站 1.0，先做文档 / API / 用法深度，再按[家族组件需求盘点](../features/family-component-demand.md)扩展目录；增补机器可读契约（API / 行为归属 / `llms.txt`），仍不引入外部行为层。
- **2026-11-21 – 11-23**：行为归属与 a11y 声明入生成链路（106 示例、每示例主题/密度）；构建期 Shiki 代码高亮与 Playwright 交互断言入仓并进 CI；完成 P4 首项 Form、Drawer 底部方位与 P4-③ DescriptionList，统一组件页 1184 宽与右侧目录/窄屏抽屉并经 Safari / Firefox 定向复验；启动 P5（`#/changelog`、`#/icons`）。
- **2026-11-24 – 11-25**：完成组件站 1.0 验收审计、P5-③ 站点搜索（`#/search`）、P4-④ InputNumber、P4-⑤ Empty 与 P5-④ 全套双语文档；退役旧 `#/components` 单页参考并重定向到 `#/catalog`，完成 Safari / Firefox 键盘、焦点与英文复验，按口径完成组件站 1.0 内部收口（[E-03 收口](../features/component-site-1.md#closeout-2026-11-25)），随后追加 P4-⑥ Upload。
- **2026-11-29 – 12-03**：完成 P5-⑤ 组件状态双轨标注（`test:catalog` 源码扫描防漂移）与 Safari / Firefox 定向复验；完成 P5-⑥ `llms-en.txt` 双语互链；完成 P5-⑧ 模式层（`#/patterns` + 4 个组合场景示例）与 P5-⑦ [版本化文档评估](../features/versioned-docs.md)（暂不实施完整版本化，待第二次正式发行或外部旧版需求触发时采用 `next` + `latest stable` 双通道与发布时快照）。

<a id="engineering"></a>

## G：工程协作与交付

用户价值：组织成员能按共同流程贡献，稳定主线与设计产物可检查、审阅、部署和回滚。拥有仓库治理、验证、托管及未来发行；为其余专题提供工程支持，不创造产品业务依赖。

| 子专题 | 设计、实施进度与验收来源 | 协同 |
| --- | --- | --- |
| G-01 仓库与协作治理 | [仓库治理](../development/repository-governance.md#实施与验收) | 全部专题；协作规则和 ADR 为规范来源 |
| G-02 展示站托管 | [部署说明](../deployment/hosting.md) | E-01 / E-02；本地范例不自动部署，不承担组件包发布 |
| G-03 初始工程集成验收 | [初始化范围与历史验收](../features/bootstrap.md) | F-01、C-01、E-01；保留已完成基线身份 |

正式包发行在 P4 的前置决策成立后再形成子专题；2026-12-02 的[发行准备评估](../features/release-readiness.md)只提供渠道 / 包名 / 支持矩阵 / 门禁 / 回滚选项，不构成发行授权；同日所有者确认受限 registry（优先 GitHub Packages）、包名 `@radishintelligence/radish-ui-*`、首版 `26.12.1` 与保守支持矩阵；P4-B 已完成包名迁移 + ESM / 声明 / 样式构建 + tarball 消费者 smoke；P4-C 已交付 `release:check`、`release.yml` 与发布手册；2026-12-02 首版 `26.12.1` 已通过受限 GitHub Packages 发布，`next` / `latest` 与认证消费验收通过，`v26.12.1-release` tag 与 GitHub Release 已创建；后续发行仍需按任务授权。完成条件按当前交付载体判断：本地基线、真实 CI、远端规则和部署分别有结果，版本发布需另行满足许可、兼容与回滚要求。其他组织成员开始协作不代表服务端保护已自动开启。
