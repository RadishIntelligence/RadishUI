---
maintenance: frozen
status: closed
---

# 家族 UI 通用组件与视觉统一

> 历史记录。[C-02](react-workbench-components.md) 的早期归集工作已由各能力专题承接，原计划关闭。视觉来源见 [F-02](visual-baseline-proposal.md)，跨仓采用见 [E-04](product-adoption.md)。本文中的版本、数量和后续事项均按当时范围理解。

2026 年 11 月盘点时的状态（2026-11-17 所有者确认视觉满意，组件站 1.0 为下一阶段；已落地 28 个组件与 4 个页面原语，2026-11-23 新增 DescriptionList；字体与图标策略已定；视觉纳入 F-02.4 第二版运行基线，外部试点与 Flutter 暂缓）
协同：E：展示与页面范例、F-02 设计来源、G：工程与交付

## 目标

以 RadishUI 作为 Radish 系列唯一通用 UI 源：只读盘点 `~/Code` 中各产品的通用组件、视觉规则、图标、字体与 token 需求，把共性部分在本仓统一设计、实现和定稿。产品仓只作为需求和参考输入，不修改、不接入、不做应用迁移。

## 边界

- 不修改任何产品仓，不建产品迁移分支，不做 P2 外部产品试点。
- 不复制产品源码、素材、字体、图标或私有实现；只提炼通用需求和交互规则。
- 不把 Ant Design 封装、业务组件、图表、聊天、编辑器等领域实现整体搬入 RadishUI。
- 不为没有页面承载的组件提前堆 API；候选先登记触发条件。
- 正式发行、tag 与部署按各自流程确认。已完成的展示站晋级见[部署说明](../deployment/hosting.md)。

## 2026-11-12 组件与视觉完善成为当前主成果

所有者要求先把 RadishUI 自身的展示站、共享组件与视觉做到满意，参照 shadcn/ui、lucide.dev、ant.design 的官网、组件展示与文档页设计；在本站满意前不再试点接入其他兄弟产品。

- 参考定位：shadcn/ui 的组件页、实时预览 / 代码切换与文档结构；lucide.dev 的图标检索、尺寸 / 颜色 / 描边与复制；ant.design 的组件演示、API 表、表格 / 分页与设计语言。三者都是设计参考，不新增依赖；图标继续 lucide-react，字体继续 Inter Variable / JetBrains Mono Variable（补齐 CJK 回退与字重 / 行高角色，新增依赖另行确认）。
- 工作方式：以当时的 25 个组件为起点，先统一基础尺度与页面模板，再按页面影响与复用面分批实施；每批交付 Workbench 页面或组件页的真实用法与状态示例，不新增没有页面承载的空壳 API，不把组件数量当完成度。
- About 有限采用已于 2026-11-12 上线并闭环；不因本站组件增加自动扩展到其他产品，后续采用按新的真实场景单独确认。

### 首轮一致性审计（2026-11-12）

- 页面 H1：26px（foundations / components / platforms / resources / settings）、32px（document 文章）、40px（overview landing），与 token `--rd-font-size-title` 28px 不一致。
- Button：28px 与 32px 高度并存；页面组合里同时出现 10px 与 999px 圆角（`rd-button` 基准是 pill，10px 来自页面类覆盖）。
- 控件高度：rd-tab 28、Button 28 / 32、rail-link 32、workspace-switch 36、account-switch 50；表格行 52 / 53、表头 36、分页 49。
- 图标：12 / 13 / 14 / 15 / 16 / 17 / 18 / 19 / 20 / 22 十种尺寸。
- 圆角：8 / 10 / 12 / 16 / 999；卡片内边距 12 / 16 / 20 / 26。
- 根因：共享组件消费 token，但 rail、表格、分页、卡片、目录、设置等页面组合层硬编码；图标尺寸由页面各自传入；缺少统一的 page / section / card / table / pagination / TOC 原语与使用规则。
- 证据：`output/design-audit/2026-11-12/inventory.json` 与逐页截图。首轮覆盖页面 shell 与首屏可见元素，组件示例区的完整滚动审计下一轮补。
- 第一批后（2026-11-12）：页面 H1 28（overview 40 / document 32 例外）；页面级图标 16 / 18 / 20；account 48、分页 48、workspace 10 / account 16 / theme 10 / outline、callout 16；7 页 42 组与键盘验证通过。控件内部 glyph 12 / 13 / 14 保留；卡片内边距与页面原语仍待下一批。
- 审阅修订（同日）：分段控件统一 pill / 36px / 内容宽，item 统一 `4px 10px` / 28px（资源 / 设置 46×28，组件 46×28）；新增共享 PageHeader（标题 / 返回 / 动作槽）；组件页移除内部说明。42 组回归再次通过；Table / Pagination / TOC / Card 与组件页模板仍待下一批。
- 尺寸根因（同日）：PC 端设置 / 组件 tabs 还有页级 `padding: 2px`，资源筛选没有；移动端还有 `padding-inline: 10px` 等覆盖。已改为共享 `--rd-segmented-*` + `size` 参数，删除页面尺寸覆盖，资源 / 设置 150×36、item 46×28，组件 198×36，1440 / 390 一致；分割线 16px。原因与防复发写入设计系统契约「同类控件的尺寸与复用」。

