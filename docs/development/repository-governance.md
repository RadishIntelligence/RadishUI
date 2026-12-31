---
maintenance: normative
---

# 仓库、Git 与自动化治理

本规范实施 [ADR 0001](../adr/0001-branch-and-pr-governance.md)。仓库文件声明目标政策，[历史验收](#实施与验收)记录执行当时的配置。服务端强制范围以 GitHub 实际生效规则为准。

## 基础文件

| 文件 | 职责 |
| --- | --- |
| `AGENTS.md` / `CLAUDE.md` | 协作入口与任务路由（`AGENTS.md` 为唯一编辑源，`CLAUDE.md` 为 `@AGENTS.md` 指针） |
| `CONTRIBUTING.md`、`CODE_OF_CONDUCT.md`、`SECURITY.md` | 贡献、行为、安全报告边界 |
| `.editorconfig` / `.gitattributes` | UTF-8、LF、末尾换行；二进制与 Pencil 不做文本合并 |
| `.radish-assets/`、`.radish-size/`、`.radish-layout/` | 二进制资产、单文件体量与目录结构共享门禁（对齐家族 `layout-policy/v1`） |
| `.gitignore` | 本地 IDE、凭据、缓存、构建与验证输出；保留 token CSS 产物例外 |
| `.github/ISSUE_TEMPLATE/` 与 PR 模板 | 复现、变更提案、兼容与验证、回流责任 |
| `.github/workflows/pr-check.yml` | 现有工程能力的 PR 检查 |
| `.github/workflows/release.yml` | 独立手动调度的受限包发行和认证消费检查 |
| `.github/rulesets/` 与 `.github/repository-settings.json` | 可审阅的远端目标模板，均不自动生效 |

[根 LICENSE](../../LICENSE)适用于有权授权的 RadishUI 原创内容。产品接入、再分发和独立组件包发行需单独授权。字体、图标、截图及第三方和兄弟项目资产保留各自许可。版本规则见[版本策略](versioning.md)。

## Git 与 PR 闭环

`master` 是默认稳定主线，`dev` 是共享开发集成分支。其他组织成员从最新 `origin/dev` 建个人主题分支，通过 PR 合回 `dev`；只有萝卜SAMA本人或明确授权执行同一串行维护任务的 AI 可直接在 `dev` 维护。GitHub 默认 PR 目标可能是 `master`，发起时必须核对。暂存、提交和推送只包含本次任务的精确路径；提交使用当前用户身份和 [Conventional Commits](../../CONTRIBUTING.md#提交信息)。不 amend 既有共享提交，不改全局 Git 配置。

### 组织成员的分支流程

取得仓库协作权限后，先检查本地工作区并获取最新共享基线。成员将示例中的 `feature/member-button` 替换为实际成员和任务名。AI 创建隔离分支统一使用 `agent/<topic>`。执行远端动作仍需对应授权。

```bash
git fetch origin
git switch --no-track -c feature/member-button origin/dev
# 完成范围内改动和本地验证后提交
git push -u origin feature/member-button
```

从 **最新远端 `dev`** 建分支，不从 `master`、过期本地 `dev` 或另一成员的未合并分支起步。完成后创建 `feature/member-button → dev` PR，不直接 push 工作提交到共享 `dev`，也不在本地自行合并后推送 `dev` 绕过 PR。

若开发期间 `dev` 前进，合并前重新 `git fetch origin`，在自己的主题分支使用 `git merge origin/dev` 同步，解决冲突后补匹配验证再推送。不得为同步改写共享分支历史。PR 说明起点 SHA、同步情况、影响与证据。其他成员即使获得批准也不能自行合并。合入 `dev` 不直接晋级 `master`。

服务端限制 `dev/master` 的更新主体为仅含所有者的 `radishui-maintainers` 团队。普通成员获授本仓库 `Write`，可创建和推送自己的主题分支；不能直接更新或合并到两个共享分支。新成员须单独授予仓库写权限，不扩大组织默认权限。仓库级规则不能阻止组织所有者或有规则管理权限的人修改规则，因此不向普通贡献者授予 `Admin` 或自定义规则管理权限。

从“最新 dev”起步由贡献规范、起点 SHA 与合并前同步共同检查，普通分支保护不能证明本地建分支来源。`dev` 保留所有者直推，因此不配置会阻断该路径的 required checks。成员 PR 照常运行 CI，检查成功和会话解决属于所有者的合并责任。

### 稳定主线晋级与回流

`dev` / `master` 的 PR 默认由萝卜SAMA审阅并合并。合并前须核对目标、范围和完整 head SHA，确认最新候选的 `Candidate Quality` 成功且审阅会话已解决。仅在满足以上条件并获萝卜SAMA针对该具体 PR 的当次明确合并授权后，AI 才可使用所有者账号代为合并。候选变化后重新核对，旧候选的检查结果不能沿用。创建 PR、合并与回流推送的授权范围分别判断。

`dev` → `master` 的晋级只在发版或所有者主动要求时发起，不做日常或频繁合并；AI 协作者默认不推送、不运行 PR Checks、不发起或合并 PR，这些动作只在所有者主动要求或发版任务中按具体授权执行。

稳定 PR 应说明共享 API、token、默认视觉与跨平台影响，实际验证、未验证面、风险和回滚；目标为 `master` 时还应说明 Vercel 自动部署影响及回流负责人。优先使用 merge commit；rebase merge 后仍以普通 merge 回流，不能改写共享历史。

满足上述条件且 GitHub 仅因 `master` 的 `Restrict updates` 阻止合并时，所有者可通过网页使用维护者团队的 PR bypass。获准代合并时，命令行可用 `gh pr merge <PR> --admin --merge --match-head-commit <已审阅的完整 head SHA>` 请求同一权限。独立的 `master` 质量规则无绕过者。PR #6 已验证网页路径，[PR #10 记录](../devlogs/2026-W52.md#26122-正式发行pr-10-合并master-回灌-dev-与显式授权合并条款同步)可追溯当次授权、完整 head SHA 与合并提交。[GitHub CLI 手册](https://cli.github.com/manual/gh_pr_merge)

主线合并后的操作示例（执行 push 前须已有对应授权，且工作区需允许安全切换）：

```bash
git fetch origin
git switch dev
git merge --ff-only origin/dev
git merge --ff-only origin/master
git push origin dev
git fetch origin
git merge-base --is-ancestor origin/master origin/dev
git rev-list --left-right --count origin/master...origin/dev
```

若第二次快进因 rebase merge 或并发开发失败，先检查分叉与范围，再使用 `git merge origin/master`，解决冲突并运行匹配验证后推送。禁止用 reset 或 force push 伪造同步。回流完成要求祖先检查成功、计数左侧为 `0`；紧接阶段晋级且无新增开发时预期为 `0 0`。远端已包含本地主线后才进入下一轮开发；本地成功不能代替远端核对。

## 验证入口与 CI

仅改文档时，提交前至少运行 `npm run check:repo` 和 `npm run test:repo`。检查器按[文档编写标准](../STANDARDS.md)核对本地链接和结构。仍需人工复核内容时效、证据资格与判断依据。涉及生成物、实现或视觉时按影响增加相应验证。

| 入口 | 覆盖 |
| --- | --- |
| `npm run check:repo` | 必需文件、根入口、文本和 JSON、文档元数据、路径与章节、表格列数、专题归属与调度入口、版本和治理配置契约、工作区与暂存区 diff 空白 |
| `npm run check:repo -- --base-ref <base-sha> --head-ref <head-sha>` | 在仓库检查上追加 PR 差异与真实提交信息检查，base 无效则失败 |
| `npm run test:repo` | 治理检查器的正常与拒绝用例 |
| `npm run test:react` | Node 24 运行日期时间、树、颜色、数据表、级联、动态列表、穿梭框纯逻辑及 Token WCAG 对比度拦截测试，浏览器交互另验 |
| `npm run test:ssr` | 构建 React 组件包并在无 DOM 的 Node 24 环境下对全部 71 项组件执行 `renderToString` 烟雾渲染及按模块 `'use client'` 边界校验 |
| `npm run test:workbench` | 本地数据校验、资源筛选、分页边界、文档标题解析、路由、组件 AI 上下文 Markdown 生成与站点搜索索引，以及[交互测试调度](../../scripts/run-interaction.test.mjs)与[视觉像素比对内核](../../scripts/visual-diff.test.mjs)测试。不启动真实 Chrome |
| `npm run test:catalog` | 组件目录、站内页面导入与组件状态、模式组合、双语 API 和行为、示例、高亮及双语 llms 逐项状态、工作区提版与确认发行分离、生成物漂移 |
| `npm run check:tokens` | `tokens.json` 与 5 份 `dist/` 产物（CSS、Tailwind v4 `@theme`、W3C DTCG JSON、JS/TS 常量）一致性及 224 组 WCAG 2.1 对比度校验 |
| `npm run check:search` | 站点搜索生成物与组件目录、模式、图标参考、变更记录及页面清单一致 |
| `npm run check:notices` | lockfile、安装包许可文本与展示站第三方声明一致性 |
| `npm run type-check` | React、展示站、Vite 配置类型 |
| `npm run test:interaction` | 构建站点后用已安装的 Google Chrome 遍历组件目录详情页，检查结构、高亮、溢出及代表交互的键盘、焦点、ARIA、强制颜色、搜索、分页与模式等行为。见[运行与排查](#interaction-runs) |
| `npm run visual:baseline` / `npm run visual:compare` | 本机零新增依赖采集或像素比对 6 个代表页 × 明暗 × 桌面/窄屏（24 份标本），输出 `output/visual/` 下的 `summary.json` 与离线 `report.html`（不纳入版本库） |
| `npm run build` | 根 `npm run check`（含 `check:search`）及展示站静态构建，交互、打包与发行检查单独执行 |
| `npm run build:packages` | 构建 `@radishintelligence/radish-ui-react` 的按模块 ESM、类型声明与 `@layer radish` 样式产物 |
| `npm run pack:verify` | 构建并检查两份 `npm pack` 内容（dry-run，不发布） |
| `npm run release:check` | 构建 React 包、运行 `ssr-smoke.test.mjs` 与 `check:tokens`，并检查两份包的 tarball 内容、导出、元数据、`@layer radish` 与按模块外部依赖。根和展示站必须为 `private: true`，React 和 tokens 均不得为 `private: true` |
| `npm run release:check -- --publish --expect-version <version>` | 沿用上述包约束，另要求工作区干净、指定目标版本并匹配。两种模式都只做本地检查 |

`PR Checks` 对 `dev` / `master` 的 PR 和手动调度生效，不监听普通 push / tag，不以 paths 过滤跳过文档 PR。PR 默认检出 GitHub 的合并候选，构建目标分支与本次改动的组合；提交信息检查单独使用真实 base / head SHA，排除 GitHub 临时合并提交。`Release` 工作流只手动触发，使用 `npm-release` Environment 与 `GITHUB_TOKEN` 的 `packages: write`；合同由 `check-repo` 校验，实际 dispatch、发布、tag 与 Release 另需所有者授权。

- **Repo Hygiene** 运行仓库检查、`test:repo` 与目录结构审计（`bash .radish-layout/check.sh --audit`），无需 npm 第三方依赖。PR 事件还按真实 base / head 检查二进制资产、单文件体量和提交区间。手动调度不执行区间检查。
- **Web Build** 使用 Node 24，`npm ci` 后依次执行 `test:react`、`test:workbench`、`test:catalog`、`check:tokens`、`check:search`、`check:notices`、`type-check`、`release:check`、展示站 workspace 构建及 `test:interaction`。浏览器使用 runner 已安装的 Google Chrome（Playwright `channel: chrome`）。远端结果按候选和实际运行记录核对。
- `Candidate Quality`：以 `if: always()` 汇总，所有组件必须为 `success`。required context 只绑定它，新增真实组件时同步聚合依赖与检查器。

2026-11-08 所有者核准三个设计历史提交的标题例外。检查器仅按 Git 提供的完整 SHA 识别下列记录，提交区间的空白检查及其他提交的标题检查照常执行。

- `c6eba89d20e40f45fa4525da1f104b6d395232ea`
- `98d1550b0867bedbc31a1e8bf4c2b7700b3d7ef1`
- `6cca1300e38b9adc690c9148e82379dc87db1a6d`

`PR Checks` 使用 `contents: read`、不持久化 checkout 凭据、固定 GitHub 官方 Actions 的完整 SHA，不使用 `pull_request_target` 执行 PR 代码，不读取发布凭据或执行部署。依赖安装仅发生在配置的临时 CI runner。本地安装仍遵循协作授权。Actions 来源见[Rulesets 说明](../../.github/rulesets/README.md#来源与官方参考)。

CI 不进行人工视觉批准，也不验证 Flutter、React 18、真实产品接入或生产站点；交互断言只覆盖已登记的代表性行为，不替代人工视觉批准与真实产品采用。视觉与交互验收遵循[设计系统契约](design-system.md)。

<a id="interaction-runs"></a>

### Chrome 交互测试的运行与排查

在仓库根目录运行 `npm run test:interaction`。[Playwright 配置](../../playwright.config.mjs)使用预装的无头 Chrome 和 `127.0.0.1:4510`。macOS 与 CI 不复用已有服务。端口被占用时，先核对占用者，只停止自己启动的预览。

| 调用方式 | 执行与验收范围 |
| --- | --- |
| macOS 无参 | [运行脚本](../../scripts/run-interaction.mjs)构建一次，收集完整清单，按用例分成五组。各组独立启动预览和浏览器，前一组成功退出后才启动下一组。`--fully-parallel` 用于按用例分片，实际每组只有一个 worker |
| 显式传参 | 参数交给一次 Playwright 调用，不自动分组。`npm run test:interaction -- --list` 仅列清单，跳过构建。`npm run test:interaction -- --grep 搜索` 只验证匹配用例。手动指定 `--shard` 只运行指定分片 |
| Linux CI 无参 | PR 与发行工作流均执行一次完整套件，默认单 worker、零重试，不启用 macOS 的首错停止策略。以对应候选的实际运行结果为准 |

macOS [启动策略](../../scripts/interaction-policy.mjs)要求单 worker、零重试、首错停止，显式传参也须满足。自动分组遇到首个失败、进程异常退出或覆盖校验失败即停止，未执行的用例保持待验。

**核对覆盖。** macOS 自动分组在 `output/interaction/<run>/` 保存本轮报告。`manifest.json` 记录完整清单，`group-1.json` 至 `group-5.json` 记录各组计划和执行结果，`summary.json` 汇总状态与进度。脚本按 Playwright 测试 ID 逐项核对，要求清单非空、每项恰好通过一次且无清单外用例。漏项、重复、跳过、失败或重试均不能通过。记录结果时注明五组独立运行。

**按发生阶段排查。** 先看命令退出状态与汇总，再查首个失败组的 `results` 与中断时可能仍在执行的 `active`。用测试 ID 查清单中的文件与行列，结合 `failure` 分类和 `lastStep` 定位最后记录的步骤。提前中止可能没有完整报告。

[报告器](../../scripts/interaction-reporter.mjs)仅提取浏览器进程日志中白名单允许的字段。对照 `browsers` 中的进程退出码和信号、`connection` 中的连接、开始清理与断开时间。字段缺失时保留未知，清理开始后的正常断开也会产生事件。

- **启动前或注册时失败。** macOS 沙盒可能拒绝 Chrome 访问 LaunchServices 或 WindowServer。检测到 `CODEX_SANDBOX=seatbelt` 时，入口在构建前停止，直接加载项目配置也会拒绝。请在获准启动浏览器的宿主环境执行，保留沙盒限制。
- **连接成功后意外断开。** macOS 后台任务管理（BTM）可能在后台复查时终止长时间运行的浏览器。核对断开与清理的先后、退出信号和已有的同次系统证据。仅凭页面关闭、信号或耗时无法认定 BTM。通过的分组耗时达到 25 秒会提示复核，可从组内耗时最长的用例查起。提醒不改变通过结果，也不代表系统超时阈值。
- **断言失败。** 对照失败步骤与组件合同，复现并修复后重新运行完整套件。分别保留首次失败和复验结果。排查不修改系统设置，周志记录结论与证据边界，不附原始日志。历史案例见 [W53](../devlogs/2026-W53.md#chrome-交互验证)。

## 远端目标

精确保护 `dev` 与 `master`，四组规则叠加：

| 规则 | 分支与要求 | 绕过 |
| --- | --- | --- |
| 共享历史保护 | dev/master 禁止删除、强推 | 无，包括所有者 |
| dev 更新权限 | `Restrict updates` | 仅所有者团队，`always`，允许直推与合并 |
| master 更新权限 | `Restrict updates` | 仅所有者团队，`pull_request`，仅允许 PR 合并 |
| master 质量门禁 | 必须 PR、严格 `Candidate Quality`、解决会话 | 无，不保留管理员宽泛例外 |

维护者团队 `RadishIntelligence/radishui-maintainers`（ID `20555210`）仅包含所有者，不设父 / 子团队。成员变更就是共享分支权限变更，必须另行授权。检查器校验固定 Team ID 和绕过模式，远端团队成员需另外核对。审批数保持 `0`、无 CODEOWNERS，避免所有者被迫批准自己创建的晋级 PR。所有者仍承担审阅责任，[代合并条件](#稳定主线晋级与回流)同样适用。主线检查失败时修复候选，不得绕过质量门禁。

保留 merge / rebase，关闭 squash；关闭合并后自动删源分支，避免晋级时删除长期 `dev`。默认分支保持 `master`，不新增 `main` 或 tag 匹配。

远端模板、启用顺序、现状导出与回滚见 [Rulesets 说明](../../.github/rulesets/README.md)。只改 context 或合并选项时基于实际远端状态做精确差异，不直接覆盖组织规则、已有 bypass 或未知设置。

## 实施与验收

主要归属：[G：工程协作与交付](../planning/topics.md#engineering)，子专题 G-01。协作规范、ADR、模板与脚本为本专题的规范和实现来源。下表的治理基线见 [2026-W45 执行记录](../devlogs/2026-W45.md)。

| 工作项 | 状态 | 验收与证据 |
| --- | --- | --- |
| G-01.1 通用治理文件、PR 检查、模板与本地验证 | 已完成（仓库内基线） | `e4275da`、`7112c93` 与来源绑定通过 PR #3 合入主线；合并后已快进回流 dev，验证见开发记录 |
| G-01.2 GitHub runner 的真实 PR 成功 / 失败传播 | 已完成 | PR #3 的成功运行和隔离 PR #4 的类型错误拒绝均已验收；run、head 与合并候选 SHA 见开发记录 |
| G-01.3 仓库合并选项与 master Ruleset 启用 | 已完成（历史基线） | 2026-11-03 启用 Ruleset `26446452`；当时的管理员 bypass 和 dev 未保护策略由 G-01.4 替代 |
| G-01.4 所有者集成与 dev/master 分层保护 | 已完成（配置与只读验收） | 2026-11-06 四份 Ruleset active、所有者团队唯一成员、5 位普通成员 Write。模板 / 生效规则 / 分支 SHA 回读通过，8 项治理测试通过。未以普通成员身份做真实写入拒绝测试 |

本地政策和模板交付不会关闭整个 G 大专题，也不代表未来包发行完成。

## 规则同步

| 变化 | 同步位置 |
| --- | --- |
| 分支、PR、合并或回流 | ADR、本文、PR 模板、Ruleset 与设置模板 |
| required context / CI 组件 | 工作流、检查器与测试、Ruleset、本文 |
| 协作或文档归位 | 协作专题、文档索引。启动规则变化时只编辑 `AGENTS.md`，`CLAUDE.md` 保持指针模板 |
| token、API、视觉与平台支持 | 设计系统契约、架构或相关组件专题、验证与接入记录 |
| 实际启用、远端变更和验证事实 | 当前规划摘要、本周开发记录 |

新增规则应有实际风险或协作需求；机器可判定的稳定政策进入检查器。不要复制兄弟项目的业务约束，也不为每次小改动新建平行台账。
