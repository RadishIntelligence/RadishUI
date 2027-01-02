---
name: radish-ui
description: >-
  RadishUI design system usage, refactoring workflow, composition rules, anti-pattern guardrails,
  and DOM geometry audit for any web app consuming @radishintelligence/radish-ui-react or
  @radishintelligence/radish-ui-tokens. Use this skill whenever building, refactoring, redesigning,
  polishing, styling, or reviewing UI pages, dashboards, toolbars, cards, forms, modals, or
  responsive layouts.
---

# RadishUI 消费、重构与视觉统一指南

在任何接入 `@radishintelligence/radish-ui-react` / `@radishintelligence/radish-ui-tokens` 的项目中新建或改造页面时，遵循本指南的流程与铁律，避免数据丢失、同排高度错位、卡片层级倒挂、冗余文案与样式覆写问题。

## 1. 先核对当前安装版本与离线契约

1. 查看当前项目的 `package.json` / `package-lock.json` 确认锁定的包版本。
2. 优先读取随包附带的 `node_modules/@radishintelligence/radish-ui-react/dist/llms.txt`（线上见 `https://ui.radishx.com/llms.txt`）核对组件 props 与默认值，不凭记忆猜测属性名。
3. 样式入口只保留一份：`import '@radishintelligence/radish-ui-react/styles.css'`（内部已引入 tokens 并收敛在 `@layer radish`）。若业务方自定义全局元素复位（如 `a { color: inherit; }`、`button { font: inherit; }`），必须放进在 `radish` 之前声明的级联层（如 `@layer reset, radish;`），避免未分层复位压过 `<Button asChild><a>` 或按钮字重。根壳包裹 `<ConfigProvider locale={zhCN}>` 与 `<Toaster />`。

## 2. 存量与 AI 生成页面重构 5 步工作流

改造既有页面或清理“AI 味”原型时，按以下固定顺序推进，不要跳过盘点直接改样式：

1. **先盘点数据与行为契约（动手前必做）**：
   - 列出原页面中的每一项标题、数字、单位、日期、状态、导航项、操作按钮、表单字段、路由与 `data-testid`。
   - 重构后必须逐项保留真实值与交互行为，**绝不编造假指标、假趋势或假卡片来填空白**；没有真实序列数据时不画装饰性小图。
   - 若源页面存在明显数据矛盾（重复菜单、日期冲突、空占位），**在交付报告中指出来，不静默篡改业务数据**。
2. **对照第 3 节八条铁律做反模式快筛**：
   - 先标出具体病灶（如多主按钮竞争、卡片套卡片、工具栏高度不齐、小 Tag 压标题倒挂、复述型副标题/hint、文本无省略裁切、散落硬编码色值/尺寸），再集中修改。
3. **按固定分层顺序修复（顺序不可倒置）**：
   - **空间与主次**：先明确唯一主任务与主内容区，统一使用 `--rd-space-*` 间距阶梯，相关项更近、分组间留出清晰呼吸感，对齐页面左边界。
   - **容器与表面层次**：用 `--rd-bg-app` / `--rd-bg-surface` / `--rd-bg-muted` 与细边框区分层次，拆掉无职责的外套卡片与重复边框。
   - **操作层级与状态语义**：每区域收敛到至多 1 个 `primary` 按钮；顶栏搜索优先用 `Input surface="filled"`、次要动作降为 `ghost`，让主动作自然浮出；`accent` 与业务状态解耦。
   - **排版与对齐**：保持卡片「大 → 中 → 细」、数值列使用等宽数字与单位/时间范围上下文、字段标签对齐控件首行。
   - **细节与动效**：核对空态/加载/错误分支、键盘焦点环、亮暗双主题与 `prefers-reduced-motion`。
4. **在原技术栈内落码**：
   - 复用现有组件与 `--rd-*` 语义 token，不在页面 CSS 散落硬编码颜色或覆写共享控件尺寸变量。
