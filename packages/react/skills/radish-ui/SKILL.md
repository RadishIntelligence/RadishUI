---
name: radish-ui
description: >-
  RadishUI design system usage, composition rules, anti-pattern guardrails, and DOM geometry
  audit for any web app consuming @radishintelligence/radish-ui-react or
  @radishintelligence/radish-ui-tokens. Use this skill whenever building, refactoring, styling,
  or reviewing UI pages, toolbars, cards, forms, modals, or responsive layouts.
---

# RadishUI 消费与视觉统一指南

在任何接入 `@radishintelligence/radish-ui-react` / `@radishintelligence/radish-ui-tokens` 的项目中构建或修改页面时，遵守以下规范，避免同排高度错位、卡片层级倒挂、冗余文案与样式覆写问题。

## 1. 先核对当前安装版本与离线契约

1. 查看当前项目的 `package.json` / `package-lock.json` 确认锁定的包版本。
2. 优先读取随包附带的 `node_modules/@radishintelligence/radish-ui-react/dist/llms.txt`（线上见 `https://ui.radishx.com/llms.txt`）核对组件 props 与默认值，不凭记忆猜测属性名。
3. 样式入口只保留一份：`import '@radishintelligence/radish-ui-react/styles.css'`（内部已引入 tokens 并收敛在 `@layer radish`）。根壳包裹 `<ConfigProvider locale={zhCN}>` 与 `<Toaster />`。

## 2. 八条必守视觉与组合铁律

### 铁律 1 · 同排控件高度必须齐平（DR-17）

- 同一水平工具栏、筛选条或表单行中的控件必须共享同一尺度（默认标准密度 `34px`）。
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

- 卡片头部以对象名称或主标题为主导，元信息退居辅助。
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

- 页面、区域与分组标题下方默认不放复述标题的介绍性副标题。
- 控件 `hint` / `description` 默认留空，仅在表达以下三类信息时写一句事实：
  1. 不可逆或不可见后果（删除/覆盖范围、是否发通知）；
  2. 标签和选项表达不了的硬约束（字符上限、格式、唯一性、生效范围）；
  3. 失败后的具体改法。
- 禁止写“系统将自动保存”“标准为默认”“请谨慎操作”“此字段不可编辑”等复述型文案。

### 铁律 4 · 状态与中性标签各司其职（DR-10）

- 业务状态（已发布、开发中、失败、警告、维护中）一律用 `StatusBadge`（语义色 `neutral / info / success / warning / danger` + 文字或图标）。
- 主题分类、技术栈、属性词一律用中性 `Tag`，不用 `Tag` 伪装状态，也不用 `StatusBadge` 充当普通关键词标签。

### 铁律 5 · 单区域唯一主操作 & 静态平铺、交互可辨（DR-02）

- 同一工具栏、卡片或弹窗底栏至多保留 **1 个** `Button variant="primary"`（破坏性确认用 `danger`），其余动作按 `secondary` / `soft` / `ghost` 分层。
- 链接按钮直接用 `<Button asChild><a ...> / <Link ...></Button>`，不手写第二套按钮 CSS。
- 只读属性与元信息用 `DescriptionList` + `Separator` 平铺展示，不套伪交互卡片；可点击卡片使用 `<Card asChild interactive>` 或明确的 hover / focus 反馈。

### 铁律 6 · 容器有职责，禁止卡片套卡片（DR-06 / DR-08）

- 不在 `Card` 内嵌套无意义的 `Card`；不为列表的每一行逐条套 `Card`；不为填满空白堆砌装饰性 KPI 条。
- 扫描型工作台遵循 DR-15（固定标题、筛选栏与 `Pagination`，仅主列表滚动）；阅读与展示页保持单一主滚动所有者。

### 铁律 7 · 标签首行对齐 & 容器自适应（DR-16 / DR-19）

- 字段标签对齐控件首行：单行输入/下拉/开关居中，多行 `Textarea` / `Upload` / 卡片选择组贴顶对齐。
- 响应式同时核验宽度与 `pointer: coarse`（触控热区 ≥ 44×44px，输入与选择器遵循视觉高度例外）。

### 铁律 8 · 绝不覆写共享控件尺寸变量

- 主题、色板、圆角与密度统一通过 `--rd-*` 语义 token、`<Theme>`、`size` 与 `variant` 表达。
- **禁止**在产品页面 CSS 中覆写 `.rd-button` / `.rd-input` / `.rd-toggle-group` 的 `height`、`padding`、`font-size` 或 `--rd-control-height`、`--rd-segmented-*`。
- 显式区分加载、空态与错误（`Spin` / `Skeleton` / `Empty` / `Result` / `InlineAlert`），不把请求失败伪装成空列表；剪贴板复制等操作用 `toast()` 同时覆盖成功与失败分支。

## 3. 交付前必跑：随包 DOM 几何体检 CLI

修改或新建页面后，启动本地预览服务，运行随包提供的几何体检命令（或直接执行 [check-radish-ui-geometry.mjs](./scripts/check-radish-ui-geometry.mjs)）：

```bash
npx radish-ui-audit \
  --url http://127.0.0.1:4500/ \
  --routes /,/about \
  --viewports 1440x900,390x844 \
  --themes light,dark
```

脚本自动核查以下 4 项并在发现异常时输出具体 DOM 选择器与实测像素值：

1. **DR-17 同排控件高度对齐**：同一水平行内相邻 `.rd-toggle-group` / `.rd-tabs-list` / `.rd-input` / `.rd-input-group` / `.rd-select` / `.rd-button` 高度差超出容差。
2. **Tag / StatusBadge 异常拉伸**：在网格容器中宽度被拉宽至超过父容器 `75%` 且实际文字远窄于外框。
3. **DR-12 卡片「小、大、中」倒挂**：`.rd-card` 内独立占行的 `.rd-tag` / `.rd-badge` 压在更大字号标题（`h2`–`h4`）正上方。
4. **响应式与字号底线**：页面横向溢出（`scrollWidth > innerWidth + 1`）以及非角标可见文字字号低于 `11.5px`。

核查通过后清理自启的本地预览进程，再交付变更结果。