### 统一尺度提案（待所有者确认）

- 页面 H1 28px（token）；overview 40px landing、document 32px 阅读标题作为两个显式例外；H2 18px、正文 13–16px。
- 控件高度 28 / 32 / 36（sm / md / lg）；rail 32、workspace 36、account 卡片 48、表格行 52、表头 36、分页 48、移动底栏 52（命中区至少 44）。
- 图标 16 / 18 / 20；不再使用 12–15 / 17 / 19 / 22。
- 圆角 8 / 10 / 16 / pill；Button 全变体 pill；字段 10；卡片 16；不使用 12 / 18 / 24 / 30。
- 卡片内边距 16（紧凑 12）；页面 / 区块间距 24 / 32；字重与行高按角色。
- 页面模板：PageHeader（eyebrow / 标题 / 说明 / 动作）、Section、Card、Table、Pagination、TOC、Demo / Code 块；所有 Workbench 页面复用。
- 第一批：先落尺度契约与共享 Button / 图标 / 控件 / 页面标题修正（已完成基础尺度）；再替换资源库、文档、设置为共享原语；随后组件页改为预览 / 代码 / API 模板，最后 overview / foundations / platforms。每批 1440 / 390 / 320+200%、明暗、键盘证据。

## 只读来源盘点

| 仓库 / 包 | UI 技术栈 | 通用组件与视觉来源 | 图标 | 字体 | 备注 |
| --- | --- | --- | --- | --- | --- |
| RadishUI | React 19.2.7；Radix；lucide-react 1.68 | 30 个共享组件与 4 个页面原语；`--rd-*`；Inter / JetBrains 优先，系统回退 | lucide-react | Inter / JetBrains 优先，系统回退 | 本仓，统一目标；Web 范例已引 fontsource |
| Radish `Frontend/radish.ui` | React 19.2.7；`@radish/ui` 26.8.2；AntD 6.1 封装 | Button、Input、Modal、Toast、Select、ContextMenu、Skeleton、PasscodeInput、ConfirmDialog、BottomSheet、Markdown 编辑器 / 渲染器、图表、图片裁切等 | Iconify + MDI；部分 AntD 图标 | `--theme-font-*` | 组件量最大，含产品领域组件；AntD 封装不整体迁入 |
| RadishX | React 19.2.7 | 官网外壳；family-ui `--rd-*` 副本 + `--rx-*` 映射 | 内联 SVG | `--rx-font-*` | 已有本地临时消费测试，不作为正式采用 |
| RadishMind | React 19 | 控制平面面板；`--rm-*` + `--rd-*` 别名 | 内联 SVG | Inter + 系统 CJK | 面向工作流 / 管理，面板多 |
| RadishNexus | React 19.2.8 | 工作台 / 文档 / 协作；自定义 token | 内联 SVG | Inter + Georgia / Songti | 与 RadishUI 工作面接近，但暂不接入 |
| RadishInk | React 18.3.1 | 编辑器 / 工作区；`--wemd-*` + 语义 token | lucide-react 0.555 | JetBrains Mono + 系统 | React 18，暂不作为首轮消费面 |
| Radish / Ledger / Lex | Flutter（pubspec） | 跨平台 UI 未盘点 | — | — | 留到 P3 / 专项确认 |
| Catalyst / Flow 等 | 非统一 React Web | 工具页 / 原生控制台 | — | — | 不进入本轮组件归并 |

