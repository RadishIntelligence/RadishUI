---
maintenance: normative
---

# ADR 0001：分支、PR 与仓库治理

本决策已接受。由所有者统一集成，`dev` 与 `master` 分层保护。稳定主线只在发版或所有者主动要求时晋级。实施证据见[仓库治理](../development/repository-governance.md#实施与验收)，实际强制范围以 GitHub 生效规则为准。

2026-11-03 建立初版，11 月 6 日修订分层保护，11 月 25 日明确晋级节奏，12 月 26 日补充[授权代合并条件](../devlogs/2026-W52.md#26122-正式发行pr-10-合并master-回灌-dev-与显式授权合并条款同步)。

## 背景与取舍

RadishUI 已有 `master` / `dev`、真实构建和 Vercel 展示站，需要让稳定主线、开发进度和跨产品影响可审阅。参考五个兄弟项目的治理原则，按本仓库的 npm workspaces、token 和 UI 边界重新编写；不搬入后端、数据库、Godot、Rust、语言证明或产品发布门禁。

## 决策

- `master` 保持 GitHub 默认稳定分支，仅通过 PR 接收阶段性晋级或必要 hotfix；`dev` 承接共享开发集成。
- 本仓库归属 `RadishIntelligence` 组织。其他组织成员及其 AI 必须从最新远端 `dev` 建立各自主题分支，完成验证后通过 `topic → dev` PR 合回，不直接向共享 `dev` 或 `master` 推送工作提交。AI 需要分支时使用 `agent/<topic>`。人工可使用 `feature/*`、`fix/*`、`docs/*`、`chore/*`。
- 萝卜SAMA本人或明确授权执行同一串行维护任务的 AI 可直接在 `dev` 推进；该例外不适用于其他组织成员，串行任务只有并行、风险隔离或明确评审需求才另建主题分支或 worktree。`hotfix/*` 只用于稳定主线的紧急修复。
- 阶段性晋级采用 `dev → master → dev`，只在发版或所有者主动要求时发起，不做日常或频繁合并。优先 merge commit，允许 rebase merge，禁用 squash merge，以保留可审计提交及稳定主线回流关系；不要求线性历史。
- 任意 `master` PR 合并后，在下一轮 `dev` 开发前完成回流并核对远端祖先关系。能快进则快进，否则普通 merge；禁止 rebase、reset 或 force push 改写共享 `dev`。
- `dev/master` 的 PR 默认由萝卜SAMA审阅并合并（仅当萝卜SAMA针对具体 PR 给出当次明确合并授权、且最新候选已通过对应检查并核对完整 head SHA 时，AI 可使用所有者账号代为执行合并，见[仓库治理](../development/repository-governance.md#稳定主线晋级与回流)）；其他成员仅获本仓库 `Write`，不能自行合并或管理规则。只含所有者的维护者团队承载更新例外，不以管理员角色、普通写角色或 App 批量放行。审批数为 `0`，避免所有者创建晋级 PR 后无法自审；dev 的审阅、CI 与会话解决由所有者合并前确认，master 的 PR / CI / 会话门禁独立强制。
- 四份 Ruleset 分离历史保护、dev 更新权限、master 更新权限和 master 质量门禁。dev 更新只允许所有者团队 `always` 绕过；master 更新只允许该团队 `pull_request` 绕过。禁止删除 / 强推对两条分支独立生效，无绕过者。master 必须 PR，required context 为 strict/up-to-date 的 `Candidate Quality`，不保留管理员绕过质量检查的例外。
- 所有者直推 `dev` 时承担本地验证责任。普通 push 不触发 PR 工作流，因此 `dev` 不设置 required checks。成员贡献仍须通过 PR，由所有者对最新候选的检查与合并负责。这项 CI 要求属于协作政策。
- PR 目标为 `dev` / `master` 时运行 `PR Checks`，并保留手动触发；普通 push / tag 不触发该 Actions 工作流。Vercel 的 Git 集成独立运行，`dev` push 仍可能产生预览，`master` 合并会触发生产部署。
- 聚合门禁包含 `Repo Hygiene` 与 `Web Build`，二者必须成功；失败、取消、跳过和缺失结果均拒绝。没有路径过滤或占位成功 job，尚未实现的 Flutter 不加入门禁。
- Conventional Commits 在 PR 的实际提交区间校验，不添加远端提交信息正则，避免阻断 GitHub 生成的 merge commit。2026-11-08 核准的三条设计历史标题按完整 SHA 识别，见[仓库治理](../development/repository-governance.md#验证入口与-ci)。

## 分阶段落地

先交付仓库文件、本地检查和工作流，再在真实 PR 上验证聚合成功与失败传播；确认 context 已产生之后，才启用远端 Ruleset。模板不会自动应用，远端写入需要当前任务的具体授权。步骤与回滚见 [Rulesets 说明](../../.github/rulesets/README.md)。

2026-11-06 所有者明确要求进入多人贡献、所有者统一集成模式，替代初版“dev 暂不保护、master 管理员 PR bypass”的政策。当时的治理范围未包含 CODEOWNERS、强制签名、tag 保护或包发布流程。后续新增的[受限包发行工作流](../../.github/workflows/release.yml)独立授权。若未来增加维护者或要求 dev 的每次更新都经服务端 CI，再单独调整团队和直推策略。

## 影响与维护

稳定主线有单一检查入口，成员无法自行更新共享分支；所有者保留 dev 直推的低开销。代价是审阅与合并集中在所有者，每次晋级都需要回流，且 dev 直推仍依赖本地验证。规则管理权限可以改变这些限制，因此其他成员不授予该权限。合并和回流不代表组件包发布授权；当前 `master` 的 Vercel 自动部署副作用必须在合并授权时说明。

2026-11-25 所有者明确：不按日常开发节奏晋级 `master`，只有发版或主动要求时才合并，避免频繁部署副作用；推送与 PR Checks 同样按需授权，不随开发批次自动执行，AI 协作者也不把这些动作列为默认下一步或反复征询。

修改分支、合并方式、required context、审批或绕过范围时，同步[仓库治理](../development/repository-governance.md)、Ruleset 与设置模板、PR 模板、工作流和检查器；只在根入口保留必须立即生效的长期约束。

## 二进制资产门禁

本仓采用 [Radish 系列资产规则 v1](https://github.com/RadishIntelligence/.github/tree/main/asset-policy/v1)。单个二进制超过 5 MiB 时须登记例外，新增二进制合计超过 10 MiB 时提示复核。本仓的输出路径和例外以 [policy.tsv](../../.radish-assets/policy.tsv) 为准。

新克隆在仓库根目录运行 `git config --local core.hooksPath .githooks` 启用本地钩子。PR 检查会核对新增提交中的资产。可用 `bash .radish-assets/check.sh --staged` 检查暂存区。
