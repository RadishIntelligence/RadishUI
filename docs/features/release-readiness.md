# P4 发行准备评估

状态：首版 `26.12.1` 于 2026-12-02 完成受限 GitHub Packages 发布。React 与 tokens 的 `next` 和 `latest` 均指向 `26.12.1`，认证消费验收已通过。[发行记录](../devlogs/2026-W49.md#26121-发行执行) · [首版发行说明](https://github.com/RadishIntelligence/RadishUI/releases/tag/v26.12.1-release)
归属：[G 工程协作与交付](../planning/topics.md#engineering)；正式发行子专题在包名、渠道与支持矩阵决策成立后另立，不在本页预建执行授权。

## 0. 已确认决策（2026-12-02）

| 决策 | 结果 | 影响 |
| --- | --- | --- |
| 分发渠道 | **受限 registry**（优先 GitHub Packages） | 不发布到公共 npm；消费者需配置 registry 认证；与 source-available 的授权产品模型一致 |
| 包名 | **`@radishintelligence/radish-ui-react` / `@radishintelligence/radish-ui-tokens`** | 需从 `@radish-ui/*` 迁移组件页导入、生成物、测试、`apps/docs` 依赖与当前文档；历史试点 / 开发记录保留旧名 |
| 首个公开版本 | **`26.12.1`**，tag `v26.12.1-release` | 与内部 `26.11.1` 区分；npm dist-tag 先 `next` 再 `latest`；版本提升在正式发行批次执行 |
| 支持矩阵 | **保守**：React 19 only、ESM、客户端组件、当前稳定 Chrome / Safari / Firefox | 不承诺 Next.js / RSC、CJS、React 18、SSR、实体设备与真实辅助技术 |

仍待确认：构建 / tokens CSS 接线细节、受限 registry 的具体主机与认证、发布审批 / provenance / token 方案、回滚细则；这些不改变上述渠道、包名、版本与矩阵。

## 1. 目标与非目标

- 目标：给出首个正式发行（P4）的可行方案、当前缺口、分阶段实施顺序、验收门禁与回滚口径，让所有者可以在明确成本与风险下决定。
- 非目标：本批不发布 npm、不改 `private` / `version` / 包导出、不创建 tag / Release、不新增依赖、不改产品仓、不切换产品采用。
- 依据：[整体规划 P4](../planning/roadmap.md)、[版本策略](../development/versioning.md)、[设计系统契约](../development/design-system.md#版本产品采用与回滚)、[根 LICENSE](../../LICENSE)、[架构边界](../architecture/overview.md)。

## 2. 当前状态盘点

> 以下盘点记录 2026-12-02 迁移前状态（`@radish-ui/*`）；同日 P4-B 已迁移到 `@radishintelligence/radish-ui-*` 并生成 dist 产物，进展见 4.3 与第 5 节。

| 项 | 现状 | 发行影响 |
| --- | --- | --- |
| `@radish-ui/react` | `private: true`；`exports` 直接指向 `src/index.ts` 与 `src/styles.css`；无 `files` / `types` / `main` / `license` / README；peer `react` / `react-dom` `^19.0.0`；依赖 `radix-ui@1.8.1`（MIT）与 `lucide-react@1.68.0`（ISC） | 当前是源码 workspace，不是可分发包；`npm pack` 只含 18 个 TS / CSS 文件，不含 LICENSE、README、类型或构建产物 |
| `@radish-ui/tokens` | `private: true`；`files` 含 `dist/tokens.css` 与 `src/tokens.json`；无 README / LICENSE / 构建脚本；CSS 由根 `tokens:generate` 生成并提交 | 产物可打包，但缺少许可 / 说明 / 发布脚本；`dist/tokens.css` 依赖根生成流程 |
| 根 workspace | `private: true`；版本 `26.11.1`；Node 24；所有包固定同一版本 | `check:repo` 校验日历版本与 lockfile；发行需要统一版本步骤 |
| 构建 | 展示站 Vite 构建；组件包没有库构建；`tsc` 仅 `--noEmit` | 需要新增 ESM 构建、声明文件、CSS 复制与包内容校验 |
| 消费证据 | About 试点消费 `83e4f0f` 的两份 tarball（TS 源码直发 + 旧 token 桥接），干净安装、构建与 Chrome / Safari / Firefox 回滚通过 | 有真实 tarball 消费经验，但没有 registry 安装、标准导出或正式支持矩阵 |
| 许可 | [RadishUI Source-Available License 1.0](../../LICENSE)：第 2 节允许学习 / 评估与授权产品使用；第 3 节要求对产品使用、发布、镜像或再分发（含独立包）取得事先书面许可 | 发布渠道与许可声明是首个决策；需要所有者明确授权发布范围 |
| 检查 | PR Checks：Repo Hygiene / Web Build / Candidate Quality；`npm run check` 不含交互断言（CI 的 Web Build 执行） | 缺 `npm pack` 内容检查、干净消费者 smoke、发布前版本 / 许可核对与发布工作流 |
| 文档 | 展示站 `ui.radishx.com`；内部版本 `26.11.1`；组件站 1.0 收口；无包 README、无公开发行说明、无版本化文档 | 发行需要包 README、安装 / 样式 / 字体 / 支持矩阵说明与发行记录 |
| 支持边界 | React 19.2.7 已验证；Chrome / Safari / Firefox 当前版本、1440 / 390 / 320+200%、明暗、强制颜色已验证；真实屏幕阅读器、Windows 高对比、实体设备、真实 200% 未覆盖；React 18、SSR / RSC、Flutter 未验证 | 支持矩阵必须保守，不能按“组件站通过”推断平台 / 版本支持 |

## 3. 缺口与风险

### 3.1 阻断项

1. **分发渠道与许可姿态（2026-12-02 已确认受限 registry）。** 公共 npm 不在首版路径；仍需确认 registry 主机（GitHub Packages 或自建）与消费者认证方式，并把 source-available 条款写入包 README。
2. **包产物不可直接发布。** `@radish-ui/react` 仍是 TS 源码直发，没有 `dist`、声明文件、`files`、README、LICENSE 或 `publishConfig`；`npm pack` 产物不含许可与类型。
3. **构建与导出方案未定。** ESM / CJS、声明文件、CSS 与 token 的导入方式、依赖与 peer 的边界、是否支持 Next.js / RSC 均未确认。当前组件页导入示例只写 `@radish-ui/react/styles.css`，但样式变量来自 `@radish-ui/tokens/tokens.css`，展示站是在 `apps/docs/src/main.tsx` 单独导入；外部消费者照组件页示例安装会缺 token 变量。
4. **发布门禁与自动化缺失。** 没有发布工作流、`npm pack` 内容检查、干净消费者 smoke、provenance / 2FA / 环境保护或发布审批人定义；`npm run check` 与 CI 也不覆盖打包与安装路径。

### 3.2 高优先风险

1. **回滚口径未定。** npm 的 72 小时 unpublish 限制、deprecate、补丁版本、tag / Release 与产品锁定的关系需要先写清楚，避免发行后才发现无法撤回。
2. **版本与文档未对齐。** 首个公开版本号、tag 格式、npm dist-tag、站点 `#/changelog` 与包版本的对应关系未定；版本切换 / 多版本文档仍是发行后事项。
3. **消费者兼容未复验。** About 试点消费的是源码直发 + 旧 token 桥接；正式 dist 的导出、类型、CSS 与 peer 安装面需要通过新的干净消费者验证，不能直接沿用试点结论。
4. **支持矩阵可能被过度解读。** 真实屏幕阅读器、Windows 高对比、实体设备与真实 200% 未覆盖；如果 README / npm 页面不写明，消费者容易把组件站证据当作全平台承诺。

### 3.3 中优先事项

1. 依赖声明：`radix-ui` / `lucide-react` 继续作为依赖，React 作为 peer；是否把 Radix / Lucide 改为 peer 需按消费者去重需求决定。
2. 字体：展示站使用 Fontsource；组件包只消费语义字体 token，不打包字体。发行说明需要告诉消费者如何提供 Inter / JetBrains 或回退栈。
3. 第三方声明：展示站声明由 `scripts/generate-notices.mjs` 生成；组件包需要决定是否在 `files` 中包含直接的第三方声明文件。
4. 治理：发布 tag / Release、`master` 晋级与 npm 发布仍是所有者动作，不能由普通开发提交自动触发；发布工作流需要与现有 Ruleset / 分支策略一致。

## 4. 方案选项与建议

### 4.1 分发渠道

| 选项 | 做法 | 优点 | 代价 |
| --- | --- | --- | --- |
| A 公共 npm | `publishConfig.access: public`，包名 `@radish-ui/*`，`license: SEE LICENSE IN LICENSE`，README 说明 source-available 条款 | 标准安装 / 升级 / 回滚体验；与组件页导入路径一致 | 需要所有者按 LICENSE 第 3 节明确授权公开发布；公开可见会带来支持与误用预期；npm scope `@radish-ui` 需先由所有者持有 |
| B 受限 registry | GitHub Packages 或私有 registry，仅授权产品可安装 | 与“授权产品使用”的许可模型最接近，暴露面小 | GitHub Packages 要求包 scope 与 GitHub 所有者一致，`@radish-ui/*` 需改名为 `@radishintelligence/radish-ui-*` 或另建 registry；消费者需要配置认证 |
| C 签名 tarball | 延续 About 试点：发布 tarball + SHA-256 / integrity 清单 | 无需 registry；与既有试点一致；包名可保持 `@radish-ui/*` | 手动分发、升级与审计成本高；没有标准 `npm install` 体验 |

**2026-12-02 决策：选 B 受限 registry（优先 GitHub Packages）**，不采用公共 npm 或首版 tarball。因此包名统一为 `@radishintelligence/radish-ui-*`，消费者通过 registry 认证安装；公共 npm 的 source-available 公开发布授权不再作为首版路径。受限 registry 的具体主机（GitHub Packages 或自建）与认证在阶段 3 前确认。

### 4.2 包名与 scope

**2026-12-02 决策：统一 `@radishintelligence/radish-ui-react` / `@radishintelligence/radish-ui-tokens`。** 迁移范围包括两个包的 `name`、`apps/docs` 依赖、全部源码导入、`generate-api` / `generate-llms` / `generate-code` 生成物、组件页导入示例、站点搜索 / 文档与测试；历史 About 试点与开发记录保留旧名，不重写历史。改名批次与构建批次可以同批或先后，另行确认；迁移前不删除旧名记录。

### 4.3 构建与导出

P4-B 已采用以下方案（不新增构建依赖）：

- **JS**：Vite library mode，入口 `packages/react/src/index.ts`，格式 ESM，external `react` / `react-dom` / `radix-ui` / `lucide-react`；输出 `dist/index.js`（51.09 kB / gzip 12.43 kB）。
- **类型**：新增 `tsconfig.build.json`（`declaration`、`emitDeclarationOnly`、`outDir dist`），输出 `dist/index.d.ts` 与各模块声明。
- **样式**：`packages/react/src/styles.css` 复制为 `dist/styles.css`；token CSS 仍由 `@radishintelligence/radish-ui-tokens` 提供。
- **token 接线**：已采用 `@radishintelligence/radish-ui-react/styles.css` 顶部 `@import '@radishintelligence/radish-ui-tokens/tokens.css';`，并把 `@radishintelligence/radish-ui-tokens` 加入组件包依赖，组件页单条 `styles.css` 导入即可工作；展示站移除重复的 tokens 导入，并用 Vite alias + tsconfig paths 在本地消费源码。
- **导出**：已采用 `"."` → `{ types, import }`；`"./styles.css"` → `"./dist/styles.css"`；`"./package.json"`；`sideEffects: ["**/*.css"]`；`files` 含 `dist`、`README.md`、`LICENSE`。第三方声明是否随包分发仍待确认。
- **包元数据**：已采用 `license: "SEE LICENSE IN LICENSE"`、`repository`、`homepage`、`bugs`、`publishConfig`（GitHub Packages）；包内已放 LICENSE 与 README。
- **ESM / CJS**：已确认首版 ESM-only，与当前源码、Vite 与 React 19 消费方式一致；CJS 不在首版承诺。
- **Next.js / RSC**：已确认首版“仅客户端组件”，不纳入 Next App Router / RSC；如后续支持，再在入口加 `"use client"` 并补消费验证。

### 4.4 支持矩阵（建议）

| 维度 | 首版建议 | 证据 / 边界 |
| --- | --- | --- |
| React | 19.x（peer `^19.0.0`） | 当前仓库与展示站验证；React 18 不支持、不验证 |
| 模块 | ESM + 现代 bundler | Vite / Webpack 5 / Rollup 类；不承诺 CJS |
| 运行时 | 客户端组件 | 未验证 SSR / RSC；如支持 Next 需另加 `"use client"` 与验证 |
| 浏览器 | 当前稳定版 Chrome / Safari / Firefox | 已验证 1440 / 390 / 320+200%、明暗、强制颜色；不承诺旧版 / IE |
| 移动端 | 响应式布局可用 | 实体设备、软键盘、IME 未验证 |
| 辅助技术 | 键盘 / 焦点 / ARIA / 强制颜色已验证 | 真实屏幕阅读器、Windows 高对比、真实 200% 未覆盖 |
| 字体 | 消费者提供 Inter / JetBrains 或回退 | 组件包不打包字体；展示站 Fontsource 仅站点使用 |
| Flutter | 不在首版 | Flutter 仍为预留目录 |

**2026-12-02 决策：维持本表保守矩阵**；Next.js / RSC、CJS 双入口、React 18 均不纳入首版。

### 4.5 版本、tag 与文档

- **决策：首个公开版本 `26.12.1`**（2026 年 12 月第 1 版），与内部 `26.11.1` 区分；tag `v26.12.1-release`；npm 先发 `next` dist-tag，干净消费者 smoke 通过后再把 `latest` 指向同一版本（不重复发布）。版本提升与 tag 在正式发行批次执行。
- 版本同步：根、`@radish-ui/react`、`@radish-ui/tokens`、`@radish-ui/docs` 与 `package-lock.json` 一起更新；`siteVersion` / `#/changelog` 增加公开发行条目；站点与包版本的关系写入 README。
- 包文档：每个包新增 README（安装、peer、tokens / styles 导入、主题、支持矩阵、许可、安全联系方式）；根 README 的“组件包尚未发布”在发行后更新。
- 版本化文档与版本切换仍按 [E-03 P5 后续项](component-site-1.md#p5-followups-2026-11-23) 在首个 tag 后评估，不在首版硬塞。

### 4.6 发布门禁与自动化（建议）

1. **本地 / CI 门禁**：`npm run check`、`npm run test:interaction`、`npm pack` 两份包并核对内容（LICENSE / README / 类型 / CSS / 无多余源码）、干净消费者安装与构建、版本 / tag / changelog 一致、许可声明与第三方声明核对。
2. **发布工作流**：手动 `workflow_dispatch`，GitHub Environment 保护并要求所有者审批；`permissions` 最小化。受限 registry 若用 GitHub Packages：发布任务需要 `packages: write`，使用 `GITHUB_TOKEN` 或受保护环境的 PAT；消费者 `.npmrc` 配置 `@radishintelligence:registry=https://npm.pkg.github.com` 与认证。npm provenance 是公共 npm 的能力，受限 registry 以 Environment 审批、包可见性与 token 范围控制代替，需在阶段 3 验证；不把 token 写入仓库或日志。
3. **发布顺序**：先 `next` → 安装 smoke → `latest` 提升 → Git tag `v26.12.1-release` → GitHub Release 与发行说明；tag / Release 与发布均由所有者确认，普通提交不自动触发。
4. **回滚**：优先 `npm deprecate` 当前问题版本并发布补丁；72 小时内且无依赖者时才考虑 unpublish，且需所有者确认；不重用版本号。产品侧按固定版本 / 锁文件回滚，站点按部署回滚，三者分开记录。

## 5. 分阶段计划（提案）

| 阶段 | 结果 | 启动条件 | 验收 |
| --- | --- | --- | --- |
| 0 决策 | 渠道、包名、首版版本、支持矩阵、构建导出、发布审批与回滚口径确认 | 所有者在本页确认 | 决策记录进入当前规划；未确认前不改包配置 |
| 1 构建与包产物 | ESM + 声明 + CSS / token 接线 + 包元数据 / README / LICENSE / 文件清单 | 阶段 0 完成 | `npm pack` 内容正确；`npm run check` / `build` 通过 |
| 2 消费验证 | 干净 Vite + React 19 消费者安装、导入、构建；按矩阵补 Next / SSR（如纳入）；About 或新授权产品复验与回滚 | 阶段 1 完成 | 安装 / 构建 / 交互 / 回滚证据；支持矩阵逐项有结论 |
| 3 门禁与自动化 | 发布前检查、`next` 发布流程、Environment 审批、provenance / token、回滚演练 | 阶段 2 完成并获发布授权 | dry-run / `next` 验证；所有者批准 |
| 4 正式发行 | 版本 `26.12.1`、tag `v26.12.1-release`、npm `latest`、GitHub Release、站点 changelog | 阶段 3 完成 | 发布后安装 smoke、registry 版本 / tag / 站点一致 |
| 5 发行后 | 支持版本、安全披露、补丁 / 弃用、版本化文档评估 | 首个正式 tag 后 | 按版本策略与设计系统契约维护 |

2026-12-02 进展：阶段 1（构建与包产物）已完成——包名迁移、ESM / 声明 / 样式构建、包元数据、`npm pack` 与消费者 smoke；阶段 2 的受限 registry 认证安装待 P4-C。

## 6. 待所有者决策

1. **分发渠道**：已确认受限 registry（优先 GitHub Packages），不采用公共 npm / 首版 tarball。
2. **包名**：已确认统一 `@radishintelligence/radish-ui-*`；P4-B 已完成迁移。
3. **首个公开版本**：已确认 `26.12.1` + `v26.12.1-release`，先 `next` 再 `latest`。
4. **支持矩阵**：已确认保守矩阵；Next / RSC、React 18、CJS 不纳入首版。
5. **构建导出**：已采用 Vite library mode + `tsc` 声明 + tokens CSS 由 `styles.css` 导入（P4-B 实现）。
6. **发布审批**：暂时沿用手动触发与所有者人工评审。`npm-release` 仅允许 `master` 分支上的运行，由所有者审批。工作流通过 `GITHUB_TOKEN` 发布到 GitHub Packages。
7. **回滚**：待确认 deprecate + 补丁优先、72 小时 unpublish 仅作例外。

## 7. 发行前安排（历史）

- P4-B 已完成的 1–5 项见第 0 节与 4.3；P4-C 已交付 `release:check`、`release.yml` 与操作手册（见第 8 节）；6–7 项仍需 registry 主机 / 认证 / Environment / 回滚确认。
- 下一步是 P4-C 执行：所有者配置 `npm-release` Environment、将工作流置于默认分支并授权；在受限 registry 认证安装 `next` 并验证消费与回滚；不执行正式发行。
- 本页不代表发行已经开始；`26.12.1` 发行批次的版本提升与两个包的 `private` 移除已在 2026-12-02 本地完成（未推送、未发布），tag / Release 未创建，发布工作流只在本地，尚未推送或 dispatch。

<a id="p4c-release-gates-2026-12-02"></a>

## 8. P4-C 发布门禁与操作手册（2026-12-02）

- 执行结果（2026-12-02）：`next` 发布、认证消费验收、`latest` 提升与 `v26.12.1-release` tag / Release 均已完成，见[发行记录](../devlogs/2026-W49.md#26121-发行执行)；以下门禁与步骤保留为操作流程。
- 发行环境仅允许 `master` 上的运行，由所有者 `laugh0608` 审批。仓库允许 Actions，发布和消费者检查分别使用仓库 `GITHUB_TOKEN` 的 `packages: write` 与 `packages: read`。
- 本批只交付门禁、手动发布工作流与操作手册；未执行 registry 认证安装、`next` 发布、tag / Release。当前 GH CLI 登录 token 的 scope 不含 `write:packages`，本机也没有 npm GitHub Packages 认证；实际发布需在 GitHub Actions 的 `npm-release` 环境由所有者触发。
- 2026-12-02 发行批次准备（本地）：版本提升到 `26.12.1`（四个 workspace 与 lockfile 同步），`@radishintelligence/radish-ui-react` / `-tokens` 移除 `private: true`（展示站包保持）；门禁 `npm run release:check -- --publish --expect-version 26.12.1` 在提交 `de99385` 的干净工作区通过（React 21 文件 / 31,141 B，tokens 5 文件 / 4,216 B）。未推送、未配置 `npm-release`、未认证 registry、未 dispatch、未发布，未创建 tag / Release。
- 本地门禁：
  - `npm run release:check`：构建 React 包、检查 tokens CSS、`npm pack --dry-run --json --ignore-scripts` 内容；校验包名 / 版本 / license / exports / types / files / `publishConfig` / `dist/index.js` 外部依赖 / styles 的 tokens 导入；发行前要求 `private: true`。
  - `npm run release:check -- --publish --expect-version 26.12.1`：发行批次门禁；要求 `private` 已移除、工作区干净、版本与 `--expect-version` 一致。
  - `npm run check`、`npm run test:interaction`、`npm run pack:verify`：与 PR 门禁相同的基线。
- 发布工作流：`.github/workflows/release.yml`，仅 `workflow_dispatch`；`npm-release` Environment 由所有者审批；输入 `version` / `dist_tag`（`next` / `latest`）/ `dry_run`（默认 `true`）。使用 `GITHUB_TOKEN`（`packages: write`）先发布 tokens，再发布 React。`latest` 入口要求双包的 `next` 已指向目标版本，并用 `npm dist-tag add` 提升原版本。正式运行后，独立的 `packages: read` job 在临时目录认证安装对应 dist-tag，校验包版本、类型、CSS、构建与消费者回滚。Git tag 和 GitHub Release 另行创建。`check-repo` 校验两项任务的合同。
- 发布顺序（发行批次）：
  1. 版本提升到 `26.12.1`，四个 workspace 版本 + lockfile 同步；移除两包 `private: true`；提交。
  2. `npm run release:check -- --publish --expect-version 26.12.1`、`npm run check`、`npm run test:interaction`。
  3. 推送 / 合并到 `master`（按停止线单独授权；工作流需在默认分支可见），在 Actions 手动 dispatch，先 `dry_run: true` 验证，再 `dry_run: false`、`dist_tag: next`。
  4. 等待 `next` 运行中的 `Registry Consumer` 成功。流水线使用仓库的 `GITHUB_TOKEN`；外部获授权的消费者配置 `@radishintelligence:registry=https://npm.pkg.github.com`，通过持有 `read:packages` 的 classic PAT 安装 `@radishintelligence/radish-ui-react@next`，并保留变更前的锁文件。
  5. 用相同版本、`dist_tag: latest` 和 `dry_run: false` 调度提升双包的 dist-tag。`Registry Consumer` 通过后，在发版提交上创建 `v26.12.1-release` tag 和 GitHub Release。
- 回滚：`npm deprecate` 问题版本 + 发布补丁；已有上一稳定版时，`npm dist-tag` 指回上一稳定版。首次采用前没有包版本可降级，消费者还原接入提交及锁文件并执行 `npm ci`。删除已发布版本须另行取得所有者授权，并核对 GitHub Packages 当时的删除条件。版本号不重用。
- 后续发行的推送、合并、Environment 配置、调度、tag 与 Release 均须按本次任务的具体授权执行。

## 9. 证据与引用

- 版本与 tag 规则：[版本策略](../development/versioning.md)。
- 采用、升级与回滚：[设计系统契约](../development/design-system.md#版本产品采用与回滚)。
- 许可：[根 LICENSE](../../LICENSE)；第三方依赖与声明：[依赖说明](../development/third-party-dependencies.md)。
- About 试点的 tarball 消费与回滚：[F-02.6](visual-baseline-proposal.md#finite-product-adoption)。
- 组件站与支持边界：[组件站 1.0 收口](component-site-1.md#closeout-2026-11-25)、[跨端记录](component-site-1.md#cross-browser-status-upload-2026-11-29)。
- 仓库治理与 PR Checks：[仓库治理](../development/repository-governance.md)。