首轮只读扫描使用 `package.json`、CSS / TSX 文件与组件目录，不运行产品页面；结果记录在忽略目录 `output/radish-inventory/scan.json`。不是完整迁移审计。

## 共性组件判断

| 能力 | 家族使用 | RadishUI 现状 | 判断 |
| --- | --- | --- | --- |
| Button / IconButton | Radish、Ink、Mind、Nexus、RadishX | 已有 | 统一尺寸、变体、loading、disabled、焦点 |
| Input / Textarea / FormField | 多产品 | 已有 | 补失焦校验、hint、必填标识、填充变体 |
| Select / RadioGroup | 多产品 | 已有（RadioGroup 2026-11-08） | 小选项数用 RadioGroup，大选项 / 搜索用候选 Combobox |
| Dialog / Drawer / Menu / Toast / Tooltip | 多产品 | 已有 | 统一关闭、焦点、危险确认、移动编排 |
| Tag / Badge | 资源、文档、状态 | StatusBadge 已有；Tag 已有 | 本轮补 Tag；状态继续用 StatusBadge |
| Avatar | 账号、工作区、创建者 | 已有 | 本轮补 Avatar（图片 / 首字回退、圆形 / 方形、尺寸） |
| Skeleton | Radish 工作区加载 | 已有（组件页示例） | 本仓无真实异步页面，未伪造加载态；真实页面需要时再接入 |
| PasscodeInput / InputOTP | Radish 登录 / 验证 | 已有 InputOTP | 标准正方格（32 / 粗指针 44）；组件页字段示例；真实登录页后续接入 |
| ConfirmDialog / AlertDialog | 多产品删除 / 危险操作 | 已有 ConfirmDialog（Dialog 组合） | 初始焦点取消、loading 拦截关闭、danger 确认 |
| ContextMenu | Radish、RadishUI Menu | Menu 已有 | 不新增第二套菜单 |
| Markdown 编辑器 / 渲染器 | Radish、RadishUI 文档 | 页面内简版 | 候选：文档能力单独评估，不整体迁入 |
| 图表 / 图片裁切 / 聊天 / 贴纸 | Radish 等领域功能 | 无 | 不进入通用核心；按产品领域保留 |
| AntD 的 Table / Form / Layout | Radish 封装 | 无，且方向不同 | 不采用 AntD；RadishUI 继续 shadcn / Radix 路线 |

## shadcn/ui 缺口优先级

以 shadcn/ui 组件目录和交互状态为首要参考，按“家族共性 + 本仓页面真实位置”排序；不为了组件数量补空壳。

