# 通用 UI 参考索引

本索引登记四仓 83 个外部截图入口，按字节校验识别为 48 份不同内容。兄弟仓的原图、文档和入口已全部恢复；RadishUI 设计使用的去重副本保存在已确认的仓库外本地 `RadishUI-PrivateReferences`，该目录不建 Git、不上传云端。本仓纳管文件不保存外部原图、缩略图、私有哈希或账号信息。

索引继承原仓的内容标注和学习点，不代表已独立核验所有产品网页或批准全部结构。部分来源是未知作者的设计图；未知出处保持未知，不推断使用许可。原图只用于内部观察，不进入产品、`public/`、`.pen` 或对外交付物。

使用顺序：确定任务 → 选择相关 ID → 在获准的本地资料库观察 → 提炼关系和排除项 → 围绕自己的内容重新设计。KPI、卡片、侧栏和阴影只是在特定样本中的观察，不是所有页面的默认骨架。[当前通用原则](../foundations/README.md)与[候选代表页](../patterns/workbench-v1.md)给出 RadishUI 的转译。

2026-11-04 已按所有者要求逐张观察 ref-01–29，并形成[现代圆角探索](../patterns/modern-rounded-v1.md)的样本映射。早期“排除纯灰白底色”不再作为本轮限制；采用中性灰白层次的候选仍须以实际页面判断，不将历史偏好当作已批准规范。

由这 29 张样本提炼的具体建议统一在[设计条例与约束](../design-rules.md)维护，附参考编号和适用条件；与所有者确认的默认原则分别标注。

## 外部系统参考

