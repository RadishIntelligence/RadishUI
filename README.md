# RadishUI

Radish 家族共享设计系统：集中维护视觉基础、通用组件与可运行的界面范例，让设计改进通过版本升级服务多个产品。

RadishUI 展示站是设计系统与演示工作台的统一 Web 入口，包含 Bento 实景首页、全站浮动 Theme Studio、站点搜索、视觉基础、70 条目可视缩略图组件目录、交互式 Props Playground、企业级综合演练场、模式目录、图标参考、变更记录、平台与接入，以及资源库、文档与偏好设置三页 Workbench 演示工作台。本地 `dev` 现已覆盖 **70 个目录条目**（56 个组件与 14 个页面/全局原语；按站内真实页面采用诚实分为 49 内部稳定 / 21 预览），后续顺位见[当前规划](docs/planning/current.md)。Flutter 暂为预留目录。

React 组件和语义 token 已通过受限 GitHub Packages 发布至 **`26.12.2`**（`latest` 与 `next` 均指向该版本）。认证、安装与支持范围见 [RadishUI 26.12.2 发行说明](https://github.com/RadishIntelligence/RadishUI/releases/tag/v26.12.2-release)。

组件站 1.0（P0–P5）已于 2026-11-25 内部收口；2026-12-19 至 2026-12-26 期间，在零新增运行依赖前提下（内置 29 个基础 UI SVG 图标与纯原生 `Intl` 日期引擎）陆续完成 [F-04 框架级演进（M1–M3）](docs/features/v2-framework-evolution.md)、[F-05 Antd 级高标准组件库建设（Phase 1–6）](docs/features/antd-parity-roadmap.md)、8 项高频组件采用深化（49 内部稳定 / 21 预览）、活跃源码体量超标清零、模式库（6 项）与 Props Playground（32 项）扩展、Node 24 纯逻辑单测门禁（`test:react` 15/15）与 21 项预览组件无障碍/键盘打磨，并完成 Chrome（59/59）、Firefox 159.0.1 与 Safari 27.3 跨端验证及真实 200% 整页缩放实测；2026-12-26 已通过 PR #10 合入 `master`、完成 Vercel 生产部署并发布受限包 `26.12.2`（`v26.12.2-release`）。外部采用、Flutter 与后续发行仍按任务另行确认。

## 项目结构

```text
apps/docs/            React + Vite 组件目录、文档与展示
packages/tokens/      JSON token 来源与生成的 CSS
packages/react/       React 组件与样式
packages/flutter/     Flutter 接入边界，尚无可运行包
scripts/              仓库、模型、token 与第三方声明检查
docs/                 规划、架构、协作、部署与开发记录
```

## 本地开发

使用 Node.js 24；在仓库根目录执行：

```bash
npm ci
npm run dev
```

展示站默认使用 `http://127.0.0.1:4510`。验证与构建：

```bash
npm run build
```

构建包含仓库与治理自测、复合组件纯逻辑单测（`test:react`）、工作面模型测试、目录契约测试、token 与第三方声明核对、TypeScript 和 Vite 静态构建，输出为 `apps/docs/dist`。组件包产物用 `npm run build:packages` 构建。`npm run pack:verify` 检查两份 tarball。发行批次在干净工作区用 `npm run release:check -- --publish --expect-version <version>` 校验包契约。修改 token 后执行 `npm run tokens:generate`，调整运行时依赖后执行 `npm run notices:generate`。

## 协作与接入

- `dev` 为开发集成分支，`master` 为稳定主线；其他组织成员从最新远端 `dev` 建个人主题分支，通过 PR 合回 `dev`。所有者本人或明确授权的串行维护 AI 可直接在 `dev` 推进；日常开发提交默认保留在本地 `dev`，推送、PR Checks 与合并按所有者要求执行。
- 稳定晋级只在发版或所有者主动要求时通过 PR 进行，不做日常或频繁合并；优先 merge commit，主线合并后先回流 `dev`。PR 检查和 `master` Ruleset 已实际启用，验收事实与后续状态以当前规划和开发记录为准。
- 展示站直接消费本仓库的组件与 token，不另外实现演示组件。
- 根 workspace 与展示站包保留 `private: true`。React 与 tokens 包使用 `@radishintelligence/radish-ui-*`，通过受限 GitHub Packages 发行。
- 现阶段 React 工程使用 React 19；Ink 的 React 18 兼容留待专门验证。
- 产品业务、权限、接口、路由和领域状态由各产品维护。
- 原创组件、token、范例和文档采用 [RadishUI Source-Available License 1.0](LICENSE)。可研究和内部评估，产品接入与组件发行按单独授权执行。

## 文档与托管

在线工程预览 [ui.radishx.com](https://ui.radishx.com/) 由 `master` 自动部署。生产版本与核验见[部署说明](docs/deployment/hosting.md#2026-11-08-单一-web-入口晋级)，页面实现与验收见[三代表页专题](docs/features/workbench-preview.md)。

[整体规划](docs/planning/roadmap.md) · [专题地图](docs/planning/topics.md) · [当前规划](docs/planning/current.md) · [文档索引](docs/README.md) · [架构](docs/architecture/overview.md) · [协作方式](docs/development/collaboration.md) · [仓库治理](docs/development/repository-governance.md) · [设计系统契约](docs/development/design-system.md) · [版本策略](docs/development/versioning.md) · [贡献指南](CONTRIBUTING.md) · [部署说明](docs/deployment/hosting.md)

仓库：[RadishIntelligence/RadishUI](https://github.com/RadishIntelligence/RadishUI)。展示站首选 Vercel，GitHub Pages 作为备选；RadishX 提供介绍与入口。具体执行与验证状态以当前规划和部署说明为准。
