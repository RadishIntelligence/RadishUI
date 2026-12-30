---
maintenance: living
---

# G-04 受限组件包发行手册

本手册归属 [G 工程协作与交付](../planning/topics.md#engineering)，适用于 [P4](../planning/roadmap.md#阶段与完成条件) 的每次受限发行。目标是让获授权的消费者从 GitHub Packages 获取同一版本的 React 和 tokens，并能恢复到采用前的状态。首版决策与迁移背景见[首次发行准备评估](release-readiness.md)。

## 范围与授权

- 发行前按[根 LICENSE](../../LICENSE)核对书面许可、适用包与分发范围，检查[第三方声明](../development/third-party-dependencies.md)。产品接入遵循[设计系统契约](../development/design-system.md#版本产品采用与回滚)，各产品自行决定升级。
- 按[协作规范](../development/collaboration.md#操作与授权)核对当次授权。安装依赖、提交、推送、PR 与合并、远端配置、手动调度、发包、调整 dist-tag、创建 Git tag 和 GitHub Release 均须在授权范围内。批准主线合并不含发包。运行本地检查不会授权任何远端动作。
- 记录本次目标版本、候选提交、变更与兼容影响、已验证环境、上一个可用版本和回滚方式。进入发布前核对两包已有版本及各自的 `next`、`latest` 指向，保留变更前的值。发现同版本已存在时先查明是否有未完成的发行。

## 交付与支持范围

两个包的 `publishConfig` 均为 `https://npm.pkg.github.com` 和 `restricted`。根 workspace 与展示站保留 `private: true`，两个发行包均不得设为 `private: true`。

| 交付物 | 核对内容 |
| --- | --- |
| [@radishintelligence/radish-ui-tokens](../../packages/tokens/package.json) | F-01 的 JSON 来源与 5 份生成产物（含 224 组 WCAG 2.1 对比度校验），消费入口为 `.`（JS/TS 常量）、`./tokens.css`、`./tailwind.css`、`./dtcg.json` 与 `./json` |
| [@radishintelligence/radish-ui-react](../../packages/react/package.json) | C-02 的按模块 ESM（含客户端模块 `'use client'` 边界）、类型声明与 `@layer radish` 样式 `./styles.css`。样式引入 tokens CSS，依赖固定到同一版本的 tokens。React 和 React DOM 为 `^19.0.0` peer |

面向 React 19 客户端和支持 ESM 的现代构建工具。字体由消费者提供或使用回退。Chrome、Firefox、Safari 按本批实际环境和测试范围记录。本仓已通过 Node `renderToString` 烟雾门禁（`npm run test:ssr`），但 React 18、CJS、完整框架级 SSR / RSC 水合流式渲染（如 Next.js App Router）与 Flutter 不在此发行承诺内。浏览器原生 200% 页面缩放、真实屏幕阅读器、Windows 高对比和实体移动设备的证据边界见[平台边界](../architecture/overview.md#平台边界)。

## 本地候选与验证

1. 按[版本策略](../development/versioning.md)确认 `<version>`，格式为 `YY.M.RELEASE`，不含 `v`。同步根、展示站、React 和 tokens 的 `package.json`、React 对 tokens 的精确依赖及根 `package-lock.json`。核对两包 README、LICENSE、导出与兼容说明。首版的改名和移除私有标记无需重复。
2. 候选提版时更新[变更记录](../../apps/docs/src/changelog.ts)及受影响的产物，运行 `npm run llms:generate` 和 `npm run search:generate`。[双语说明](../../scripts/generate-llms.mjs)的工作区版本来自根清单，正式发行仍使用[最近确认版本](../../apps/docs/src/site-version.ts)。候选阶段保留原发行链接。
3. 使用仓库指定的 Node 24 和已就绪的依赖，在根目录执行下列本地验证。按本批影响补充[视觉、交互与兼容验证](../development/design-system.md#验收与证据)，记录失败及未覆盖项。

```bash
npm run build
npm run test:interaction
npm run pack:verify
npm run release:check
```

根构建包含 `npm run check` 和站点构建。交互断言使用预装 Chrome。在 macOS 上按[交互测试运行与排查](../development/repository-governance.md#interaction-runs)确认无参运行的五组结果覆盖完整清单。Linux 发行工作流另验单次全量运行。

打包核对两份 dry-run 清单。[发行检查器](../../scripts/check-release.mjs)另核对版本、私有标记、包内容、声明、样式接线及产物依赖。详见[验证入口与 CI](../development/repository-governance.md#验证入口与-ci)。

在已获准提交的干净候选上，将占位符替换为确认的目标版本，运行 `npm run release:check -- --publish --expect-version <version>`。该模式额外要求干净工作区及指定版本匹配。两种模式都只在本地检查。

## 晋级和发行顺序

1. 按[稳定主线晋级与回流](../development/repository-governance.md#稳定主线晋级与回流)核对 PR 目标、最新候选检查和完整 head SHA。合并后记录实际 `master` 提交，核对回流及 [Vercel 生产部署](../deployment/hosting.md#production-evidence)。站点直接构建 workspace 源码，可能先于包发行上线。
2. 逐次核对 [Release 工作流](../../.github/workflows/release.yml)的运行提交与发行提交一致，输入同一 `version`。工作流仅由 `workflow_dispatch` 触发。`Publish` 使用 `npm-release` 环境与 `GITHUB_TOKEN` 的 `packages: write`。仅允许 `master`、由所有者审批是[环境配置](../devlogs/2026-W49.md#26121-发行执行)，调度时需确认其仍然生效。
3. 按下表依次运行。每次 `Publish` 都先执行 `npm ci`、`npm run check`、`npm run test:interaction` 及带目标版本的 `release:check -- --publish`。任一阶段未达到出口条件时，停止推进并核对实际写入。

| 顺序 | `dist_tag` | `dry_run` | 行为与出口 |
| --- | --- | --- | --- |
| 预演 | `next` | `true`（默认） | 先 tokens 后 React 模拟发布。两包通过，未写入 registry，跳过消费者任务 |
| 发布 | `next` | `false` | 先 tokens 后 React 发布新版本。核对两包 `next`，等待独立的 `Registry Consumer` 通过 |
| 提升 | `latest` | `false` | 工作流先核对两包 `next` 均为目标版本，再依次将 `latest` 指向同一版本。核对两包标签，等待第二次 `Registry Consumer` 通过 |

`latest` 只调整标签。工作流会读取两包的 `next`，不会核对上一次消费者任务的结果，执行者应在提升前检查对应运行记录。

## 消费验收与发行记录

非预演的 `Publish` 成功后，[消费者检查](../../scripts/check-registry-consumer.mjs)在独立任务中以 `packages: read` 创建临时 React 项目，按目标 dist-tag 安装 React 组件包。它检查锁文件中 React 组件包与传递依赖 tokens 的版本及 registry 来源，编译 `Button` / `ButtonProps` 并构建，确认 CSS 含按钮规则与 token 变量。随后恢复接入前的源码、清单和锁文件，用 `npm ci` 重建，检查共享依赖与样式均已移除。

该检查覆盖临时项目的安装与撤销。tokens 通过精确依赖解析，其 dist-tag 仍需单独核对。真实产品按固定版本、真实页面和原有锁文件另验升级与回滚。外部获授权的消费者需配置 `@radishintelligence:registry=https://npm.pkg.github.com` 和有效读取权限，见 [React 接入说明](../../packages/react/README.md)。不得将凭据写入仓库、示例或日志。

双包及两次消费验收通过后，在相应授权范围内为实际发行提交创建 `v<version>-release` Git tag 和 GitHub Release。工作流不创建这两项。核对 tag 指向与发行说明，复核站点中英发行入口、包说明与[文档通道](versioned-docs.md#现行决议)。文档 `next` 表示工作区内容，registry 的 `next` 表示包分发标签。

确认双包、消费、Git tag 与 GitHub Release 后，再更新 `siteVersion` 及[中英交互测试](../../tests/interaction.spec.mjs)的发行断言。同步版本策略与发行记录，重新运行 `npm run llms:generate`、`npm run build`、`npm run test:interaction`。核对展示站和机器说明的稳定链接，记录本地修订与生产实际生效时间。此步不自动触发新一轮部署。

周志分别登记 PR 与合并提交、预演和两次正式运行、两包版本与标签、消费及回滚结果、Git tag、Release、生产部署和未完成项。可追溯示例见[首版发行](../devlogs/2026-W49.md#26121-发行执行)与[第二版发行](../devlogs/2026-W52.md#26122-正式发行pr-10-合并master-回灌-dev-与显式授权合并条款同步)。

## 失败与恢复

| 情形 | 处理与复核 |
| --- | --- |
| 验证失败、授权不足或提交变化 | 暂停受影响的步骤，保留诊断，修正后按实际候选重新验证。未核实的结果保持待验 |
| 仅一个包发布成功，或标签只更新了一部分 | 两包操作按顺序写入。先核对每个包的版本与标签，保留成功项证据，避免整批重复发布。按授权修复缺项或恢复原标签，内容变更使用新版本 |
| 消费验收失败 | 暂停提升或签发 Release。区分认证、解析、类型、样式、构建与回滚错误。修复后复验受影响的消费者。故障版本按授权评估弃用与补丁，必要时将两包标签恢复至已验证的值并复核 |
| tag、Release 或站点记录不一致 | 对照实际发行提交和成功运行记录校正缺项。已发布版本号不重用，禁止改写共享历史。删除包版本须另获授权并核对当时的 registry 条件 |
| 产品或站点需要恢复 | 产品恢复变更前的清单、锁文件和使用代码，复验构建与关键路径。站点按相应部署记录独立恢复。调整 registry 标签不会替换产品已经锁定的版本 |