5. **实跑体检与极简复核报告**：
   - 运行第 4 节 `radish-ui-audit` 并对照第 1 步盘点清单逐项确认，交付时简短说明「改前 → 改后」原因、删减项及发现的源数据异常。

## 3. 八条必守视觉与组合铁律

### 铁律 1 · 同排控件高度必须齐平（DR-17）

- 同一水平工具栏、筛选条或表单行中的控件必须共享同一尺度（默认标准密度 `34px`）；高度一致能让视线沿单条水平轴扫过工具栏，避免视觉锯齿。
- **`ToggleGroup` / `TabsList` 与 `Input`、`Select`、`Button` 并排时，必须传 `size="md"`（34px）**。
- `size="sm"`（28–30px）**仅用于**顶栏紧凑开关（如主题切换）或整行均为 `sm` 的副操作栏。

```tsx
// 正确：左右均为 34px，严格齐平
<div className="toolbar">
  <ToggleGroup type="single" size="md" shape="rounded" items={filters} value={cat} onValueChange={setCat} />
  <Input placeholder="筛选…" clearable value={q} onChange={onSearchChange} />
</div>

// 避免：ToggleGroup size="sm" (30px) 并排 Input (34px) 产生 4px 落差
```

### 铁律 2 · 卡片信息层级坚持「大 → 中 → 细」（DR-12）

- 卡片头部以对象名称或主标题为主导，元信息退居辅助，保证快速扫描时第一眼先落到对象本身。
- **优先使用 `<CardHeader title={...} action={<Tag>...</Tag>} />`，或采用「主标题居左 + 精巧 `Tag` / `StatusBadge` 角标居右」同行布局**。
- **禁止**把更小的 `<Tag>` 或分类标签单独压在 `<h3>` 主标题正上方，造成「小 → 大 → 中」视觉倒挂。
- 放入 CSS Grid 卡片中的 `<Tag>` / `<StatusBadge>` 须保持自身内容宽度（不得横向拉满整行）。

```tsx
// 正确：主标题居左 + 分类 Tag 居右 → 摘要 → 细项（大 → 中 → 细）
<Card padding="md">
  <div className="card-head">
    <h3>标识分工</h3>
    <Tag>品牌</Tag>
  </div>
  <p>组织署名、角色与产品图标各自独立。</p>
</Card>

// 避免：<Tag> 单独占第一行压在 <h3> 头顶，形成「小、大、中」倒挂
```

### 铁律 3 · 标题下不配泛泛副标题，控件说明走准入制（DR-01 / DR-18）

- 页面、区域与分组标题下方默认不放复述标题的介绍性副标题（名称与内容本身应足以说明任务）。
- 控件 `hint` / `description` 默认留空，仅在表达以下三类信息时写一句事实：
  1. 不可逆或不可见后果（删除/覆盖范围、是否发通知）；
  2. 标签和选项表达不了的硬约束（字符上限、格式、唯一性、生效范围）；
  3. 失败后的具体改法。
- 禁止写“系统将自动保存”“标准为默认”“请谨慎操作”“此字段不可编辑”等复述型文案。

### 铁律 4 · 状态与中性标签各司其职（DR-10）

- 业务状态（已发布、开发中、失败、警告、维护中）一律用 `StatusBadge`（语义色 `neutral / info / success / warning / danger` + 文字或图标，不只靠颜色区分）；同一状态词在全站保持同一语义色。
- 主题分类、技术栈、属性词一律用中性 `Tag`，不用 `Tag` 伪装状态，也不用 `StatusBadge` 充当普通关键词标签；静态标签保持克制形态，避免被误认为可点按钮。

### 铁律 5 · 单区域唯一主操作 & 静态平铺、交互可辨（DR-02）

