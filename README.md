# RadishUI

Radish 家族共享设计系统：集中维护视觉基础、通用组件与可运行的界面范例，让设计改进通过版本升级服务多个产品。

展示站将设计系统与 Workbench 放在一个 Web 入口。可从组件目录查阅双语 API，在 Theme Studio 和 Props Playground 试用主题与参数，通过模式页和综合演练场查看组合，再到资源库、文档和偏好页验证实际用法。Flutter 适配暂缓，边界见[规划文档](docs/planning/flutter-boundary.md)。

React 组件和语义 token 通过受限 GitHub Packages 发行。最近确认的版本为 [`26.12.3`](https://github.com/RadishIntelligence/RadishUI/releases/tag/v26.12.3-release)（当前处于 `MAINTENANCE` 长期维护线）。工作区文档反映最新代码，使用前核对消费方锁文件和对应发行说明。

[中文](apps/docs/public/llms.txt)与[英文](apps/docs/public/llms-en.txt)机器说明列出工作区版本、最近确认发行和各条目状态。[内部稳定](docs/features/component-quality.md)表示本站真实页面采用。[产品升级](docs/features/product-adoption.md)按具体版本、页面和回滚路径独立验证。另见[平台与验收边界](docs/architecture/overview.md#平台边界)和[当前规划](docs/planning/current.md)。

## 项目结构

```text
apps/docs/            React + Vite 组件目录、文档与展示
packages/tokens/      JSON token 来源与多格式产物（CSS / Tailwind v4 / DTCG / TS）
packages/react/       React 组件与样式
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

构建包含仓库与治理自测、复合组件纯逻辑与 WCAG 对比度单测（`test:react`）、工作面与交互调度测试、目录契约测试、token 与第三方声明核对、TypeScript 和 Vite 静态构建，输出为 `apps/docs/dist`。组件包产物用 `npm run build:packages` 构建，`npm run test:ssr` 在无 DOM 的 Node 24 环境下验证 71 项组件 SSR 烟雾与按模块 `'use client'` 边界，`npm run release:check` 与 `npm run pack:verify` 核对双包契约与 tarball。发行批次在干净工作区用 `npm run release:check -- --publish --expect-version <version>` 校验包契约。修改 token 后执行 `npm run tokens:generate`，调整运行时依赖后执行 `npm run notices:generate`。

## 协作与接入

- `dev` 为开发集成分支，`master` 为稳定主线；其他组织成员从最新远端 `dev` 建个人主题分支，通过 PR 合回 `dev`。所有者本人或明确授权的串行维护 AI 可直接在 `dev` 推进；日常开发提交默认保留在本地 `dev`，推送、PR Checks 与合并按所有者要求执行。
- 稳定晋级只在发版或所有者主动要求时通过 PR 进行，不做日常或频繁合并；优先 merge commit，主线合并后先回流 `dev`。PR 检查和 `master` Ruleset 已实际启用，验收事实与后续状态以当前规划和开发记录为准。
- 展示站直接消费本仓库的组件与 token，不另外实现演示组件。
- 根 workspace 与展示站包保留 `private: true`。React 与 tokens 包使用 `@radishintelligence/radish-ui-*`，通过受限 GitHub Packages 发行。
- 现阶段 React 工程使用 React 19；Ink 的 React 18 兼容留待专门验证。
- 产品业务、权限、接口、路由和领域状态由各产品维护。
- 原创组件、token、范例和文档采用 [RadishUI Source-Available License 1.0](LICENSE)。可研究和内部评估，产品接入与组件发行按单独授权执行。

## 文档与托管

[展示站](https://ui.radishx.com/) 由 `master` 自动部署。[生产记录](docs/deployment/hosting.md#production-evidence)绑定对应提交。工作区可能含发行后的页面改动，组件消费说明见 [React](packages/react/README.md) 与 [tokens](packages/tokens/README.md)。

[整体规划](docs/planning/roadmap.md) · [专题地图](docs/planning/topics.md) · [当前规划](docs/planning/current.md) · [文档索引](docs/README.md) · [架构](docs/architecture/overview.md) · [协作方式](docs/development/collaboration.md) · [仓库治理](docs/development/repository-governance.md) · [设计系统契约](docs/development/design-system.md) · [版本策略](docs/development/versioning.md) · [贡献指南](CONTRIBUTING.md) · [部署说明](docs/deployment/hosting.md)

仓库：[RadishIntelligence/RadishUI](https://github.com/RadishIntelligence/RadishUI)。展示站首选 Vercel，GitHub Pages 作为备选；RadishX 提供介绍与入口。具体执行与验证状态以当前规划和部署说明为准。