2026-11-06 所有者提供一张 shadcn/ui 风格 dashboard 截图并询问 [Material 3](https://m3.material.io/) 是否可参考。只做参考拆解，不采集原图、不引入依赖、不改 token / 组件 API 或页面；结论见 [shadcn/ui 与 Material 3 参考拆解](shadcn-material3-audit.md)。截图未保存，不采集 Ledger 私人材料。

<a id="external-web-references-2026-12-03"></a>

### 外部网页参考（ext-01–06）

2026-12-03 增补 6 个公开网页参考，与上面的截图参考并列登记。只观察信息架构、模式分组、示例组织与文档密度；不采集截图 / 代码 / 资产，不引入依赖，不进入 `catalog.json` 的图像映射。索引中的 48 份截图参考与 6 个网页参考分属两类，不合并计数。

| ID | 名称 / 链接 | 是什么 | RadishUI 借鉴 | 排除 / 许可 |
| --- | --- | --- | --- | --- |
| `ext-01` | [BoardUI（组件库站点）](https://github.com/BoardUI/boardui) | 面向 Agent 界面的 React 设计系统 | 应用块 / 基础组件 / Foundations 的分层目录与示例组织 | 免费层 MIT；Pro 付费；不导入代码、资产或品牌素材 |
| `ext-02` | [Bencho](https://github.com/cabralorenzo/bencho) | 交互 React blocks 与合成音效库 | 按手势分组、props 即预览旋钮、可移植 block | MIT；Pro 付费；不导入音效、代码或资产 |
| `ext-03` | [HeroUI Pro](https://heroui.pro/docs/react/releases/v3-0-0) | HeroUI 的付费组件与模板扩展 | 模式命名、Command palette / DataGrid / 主题构建器思路 | 付费产品；只观察公开文档，不复制代码或资产 |
| `ext-04` | [beUI Pro](https://pro.beui.dev/zh/components/components) | 付费动效组件与模板文档 | 中文组件说明、Blocks / Pages / Templates 分层、共享元素浮层 | 付费产品；只观察公开文档，不复制代码或资产 |
| `ext-05` | [Libraries.dev](https://github.com/Jakubantalik/Libraries.dev) | 面向 AI 界面的视觉特效库索引 | 目录型信息架构、效果包裹契约、参数预设导出 | MIT；模型与内容许可另计，复用前复核 |
| `ext-06` | [Watermelon UI](https://ui.watermelon.sh/) | 宽覆盖 React 组件与模板站 | 组件 → 区块 → 页面 → 模板的粒度分层，`llms.txt` / OpenAPI / MCP 入口 | 自称开源；仓库许可待核验，未核验前不复制 |

说明：`ref-03` 的「BoardUI HR 仪表盘」是截图参考，`ext-01` 是 BoardUI 组件库站点，两者不合并 ID、不共用来源记录。许可信息按 2026-12-03 公开信息记录，实际复用前以来源仓 `LICENSE` / 付费条款为准。`catalog.json` 保持 48 个图像参考 / 83 条来源映射不变；`ext-01–06` 仅是 README 级网页参考，暂无 `project` / `path` / `sourceCommit` 字段。

## 内容与学习点

ref-01–27 保留旧 family-ui 编号；ref-28–48 补充其他独有内容。完整的 83 条旧路径、来源提交与 ID 映射见 [catalog.json](catalog.json)，不再依赖错误命名判断产品。

| ID | 来源 / 内容（继承标注） | 观察维度 | 排除项 |
| --- | --- | --- | --- |
| <a id="ref-01"></a>ref-01 | 电商客户列表 + KPI 卡 | KPI 卡结构（图标 + 标签 + 大数字 + 趋势小 chip）、表格行内下拉、软色状态 chip、pill 筛选器 | 品牌、业务指标与完整页面组合 |
| <a id="ref-02"></a>ref-02 | 同系订单表变体 | 行内操作图标按钮组、价格 chip、分页器形态 | 品牌、配色与完整页面组合 |
| <a id="ref-03"></a>ref-03 | BoardUI HR 仪表盘 | 侧栏导航（图标 + 文字 + 计数徽标）、人员卡、面积图的克制用色 | 高饱和蓝色整块 active 态（规范用柔底） |
| <a id="ref-04"></a>ref-04 | 任务看板 + 详情浮层 | 看板卡片信息层级、详情浮层的字段行结构、子任务嵌套、评论区 | 紫色 accent |
| <a id="ref-05"></a>ref-05 | AFFiNE 设置（中文） | 设置页左导航 + 右表单分区、浅色 / 深色 / 跟随系统三态、中文界面排版密度 | 品牌、配色与完整页面组合 |
| <a id="ref-06"></a>ref-06 | CloseCRM 工作流列表 | 列表页工具条（筛选 + 视图切换 + 搜索 + 导入）、行内 toggle、Active/Paused 状态语义 | 紫蓝 accent |
| <a id="ref-07"></a>ref-07 | FlowAI 仪表盘 | KPI 卡 + 主表格 + 模板卡三段式页面节奏、成功率数值分级着色 | 品牌、配色与完整页面组合 |
| <a id="ref-08"></a>ref-08 | FlowAI 通知面板 | 通知抽屉：severity tab 计数、条目 = 图标 + 标题 + 摘要 + 时间 + 级别 chip | 荧光色 |
| <a id="ref-09"></a>ref-09 | FlowAI 仪表盘全景 | 整页布局比例：侧栏 / 主区 / 卡片间距节奏 | 品牌、配色与完整页面组合 |
| <a id="ref-10"></a>ref-10 | 日程可用性编辑器 | 极简行式表单、toggle + 多时段行 + 行内增删复制、发丝分隔线 | 品牌、配色与完整页面组合 |
| <a id="ref-11"></a>ref-11 | 事故详情右栏 | 详情侧栏字段行（label 左、值右）、外部集成入口的克制形态 | 品牌、配色与完整页面组合 |
| <a id="ref-12"></a>ref-12 | 事故页 + 时间线 | 状态迁移时间线（旧态删除线 → 新态）、Resolved/High 状态语义并置、tab 分段 | 橙色品牌 accent |
| <a id="ref-13"></a>ref-13 | Lynk 订单履约 | 多段进度条 + 当前步骤说明 + ETA、SKU 引用 chip、金额右对齐 | 蓝色 chip 配色 |
| <a id="ref-14"></a>ref-14 | ATS 候选人管理 | 阶段漏斗 KPI 分组、表格列排序指示、来源图标 + 文本双通道表达 | 紫色主按钮 |
| <a id="ref-15"></a>ref-15 | SEO 站点仪表盘 | 等宽字标签风格、柱线混合图、条状分布（keyword bars）、表格数值密度 | 蓝橙图表色（应按自身母板转译） |
| <a id="ref-16"></a>ref-16 | 数据源连接向导 | 四步 stepper（编号 → 完成 √ + 连线）、选择卡网格、表单双列、成功状态条、radio 组 | 蓝色 accent |
| <a id="ref-17"></a>ref-17 | Wiko HR 管理仪表盘 | employee manager 侧栏分组、出勤热力图（小时 × 星期）、设备占比条、KPI + 出勤表格三段 | 青绿整块高饱和 |
| <a id="ref-18"></a>ref-18 | 律所 claim 工作台 Calendar | 侧栏功能 + Clients 分组、大字页面标题 + 计数徽章、Day/Week/Month 分段、日历网格 | 紫色 accent |
| <a id="ref-19"></a>ref-19 | 文档应用账户菜单 | 账户下拉（头像 + 状态 + 快捷编号）、space 切换子菜单、Appearance / Settings 分组 | 彩虹渐变头像 |
| <a id="ref-20"></a>ref-20 | NuxtLabs 深色分析仪表盘 | **深色主题**：KPI 卡趋势 chip、点阵世界地图、双色柱状图、深底表格；暗色下卡片 / 边框 / 前景层次 | 品牌、配色与完整页面组合 |
| <a id="ref-21"></a>ref-21 | 邮件客户端阅读态 | 三栏（文件夹侧栏 + 邮件列表 + 阅读区）、附件卡、存储用量条、日期分组 | 品牌、配色与完整页面组合 |
| <a id="ref-22"></a>ref-22 | 社区发帖器 | 帖子类型分段（Idea/Question/Voice/Visual/Ama）、标题 + 正文 + 标签输入 + 添加、右侧 Active 线索栏 | 深色主按钮 |
| <a id="ref-23"></a>ref-23 | 社区内容流 + 成功提示 | 帖子卡片（类型 chip + 标题 + 摘要 + 标签 + 投票 + 反应）、右下成功 toast、Active Now 侧栏 | 品牌、配色与完整页面组合 |
| <a id="ref-24"></a>ref-24 | 告警运营台 | Quick Stats（Critical/Active/New/Unack）、Recent Alerts 表（头像 + 来源 + severity）、Alert Activity 双线图、自动刷新提示 | 紫底展示背景 |
| <a id="ref-25"></a>ref-25 | 项目协作设置 | 账户卡（含 Dark Mode 开关）、上传进度、Invite 权限下拉（can view）、Reset Password 表单、标签 max 提示 | 品牌、配色与完整页面组合 |
| <a id="ref-26"></a>ref-26 | 邮件收件箱（tab + 附件） | 图标窄侧栏、Inbox/Sent/Drafts/Archive/Spam tab 行、列表勾选、Office 附件卡、认证徽标 | 品牌、配色与完整页面组合 |
| <a id="ref-27"></a>ref-27 | 客服协作 Inbox | 会话侧栏（Your inbox/Mentions 计数 + AI Agents 分组 + Team discussion 语音状态）、聊天气泡（深 / 浅双向）、纸纹背景 | 品牌、配色与完整页面组合 |
| <a id="ref-28"></a>ref-28 | AFFiNE 文档列表 | 连续列表、导航与辅助区比例 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-29"></a>ref-29 | AFFiNE 文档编辑 | 正文宽度、属性与元信息关系 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-30"></a>ref-30 | Cloudflare 访问概览 | 任务与辅助事实分工 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-31"></a>ref-31 | Cloudflare 账户分析 | 指标与趋势的分组关系 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-32"></a>ref-32 | Codex App 浏览器权限 | 行级设置、说明与危险操作区分 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-33"></a>ref-33 | Codex App 通用设置 | 内容列、分组与字段留白 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-34"></a>ref-34 | Discourse 管理活动 | 连续统计与后台信息密度 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-35"></a>ref-35 | Discourse 流量分析 | 图表、坐标、时间与分组标题 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-36"></a>ref-36 | Discourse 频道聊天 | 频道、消息流与输入区的稳定关系 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-37"></a>ref-37 | Discourse 话题列表 | 标题、标签、计数与元信息层次 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-38"></a>ref-38 | GitHub 账户设置 | 长设置页的分组与段落节奏 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-39"></a>ref-39 | GitHub 仓库列表 | 对象标题与元信息的扫描顺序 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-40"></a>ref-40 | GitHub 文件列表 | 连续行、工具栏与摘要关系 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-41"></a>ref-41 | MiMo Code 桌面内容一 | 技术内容承托与低强度背景边界 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-42"></a>ref-42 | MiMo Code 桌面内容二 | 展示标题、正文与媒体留白 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-43"></a>ref-43 | MiMo Code 桌面展示 | 小面积强调与有限品牌表现 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-44"></a>ref-44 | MiMo Code 移动内容 | 窄屏图文层级与浮动入口避让 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-45"></a>ref-45 | MiMo Code 移动展示 | 移动端装饰降密与主内容优先 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-46"></a>ref-46 | 1Panel 应用列表 | 独立对象的卡片、筛选与分页关系 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-47"></a>ref-47 | 1Panel 文件管理 | 连续表格、路径与行操作 | 品牌、配色、图片、文案与完整页面组合 |
| <a id="ref-48"></a>ref-48 | 1Panel 监控 | 时间范围、曲线与多图表标题 | 品牌、配色、图片、文案与完整页面组合 |

## 同图异名纠正

以下关系由哈希对应及原仓内容标注交叉确认；本轮直接查看了首项对应画面，其余以已知同字节文件的原仓标注校正，不声称逐张独立视觉复验。

- Flow `onepanel-file-manager-table.png` 实为 Discourse 管理活动。
- Flow `onepanel-app-store-grid.png` 对应 Discourse 流量分析。
- Flow `discourse-admin-dashboard-activity.png` 对应 1Panel 文件管理。
- Flow `discourse-admin-traffic-analytics.png` 对应 1Panel 应用列表。
- Mind `onepanel-analytics-dashboard-20260522213828.png` 对应 Cloudflare 账户分析。

## 保存与新增

本地私有库的 `manifest.json` 保存来源路径、提交、字节数、校验值与副本文件；`README.md` 说明内部使用边界。公共索引 ID 与私有记录一一对应。该目录当前为设计参考副本，不是来源仓的唯一存放位置，也不代表多人访问控制或共享服务。

新增参考必须带来新的结构、状态、密度、平台或明暗观察价值，登记来源、学习点、排除项和权限。本仓需要的受限副本只进私有库，不因整理而删除来源仓文件；私人材料不在本目录登记。产品专有设计与验收保留在产品仓库。本次没有采集 Ledger 私人材料。