- 同一工具栏、卡片或弹窗底栏至多保留 **1 个** `Button variant="primary"`（破坏性确认用 `danger`），其余动作按 `secondary` / `soft` / `ghost` 分层；全排等权高亮会让用户不知先点哪里。
- 顶栏或工具栏同时含搜索框与多个动作时，优先用 `Input surface="filled"` 退后一层、次要动作改用 `ghost`，避免满屏 1px 线框与主按钮抢焦点。
- 链接按钮直接用 `<Button asChild><a ...> / <Link ...></Button>`，不手写第二套按钮 CSS。
- 只读属性与元信息用 `DescriptionList` + `Separator` 平铺展示，不套伪交互卡片；可点击卡片使用 `<Card asChild interactive>` 或明确的 hover / focus 反馈。

### 铁律 6 · 容器有职责，禁止卡片套卡片（DR-06 / DR-08 / DR-14）

- 不在 `Card` 内嵌套无意义的 `Card`；不为列表的每一行逐条套 `Card`；不为填满空白堆砌装饰性 KPI 条或无真实数据源的假图表。
- 数值与统计指标必须附带单位、时间范围或比较依据（DR-14），相关数值对齐且开启等宽数字。
- 扫描型工作台遵循 DR-15（固定标题、筛选栏与 `Pagination`，仅主列表滚动）；阅读与展示页保持单一主滚动所有者。

### 铁律 7 · 标签首行对齐 & 容器自适应（DR-16 / DR-19）

- 字段标签对齐控件首行：单行输入/下拉/开关居中，多行 `Textarea` / `Upload` / 卡片选择组贴顶对齐。
- 响应式同时核验宽度与 `pointer: coarse`（触控热区 ≥ 44×44px，输入与选择器遵循视觉高度例外）。

### 铁律 8 · 绝不覆写共享控件尺寸变量

- 主题、色板、圆角与密度统一通过 `--rd-*` 语义 token、`<Theme>`、`size` 与 `variant` 表达。
- **禁止**在产品页面 CSS 中覆写 `.rd-button` / `.rd-input` / `.rd-toggle-group` 的 `height`、`padding`、`font-size` 或 `--rd-control-height`、`--rd-segmented-*`。
- 显式区分加载、空态与错误（`Spin` / `Skeleton` / `Empty` / `Result` / `InlineAlert`），不把请求失败伪装成空列表；剪贴板复制等操作用 `toast()` 同时覆盖成功与失败分支。

### 附加范式 · AI Agent 协同与审批工作台

构建 AI 助手、建模助手或人机协同工作台时，优先复用 RadishUI 的纯 UI 原语组合（零模型 SDK 与运行时耦合，流式传输与后端逻辑留在消费产品侧）：

- **双栏画布**：用 `Resizable`（默认 `56 / 44`，`stackOnNarrow`）并置左侧对话流与右侧预览/代码画布；长代码与 Diff 审查直接使用 `CodeBlock`（支持 `diff`、`showLineNumbers`、`maxLines` 折叠与一键复制）。
- **对话与思考收敛**：`Conversation` + `Message` 区分 `user` / `assistant` / `system` 角色并借 `ResizeObserver` 自动贴底（用户上翻时不抢滚；勿在流式正文额外包裸 `aria-live`）；异常轮次标 `status="error"`，消息底栏直接组合 `MessageActions`（双层图标复制、重新生成、版本切换、赞/踩原因胶囊与 `quiet` 触屏常显）。轻量思考步骤用 `ReasoningSteps`（支持 `startedAt` 实时计时、单步 `meta`/`duration`，默认 `thinking → done` 自动收敛），需要查看结构化 JSON 参数/结果或失败重试时用 `ToolCall` / `ToolCallGroup`（入参前先脱敏敏感字段）。
- **人工确认与异步流转**：涉及多步执行与审批的计划用 `PlanCard`（DR-12 标题居左 + 状态居右、单主审批支持 `⌘↵`；高风险操作设 `risk="high"` 切危险确认语义，`onApprove` 返回 `Promise` 自动锁定卡片，失败步骤配 `detail` + `onRetryStep`），全局反馈接入 `toast.promise()` 呈现 `loading → success / error`。简单一次性二次确认用 `ConfirmDialog` / `Popconfirm`，勿用 `PlanCard` 代替。
- **指令输入栏**：底部采用 `PromptInput`（`variant="pill"` 浮动底栏、`variant="panel"` 多行工单，输入区自动增高），用 `badge` 标注角色、`attachments` 承接上下文/附件芯片、`commands` 提供 `/` 快捷指令、`streaming` 自动切换停止按钮；顶部停靠时务必设 `menuPlacement="bottom"` 并保证父容器 `overflow: visible`。普通表单字段改用 `Input` / `Textarea`。
- **画布与空间型工作台（preview）**：节点图/流程图/3D 视口类产品可组合 `CanvasStage` + `FloatingRail`（含可物理分离上下文 `pod`）+ `FloatingPanel` / `PanelWell`（磨砂浮层 + 凹陷井槽，自动响应 `prefers-reduced-transparency` 与窄容器底栏自适应）；常规列表与表单后台仍用标准布局与 `NavMenu`。

