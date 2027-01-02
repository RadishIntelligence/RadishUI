---
maintenance: normative
---

# RadishUI 文档编写标准与规范（轻量版）

本规范对齐 [RadishIntelligence/.github `agent-policy/v1`](https://github.com/RadishIntelligence/.github/tree/main/agent-policy/v1)，定义 `docs/` 下文档的元数据、同步分级、导航索引与生命周期约定。文档变更历史由 Git 维护，不在 Markdown 内手工维护语义版本号或文末版本表。

## 1. 极简 Frontmatter 元数据

新建文档或对存量文档做实质性改写时，在文件顶部声明 YAML frontmatter；存量未触碰文档不要求批量补写，触碰时顺手补齐。

```yaml
---
maintenance: living
status: blocked
statusNote: 等待上游契约确认（仅 partial / blocked 时必填）
---
```

### 字段约定（正交职责，互不替代）

| 字段 | 回答的问题 | 受控取值 | 说明 |
| --- | --- | --- | --- |
| `maintenance` | 这份文档由谁负责保持现状正确？ | `frozen` / `living` / `normative` | 新建及实质改写文档必填：`frozen`=定格留档（只勘误不追更）；`living`=随代码或阶段进展同步更新；`normative`=长期约束（动相关代码前必读） |
| `status` | 这项方案或任务做完了没有？ | `open` / `partial` / `done` / `blocked` / `closed` | 计划与方案类文档使用；**只写受控词本身**，严禁混入表情、日期或叙述 |
| `statusNote` | 对当前状态的简短补充说明 | 非空单行文本 | `status` 为 `partial` 或 `blocked` 时必填；无补充则省略整行，不可留空字符串 |
| `authority` | 这份文档能否作为本仓开发依据？ | 缺省或 `reference` | 缺省即本仓权威；仅外来材料、个人笔记或外部调研标 `reference`（仅参考，不据此排期或改代码） |
| `projectLifecycle` | 整个项目当前处于什么推进状态？ | `active` / `maintenance` / `paused` / `frozen` | **仅项目状态主文档（`current.md`）使用**，与文档级 `maintenance` 正交：`active`=持续主线迭代（发正式版 ≠ 转维护）；`maintenance`=发布后观察维护（**非只读，不代表停止迭代**）；`paused`=外部阻塞暂缓（**非只读**）；`frozen`=整仓只读归档（**唯一**只读锁定态）。**AI 不得因发版或收口自行切换，须由萝卜SAMA当次明确决定** |
| `lifecycleNote` | 对项目生命周期状态的简短补充 | 非空单行文本 | `projectLifecycle` 为 `paused` 或 `frozen` 时必填；存在时须同时声明 `projectLifecycle`，不可为空字符串 |

- **判定顺序**：目录级参考/归档分区（如 `reference/`、`third-party/`、`archive/`、`deprecated/`）优先于单文件字段。外来参考材料如需升级为正式规范，必须按本规范完成内容改造后再移出，禁止只删 `authority` 的“假提级”。
- **豁免文件**：`AGENTS.md`、`CLAUDE.md`、`README.md`、`CHANGELOG.md`、`SKILL.md`、第三方原件与自动生成产物不加上述 frontmatter。
- **机械校验**：`npm run check:repo` 校验 `docs/` 下正式文档的 `maintenance`、`status`、`statusNote`、`authority`、`projectLifecycle` 与 `lifecycleNote` 受控值及约束。既有缺少元数据的文档仅在路径和原文均未改变时豁免。修订这些文件时补齐字段，保留原始评审记录。

## 2. 三类文档入口与职责分离

| 入口角色 | 回答的问题 | 典型承载 |
| --- | --- | --- |
| **约束入口** | 动这块代码前不能违反什么红线与契约？ | 根 `AGENTS.md`、架构/领域 `normative` 专题 |
| **维护入口** | 当前做到哪一步、活跃阻塞与下一步是什么？ | `docs/planning/current.md` |
| **接入入口** | 新增一类同类模块具体要改哪些文件与注册点？ | 复杂子系统的 Onboarding/接入清单（按需建立，不与红线混写） |

## 3. 代码与文档的 A / B / C 分级同步义务

| 分级 | 触发条件 | 必需同步动作 |
| --- | --- | --- |
| **A 级** | 改变架构、公开契约、安全或隐私边界、数据格式、用户操作方式 | 同批修订权威规范或子专题及受影响的接入说明，记录验证与限制 |
| **B 级** | 推进已有计划、完成阶段验收或切换阻塞 | 同批更新主责子专题状态与周志中的实际证据 |
| **C 级** | 内部微调或局部修复，现有文档仍准确 | 以清晰的 Conventional Commit 记录，重要验证结果归周志 |

A、B 级均核对[当前规划](planning/current.md)。仅在范围、顺位、阻塞、完成条件或停止线变化时改写该页。归属、依赖或主责入口变更同步[专题地图](planning/topics.md)。阶段目标、出口或全局依赖改变再修订[整体规划](planning/roadmap.md)。具体分工见[协作规范](development/collaboration.md#三级规划与唯一进度来源)。

## 4. 纯导航索引、`deprecated/` 留档与方案写法

- **纯导航 `README.md`**：`docs/README.md` 及各子目录 `README.md` 仅承担导航职责（链接 + 简短标题），不在索引内堆叠长摘要、历史流水或易漂移的文档篇数；子目录已有独立 `README.md` 时，上级索引收敛为一行指针。
- 已完成的专题用 `maintenance: frozen` 和 `status: done` 定格，正文指向后续维护入口。长篇历史过程按需移至 `docs/archive/`，保留原路径的章节跳转和证据来源。
- **`deprecated/` 留档区**：已评估并明确决定不再实施、但保留了有价值实测数据或排错证据的方案，归入 `docs/deprecated/`（若尚未建立则按需新建）并标注 `status: closed` 与 `maintenance: frozen`，避免留在活跃规划目录误导后续会话。
- **方案与 ADR 写法**：
  - 待执行的实施计划直接给出唯一最优方案（不并列多方案推给执行者），写清**契约、边界、数据流与可验证验收标准**，不写死易过期的源码行号与整段改前改后代码；
  - ADR（架构决策记录）保持“结论前置 + 简述被否决替代方案及取舍理由”，防止后续重复踩坑。
- **坚守证据与测试底线**：文档中的验收口径必须与真实可执行测试/运行证据挂钩，严格区分静态检查、合成测试与真实环境验证，不以“静态复核”替代必要的运行测试。

## 5. 本地文档检查

[文档检查器](../scripts/check-docs.mjs)随 `npm run check:repo` 运行，回归用例归 `npm run test:repo`。

- 检查仓库 Markdown 的内联链接与引用定义。解析仓内路径、同页及跨页的 ATX 标题、重名后缀和显式 `<a id="…">`。跨文件长期引用优先使用稳定的显式锚点。围栏代码内的样例跳过。外部 URL、渲染效果与内容时效另行核对。
- 管道表格的表头、分隔行和数据行列数保持一致。单元格内的竖线写为 `\|`，代码片段也需要转义。
- [专题地图](planning/topics.md)每个大专题以编号前缀开头，例如「C：跨平台通用组件」。主表「子专题」列使用唯一编号与名称，第二列链接主责入口。若主责文档标题带编号，须与地图一致。配套资料表第一列链接文件，第二列「主责编号」对应已有编号。`docs/features/` 中每份专题或资料必须且只能登记一次。
- [当前规划](planning/current.md#接下来的事项)使用一张调度表，每行第二列以对应的主责编号链接开头。允许在正文回溯历史证据，冻结、归档与仅供参考资料不得充当调度入口。
