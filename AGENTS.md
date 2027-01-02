# RadishUI 协作约定

本文件为 RadishUI 提供启动级长期约束。本文件与 [RadishIntelligence/.github `agent-policy/v1`](https://github.com/RadishIntelligence/.github/tree/main/agent-policy/v1) 对齐，且**单仓完全自包含**（单仓会话启动时无需跨仓读取外部文件）；详细规则、阶段状态、临时门禁与历史流水分别归 `docs/` 承载。

## 称呼、语言与基本原则

- 对话开场或结束总结称呼项目所有者为 `萝卜SAMA`。
- 默认使用中文讨论、说明、记录与编写文档，代码、命令、路径、配置键、类型名和外部项目名保留原文。
- `docs/` 是正式文档真相源：整体目标见[整体规划](docs/planning/roadmap.md)，能力归属见[专题地图](docs/planning/topics.md)，当前顺位、阻塞与停止线见[当前规划](docs/planning/current.md)。
- 证据严格分层：构建、视觉批准、跨平台支持、产品采用与发行分别验收；未实现、未验证或仅供预览的能力必须明确标注。
- 文档、实现、自动化或远端状态冲突时，先判断过期方再在任务范围内统一，不靠放宽检查掩盖漂移。

## 任务文档路由

| 任务 | 优先读取 |
| --- | --- |
| 当前阶段、阻塞、下一步 | [当前规划](docs/planning/current.md) |
| 整体目标、能力归属、子专题与进度 | [整体规划](docs/planning/roadmap.md)、[专题地图](docs/planning/topics.md)及对应子专题 |
| 执行、授权、文档层级与交接 | [协作规范](docs/development/collaboration.md) |
| 文档编写标准、元数据与 A/B/C 同步 | [文档编写标准](docs/STANDARDS.md) |
| Git、组织成员协作、PR、CI 与 Rulesets | [仓库治理](docs/development/repository-governance.md)、[ADR 0001](docs/adr/0001-branch-and-pr-governance.md) |
| token、组件、视觉和产品接入 | [设计系统契约](docs/development/design-system.md)、对应子专题 |
| 页面、控件文案与说明文字 | [设计条例](docs/design/design-rules.md)（DR-01、DR-18）、[表单可用性规则](docs/design/patterns/forms.md) |
| 包结构、依赖方向与平台边界 | [架构](docs/architecture/overview.md) |
| 展示站托管与部署 | [部署说明](docs/deployment/hosting.md) |
| 贡献、许可、行为或安全报告 | [贡献指南](CONTRIBUTING.md)、[行为规范](CODE_OF_CONDUCT.md)、[安全报告](SECURITY.md) |

## 协作与推进规则

- **开工核对工作区**：修改前检查 `git status`、实际分支、ahead / behind 与暂存区，保护脏工作区，不覆盖无关改动。
- **项目生命周期口径**：以[当前规划](docs/planning/current.md) frontmatter 的 `projectLifecycle` 为准（`active` 持续迭代、`maintenance` 观察维护且不停止迭代、`paused` 外部阻塞暂缓、`frozen` 整仓只读）。**仅 `frozen` 锁定整仓只读**；`maintenance` / `paused` 期间仓库治理、文档维护、缺陷修复与所有者安排的新功能照常推进，且**不得因发布正式版或阶段收口自行切换生命周期**。
- **两级方案确认**：需求明确且不触及共享 API、token 语义、架构、安全、依赖、许可或发行边界时直接实施。
- **高风险先查后问**：遇到只读请求、实质歧义或高风险边界时，先完成独立只读查证，再一次性集中列出方案与待确认项。
- **带建议提问**：遇到无法确定、需要项目所有者决策的事项时，提出问题的同时须附带推荐方案或建议及简短理由。
- **原子流与防噪音**：支持一次授权“精确提交 → 推 dev → 创建 PR”原子流；`dev` / `master` 的 PR 默认由萝卜SAMA审阅并合并，仅在萝卜SAMA针对具体 PR 给出当次明确合并授权、且最新候选已通过对应检查并核对完整 head SHA 时，AI 可代为合并；**推送、PR Checks、创建 PR、合并与部署默认不执行，也不作为下一步建议或反复征询**。

## 子代理调度

- 默认由主代理独立完成任务；仅当存在边界清晰、低耦合、可并行或适合独立验证的子问题时，才派发子代理。任务难度本身不是增派子代理的理由，难而耦合紧密的工作由主代理亲自推进。
- 每个子代理只承担一个明确的交付物，派发时说明目标、范围、输出格式和停止条件；需要写文件时，各子代理的写入范围不得重叠。
- 控制规模：简单任务不派；一般任务允许派 1～2 个；确有多个独立子问题时再并行派发 3～4 个，单轮任务最大并发不超过 5 个，如需更大并发可向用户申请增派；非用户明确要求不做多层嵌套。
- 子代理只回传结论、关键证据（文件路径与行号、命令或测试结果）、不确定性和未完成项；不回传原始日志、大段代码和探路过程。
- 主代理负责汇总、决策、写回和最终验收；子代理的结论须核对关键证据后方可采信。

## 操作与授权边界

### P2 可直接执行

- 已授权任务范围内的本仓库文件读写与定向文档同步。
- 只读 Git 检查与工作区差异核对。
- 静态检查、token 与目录校验、构建及现有测试。
- 启动本机 `npm run dev` / `npm run preview` 等预览服务（事前说明端口与停止方式，任务结束必清理自启进程，不与发包或远端治理混为一谈）。

### P1 须事前说明并取得当次授权

- 以下操作执行前须说明目标、命令与影响并取得当次授权，一次授权不自动延伸到下一次。
- 安装或调整依赖、引入外部资产或修改全局配置。
- 本地提交（未要求时）、推送远端、创建或合并 `dev` / `master` PR（合并须针对具体 PR 取得当次明确授权并核对最新通过的 head SHA），或变更远端仓库设置（Rulesets / 分支保护等）。
- 执行 tag / Release、npm 包发布与 Vercel 生产部署。

### P0 不可逾越红线

- 严禁对共享历史执行 `rebase`、`reset` 或 `force push`，严禁未经萝卜SAMA当次明确授权擅自合并 `dev` / `master` 的 PR。
- 严禁将凭据、密钥或个人数据写入仓库、日志、示例或测试夹具。
- 严禁跨工作区写入兄弟仓库，严禁修改或覆盖已归档设计源、预览与评审记录。
- 严禁引入未经核对来源与许可的外部资产或依赖，严禁吞异常或伪造通过结果。

## 本项目长期边界与工程基线

- **跨平台组件定位**：RadishUI 提供通用视觉基础、跨平台组件与展示范例，不承接产品业务、HTTP 客户端、权限与路由，也不将产品特例借展示或提取之名引入通用包。
- **双端独立实现与展示站真组件**：React 与 Flutter 分别实现，不将单端能力或预览占位写成跨平台已支持；展示站直接使用真实共享组件，不复制平行演示实现。
- **DR-18 文案准入**：页面与控件文案默认不配辅助说明，按 [DR-18](docs/design/design-rules.md#dr-18) 准入条件判断；支持 `hint` / `description` 不等于默认填写。
- **工程与视觉基线**：token 以 `packages/tokens/src/tokens.json` 为单一源、共享组件统一消费语义 token，平台产物与目录生成物通过脚本重新生成；仓库自有文本采用 UTF-8 无 BOM、LF 与末尾换行，错误显式处理并保持可观测；视觉变更核对桌面、窄屏、明暗与键盘/焦点，重要变更同步 `docs/` 与当周 `docs/devlogs/`。提交卫生与 AI 署名由本地钩子强制拦截，格式、token 与产物漂移由检查脚本兜底。

## Git、验证与高频命令

- **组织成员分支**：其他组织成员必须从最新远端 `dev` 建立主题分支并通过 PR 合回 `dev`，不直接推送 `dev` 或 `master`。
- **所有者串行开发**：仅萝卜SAMA本人或明确授权执行串行维护任务的 AI 可直接在 `dev` 推进，不自动建临时分支或 worktree；隔离或并行场景统一使用 `agent/<topic>`。
- **主线与部署副作用**：`dev` / `master` 的 PR 默认由萝卜SAMA审阅并合并，仅获当次明确授权并核对已通过检查的完整 head SHA 时 AI 可代为合并；`master` 只在发版或主动要求时通过 PR 合并，合入将触发 Vercel 生产部署。
- **快进回流**：`master` 合并后须先快进回流 `dev` 再开始下一轮开发；未要求提交时只交付本地差异与验证结果。
- **提交规范**：遵循 Conventional Commits 并使用当前用户身份（提交卫生与 AI 署名由本地钩子强制拦截）。
- **单文件体量门禁**：单文件源码与文档体量由 `.radish-size/check.sh`（`.radish-size/policy.tsv`）在 Git 钩子与 CI 强制约束（行数、UTF-8 字节数、最长单行与非空行平均字节数四维硬上限；存量超标文件只许缩小或持平，禁止压成长行规避）。
- **目录结构门禁**：仓库目录结构由 `.radish-layout/check.sh`（`.radish-layout/policy.tsv`）在 Git 钩子与 CI 强制检查。

```bash
npm run check:repo       # 仓库治理、链接、Ruleset 与工作流契约检查
npm run tokens:generate  # 从 packages/tokens/src/tokens.json 重新生成 token 产物
npm run llms:generate    # 重新生成 apps/docs/public/llms.txt 与 llms-en.txt
npm run test:catalog     # 校验组件目录、API 契约与 llms/代码生成物漂移
```

## 入口文件维护

- 仅跨任务、跨阶段、启动即生效且无法仅靠专题路由承载的规则可写入本文件，详细细则与阶段状态归 `docs/`。
- `AGENTS.md` 为唯一编辑源，`CLAUDE.md` 保持精确 3 行 `@AGENTS.md` 指针模板。
- 根入口硬上限防爆阀为 `300` 行 / `20 KB`（`20480` 字节），由 `scripts/check-repo.mjs` 自动检查。
- 修改本文件后须运行 `npm run check:repo` 与 `npm run test:repo` 校验模板、链接与防爆阀预算。