## 4. 交付前必跑：随包 DOM 几何体检 CLI

修改或新建页面后，启动本地预览服务，运行随包提供的几何体检命令（或直接执行 [check-radish-ui-geometry.mjs](./scripts/check-radish-ui-geometry.mjs)）：

```bash
npx radish-ui-audit \
  --url http://127.0.0.1:4500/ \
  --routes /,/about \
  --viewports 1440x900,390x844 \
  --themes light,dark
```

脚本自动核查以下 9 项并在发现异常时输出具体 DOM 选择器与实测像素值（传 `--strict` 可将 `WARN` 一并转为非零退出；组件展示画廊等有意陈列多变体的局部容器可标记 `data-rd-audit-ignore` 豁免）：

1. **页面横向溢出（`layout-overflow`）**：`scrollWidth > innerWidth + 1`。
2. **DR-17 同排控件高度对齐（`DR-17/toolbar-height-mismatch`）**：同一水平行内相邻 `.rd-toggle-group` / `.rd-tabs-list` / `.rd-input` / `.rd-input-group` / `.rd-select` / `.rd-button` 高度差超出容差。
3. **Tag / StatusBadge 异常拉伸（`tag-stretched`）**：在网格容器中宽度被拉宽至超过父容器 `75%` 且实际文字远窄于外框。
4. **DR-12 卡片「小、大、中」倒挂（`DR-12/card-inverted-hierarchy`）**：`.rd-card` 内独立占行的 `.rd-tag` / `.rd-badge` 压在更大字号标题（`h2`–`h4`）正上方。
5. **最小可见字号底线（`Q05/min-font-size`）**：非角标/键帽可见文字字号低于 `11.5px`。
6. **DR-02 单区域多主按钮（`DR-02/multiple-primary-actions`）**：同一工具栏、卡片或弹层底栏内并排出现 `≥ 2` 个可见 `.rd-button--primary`。
7. **DR-06 卡片套卡片（`DR-06/nested-card`）**：可见 `.rd-card` 嵌套在另一个可见 `.rd-card` 内部。
8. **文字意外裁切（`layout/text-clipped`）**：标题、按钮或标签内容横向溢出容器（`scrollWidth > clientWidth + 2`）且被 `overflow: hidden / clip` 截断而未配置省略号。
9. **控件实测对比度（`color/low-contrast-control`）**：非禁用 `.rd-button` / `.rd-tag` / `.rd-badge` 合成实际背景后的实测 WCAG 2.1 对比度低于 AA 门槛（正文 `4.5:1`，大号 `3.0:1`），自动拦截未分层 CSS 复位覆盖 `@layer radish` 导致的深底深字等问题。

核查通过并对照第 2 步数据盘点清单确认无误后，清理自启的本地预览进程，再交付变更结果。