1. **本轮已完成**：Avatar、Tag、Skeleton、InputOTP、ConfirmDialog、ToggleGroup、Accordion 和 TagInput 已进入共享组件和组件用法页。各组件的页面接入及验收范围见 [C-02](react-workbench-components.md)。
2. **暂缓 / 候选**：Progress 等真实异步进度流程；日期 / 滑块 / 上传 / Combobox 由实际页面需求触发。实施顺位见[当前规划](../planning/current.md#接下来的事项)。
3. **后续**：表格、分页、图表、编辑器、图片处理等领域能力不进入通用核心，除非重新确认边界。

## 图标

当前分歧：

- RadishUI：`lucide-react` 1.68。
- Radish：`@iconify/react` 6.0.2 + MDI，`@radish/ui` 的 Icon 组件。
- RadishInk：`lucide-react` 0.555，24 处导入。
- Mind / Nexus / RadishX：以内联 SVG 为主，没有统一图标包。

建议：

- RadishUI 与新增共享组件统一使用 **lucide-react**，固定当前版本；16 / 18 / 20 三档尺寸，`currentColor`，不混用第二套图标库。该策略已于 2026-11-08 定稿并写入[品牌资产与图标](../design/foundations/08-brand-assets.md)。
- 品牌 Logo、产品标识、插画不伪装成通用图标，保留独立资产与来源。
- Radish 的 Iconify / MDI 与 Ink 的旧 lucide 先记为产品侧例外；不在本轮迁移产品。后续产品升级时再按映射表切换。
- 图标使用规则与尺寸表已补；本轮不改产品，也不迁移 Radish 的 Iconify / MDI。

## 字体

当前分歧：

- RadishUI：Inter Variable / JetBrains Mono Variable 优先，系统 sans / mono 回退。
- Mind / Nexus：Inter 优先，但仓库未看到字体包或字体文件。
- Ink：JetBrains Mono + 系统字体。
- Radish：`--theme-font-*`；RadishX：`--rx-font-*`。

建议：

- 家族 sans 栈：`'Inter Variable', Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif`。
- 等宽栈：`'JetBrains Mono Variable', 'JetBrains Mono', 'SFMono-Regular', Consolas, monospace`。
- 2026-11-08 已更新 `--rd-font-sans` / `--rd-font-mono`。Web 范例加载变量字体，其他消费方使用其提供的字体与 token 回退栈。
- 衬线仅用于品牌 / 阅读长文，按页面单独指定，不进入所有组件默认。
- Web 范例已安装 `@fontsource-variable/inter` / `@fontsource-variable/jetbrains-mono` 5.3.0（OFL-1.1），导入 `index.css`，字体族为 `'Inter Variable'` / `'JetBrains Mono Variable'`；CJK 回退系统。组件包发行时的依赖 / peer 策略仍待确认，未把字体文件复制进仓库。
- 字体定稿前先做字形覆盖、中文回退、等宽代码、数字对齐和明暗对比检查。

## token

- `--rd-*` 是 RadishUI 的语义来源；RadishX / Mind 已有别名，Ink / Nexus / Radish 仍是各自的 `--wemd-*` / `--rm-*` / `--theme-*`。
- 本轮不迁移产品 token；先盘点缺哪些语义角色（surface、state、focus、icon size、avatar/tag 尺寸等），在 RadishUI 补齐并记录别名关系。
- 产品接入必须单独确认版本、映射、例外与回滚，不能把盘点当作迁移授权。

## 本轮实现

- 只读盘点与本文档。
- 当前规划顺位改为“本仓组件 / 示例页面 / 视觉定稿优先”，P2 外部产品采用后置。
- Avatar、Tag 已进入 C-02，并落到本仓组件页、资源库和文档页；Skeleton 已加入组件页反馈组；InputOTP 已加入字段组，使用标准正方形格；ConfirmDialog 已接入删除 / 放弃路径；ToggleGroup 已用于资源筛选；Accordion 已用于移动目录。定向浏览器 26/26 + InputOTP 21/21 + ConfirmDialog 24/24 + ToggleGroup 16/16 + Accordion 14/14（含正常 / 减少动效、字体加载、390 无横向溢出）；表单 19/19、RadioGroup 28/28 复跑通过。
- 字体栈 token 已更新，Web 范例字体包已引入，图标策略已定稿；未改产品仓；视觉已纳入 F-02.4 第二版运行基线。

## 验收

- 盘点表、来源、版本与边界可追溯；产品仓工作区不受影响。
- Avatar / Tag 有真实页面使用、明暗、键盘 / 焦点（适用处）、390 / 1440 与回归证据。
- 组件用法页与实际页面一致，不复制演示实现。
- 图标 / 字体 / token 的后续决定有明确确认点，不自动视为已发行或产品采用。

## 不做

- 不改任何产品仓、不建产品迁移分支、不做 P2 外部试点。
- 不引入未经确认的 AntD、Iconify 或新的字体 / 图标依赖。
- 不把领域组件（聊天、图表、图片裁切、贴纸、Markdown 编辑器）整体搬入通用包。


## 2026-11-17 组件需求盘点与组件站 1.0

- 受组件站 1.0 启动推动，对 Radish client / console、RadishX、RadishMind、RadishNexus、RadishInk 做了只读静态统计：组件导入 / JSX 标签次数、UI 库来源与自建原语；方法与限制见[家族组件需求盘点](family-component-demand.md)。
- 结论：Radish 的 client / console 是最大需求源；共性缺口集中在 Form / 字段校验、Upload、InputNumber / Slider、Progress / Steps、Descriptions / Empty / 布局原语、BottomSheet 编排、DataTable 组合与 ColorPicker。Markdown、贴纸、表情、提及、图片裁切、图表等保留在产品侧，不进入通用核心。
- 组件站 1.0 先做现有组件的文档 / API / 用法深度（2026-11-23 起 32 个条目：28 个组件与 4 个页面原语），再做目录扩展（P4 已落地 Form、Drawer 底部编排与 DescriptionList）；站点能力（P5）已起步：变更记录与图标参考；范围、阶段与验收见[组件站 1.0](component-site-1.md)。产品仓仍只读，本盘点不构成接入授权。
