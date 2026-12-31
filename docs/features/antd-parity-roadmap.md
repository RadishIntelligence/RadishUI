---
maintenance: frozen
status: done
---

# F-05 Antd 级高标准组件库长期建设计划（Phase 1–6）

> 历史记录。F-05 记录 2026-12-22 至 23 日 Phase 1–6 的实施和验收。目录状态按 [C-03](component-quality.md) 判定，示例维护见 [E-03](component-site-1.md)。本文中的版本、数量和后续事项均按当时范围理解。

2026-12-22 立项：按萝卜SAMA 战略决定，RadishUI 不再满足于轻量基础组件集，而是正式进入长期深度建设周期——**以 Ant Design（antd）的企业级能力广度与工程深度为功能标尺，结合既有高审美参考体系（shadcn/ui、Radix Themes、Linear / Vercel Geist、HeroUI Pro、beUI Pro、Bencho、BoardUI）的视觉材质与物理动效，打磨旗舰级 React 设计系统与组件库**。

## 核心架构原则（2026-12-22 拍板）

1. **零新增依赖优先**：充分复用既有 `radix-ui@1.8.1` 全部无障碍原语、内置轻量 SVG 图标集（`Icons.tsx`）与原生 `Intl` / 现代 Web API；到 Phase 3 日期时间体系默认自研核心日期网格与 `Intl.DateTimeFormat` 格式化，保持包体精干与零外部许可风险。
2. **高级视觉与动效一以贯之**：所有新组件严格消费 `packages/tokens/src/tokens.json` 语义变量（陶瓷浅色 / 三层炭黑暗色、4 套主题色、5 档圆角、3px 焦点光环、对称进出场动效），全链路覆盖 `prefers-reduced-motion`、`forced-colors` 与 WCAG 2.1 对比度底线。
3. **诚实组件状态双轨制**：继续遵守 `test:catalog` 源码扫描口径——站内真实页面承载的组件标为 `stable`，仅具备组件页完整交互示例与 Playwright 断言的组件诚实标为 `preview`，不为凑数向工作台硬塞无关控件；待生态丰满后于 Phase 6 配套企业级综合演练场与 Playground。
4. **100% 向后兼容**：所有增量能力与既有组件深化均不破坏现有消费方 API 与 DOM 结构。

---

## 长期 6 阶段演进总览

| 阶段 | 核心交付范围 | 当前状态 |
| --- | --- | --- |
| **Phase 1：全局底座与高频基础** | `ConfigProvider`（中英文内置语言包 + 默认配置）、`Badge`（角标/红点/`99+`）、`AvatarGroup`（头像叠堆）、`Spin`（容器级加载遮罩）、`Popconfirm`（原地气泡确认）、`ContextMenu`（右键菜单）、`HoverCard`（悬停预览卡）、`ScrollArea`（克制自定义滚动条） | 已完成本地实现、Chrome 验证与 `dev` 本地提交 |
| **Phase 2：表单与选择深度升级** | **2-A**：`Checkbox` `indeterminate` + `CheckboxGroup`、`Input.Password` / `PasswordInput` + `showCount`、`Form` 水平/行内布局与动态 `FormList`；**2-B**：`MultiSelect`、`Cascader`、`Rate`、`ColorPicker` | 已完成本地实现、Chrome 验证与 `dev` 本地提交（`c3ea01c` / `c706302`） |
| **Phase 3：日期与时间体系** | `Calendar`（月/年/十年网格键盘导航）、`DatePicker`、`DateRangePicker`（快捷区间预设、禁用规则、双月面板）、`TimePicker`（纯原生 `Intl` 零日期库依赖） | 已完成本地实现、Chrome 验证与 `dev` 本地提交（`b819422`） |
| **Phase 4：树形与企业级数据引擎** | `Tree`（展开动效、级联半选、搜索高亮）、`TreeSelect`、`DataTable` 引擎化（声明式列、左右固定列、表头筛选、可展开行、树形行、内置空态/加载态）、`Transfer`（穿梭框） | 已完成本地实现、Chrome 验证与 `dev` 本地提交（`9e85b0e`） |
| **Phase 5：导航、多媒体与信息展示完备** | `Steps`（水平/垂直/点状步骤条）、`NavMenu`（多级可折叠侧栏菜单与收起悬浮子菜单）、`Timeline`、`Statistic`、`Result`、`Image` 预览灯箱、`Progress` 环形/仪表盘、`Tabs` 垂直/可编辑、`Typography` 排版增强、`Drawer` 四方位与尺寸 | 已完成本地实现、Chrome 验证与 `dev` 本地提交（`6f50c10`） |
| **Phase 6：旗舰级文档站与 Playground** | 吸收原 F-04 M4：清理内部代号、分离设计系统主站与演示工作台、Bento 实景首页、全站浮动 Theme Studio、可视缩略图目录、企业级综合演练场与交互式 Props Playground | 已完成本地实现、三端复验与 `dev` 本地提交（`27c11eb`） |

---

## Phase 1：全局底座与高频基础（设计基线）

### 1. 全局配置与国际化：`ConfigProvider`
- 导出 `ConfigProvider`、`useRadishConfig`、`zhCN`、`enUS` 与类型 `RadishLocale`、`ConfigProviderProps`、`ControlSize`。
- 支持配置 `locale`（中/英内置完整组件文案字典，支持局部覆盖）、`size`（默认 `'md'`）、以及可选的 `theme` / `accent` / `radius` / `density` 透传到内部 `<Theme>`。
- 既有组件（`Pagination`、`Toast` / `Toaster`、`Command` / `CommandDialog`、`Combobox`、`Breadcrumb`、`Input` 清除按钮）及新组件 `Popconfirm` 优先读取调用方显式 props，未传时自动读取 `ConfigProvider` 的 `locale` 默认值，未包裹 `ConfigProvider` 时默认 `zhCN`，100% 向后兼容。

### 2. 高频展示与反馈基础：`Badge`、`AvatarGroup`、`Spin`
- **`Badge`**：支持包裹子元素角标定位或独立内联徽标；支持数字 `count` + `overflowCount`（默认 `99`，超出显示 `99+`）、`showZero`、纯红点 `dot`、6 档语义色（`danger` / `accent` / `info` / `success` / `warning` / `neutral`）与可选 `text` 独立状态点。
- **`AvatarGroup`**：包裹多个 `<Avatar>` 自动叠加负间距与表面描边环；支持 `max` 截断并渲染等尺寸 `+N` 溢出头像，统一 `size` 与 `shape`。
- **`Spin`**：支持独立指示器与包裹子树容器遮罩两种模式（`spinning`、`size: 'sm' | 'md' | 'lg'`、`tip`、`delay` 防闪烁延迟），遮罩模式自动维护 `aria-busy`、柔和毛玻璃背景与 `prefers-reduced-motion` 静态降级。

### 3. 高频浮层与滚动原语：`Popconfirm`、`ContextMenu`、`HoverCard`、`ScrollArea`
- **`Popconfirm`**：基于既有 `Popover`，提供原地轻量确认（`title`、`description`、`tone: 'warning' | 'danger' | 'info'`、`confirmLabel` / `cancelLabel`、`onConfirm` 支持同步或 Promise 自动 loading 拦截关闭、`onCancel`、`side` / `align` / `arrow`），焦点管理与回焦保持无滚动保护。
- **`ContextMenu`**：基于 `radix-ui` `ContextMenu`，直接复用 `MenuItem` 契约（图标、链接、禁用、危险项、分组标签、分隔线），支持右键与键盘上下文键唤醒、对称进出场动效。
- **`HoverCard`**：基于 `radix-ui` `HoverCard`，用于链接/头像/实体名称的富内容悬停预览，支持 `openDelay`（默认 `300ms`）、`closeDelay`（默认 `150ms`）、`side` / `align` / `arrow` 与对称进出场动效。
- **`ScrollArea`**：基于 `radix-ui` `ScrollArea`，提供克制细轨道与悬停/滚动显隐滑块，支持 `orientation: 'vertical' | 'horizontal' | 'both'` 与 `maxHeight`。

### 4. Phase 1 验收证据（2026-12-22）
- 零新增运行依赖，目录扩展至 **50 条（41 内部稳定 / 9 预览）**、176 个交互示例、496 行双语 API、219 条行为声明、110 条站内搜索索引。
- `npm run build`（266 文件仓库校验 + 50 项单测 + 类型检查 + 构建）与 `npm run pack:verify`（`@radishintelligence/radish-ui-react` 31 文件 / `55.0 kB`、`dist/index.js` `104.23 kB` / gzip `23.79 kB`）全绿。
- Playwright 45/45 项交互回归全部确认通过；Chrome 1440 / 390 / 320 明暗 9 组实图（`output/f05-p1-qa/shots/`）0 横向溢出、0 `pageerror` 并已完成逐张目视核对。

---

## Phase 2-A：高频表单增强与布局底座（设计基线与验收）

### 1. 输入深化：`PasswordInput` / `Input.Password` 与 `showCount`
- 导出独立 `PasswordInput` 并同时挂载 `Input.Password`（兼顾 tree-shaking 与 Antd 习惯），内置明文/密文切换按钮、`aria-pressed` 与 `ConfigProvider` 国际化标签，支持受控/非受控可见态、`clearable`、`showCount`、`prefix` / `suffix` 与 `FormField` 上下文；`Icons.tsx` 新增内置轻量 `EyeIcon` / `EyeOffIcon` / `PlusIcon` 维持零新增依赖。
- `Input` 与 `Textarea` 均支持 `showCount`（布尔或 `{ formatter }`），未开启增强属性时继续直出纯原生 `<input>` / `<textarea>` 保持 100% 向后兼容；`Textarea` 计数置于底行右对齐，不遮挡原生垂直 resize。

### 2. 多选与半选：`Checkbox` `indeterminate` 与 `CheckboxGroup`
- `Checkbox` 新增 `indeterminate`（同步原生 DOM 半选属性、`aria-checked="mixed"` 与横杠样式），并在 `<CheckboxGroup>` 上下文内自动联动 `checked` / `disabled` / `name` / `onChange`。
- 新增 `CheckboxGroup`（独立目录条目 `checkbox-group`，按诚实双轨制标为 `preview`）：支持受控/非受控、`options` 声明式与 `children` 组合式、`orientation: 'vertical' | 'horizontal'`、批量禁用及 `FormField` 标签/错误关联。

### 3. 表单布局与动态列表：`Form` 布局深化与 `FormList`
- `Form` 扩展 `layout?: 'vertical' | 'horizontal' | 'inline'`（默认 `'vertical'` 零破坏）与 `labelWidth?: number | string`；`horizontal` 布局在 `< 640px` 窄屏自动回退为单列纵向堆叠，防止移动端挤压或溢出。
- 新增泛型 `FormList<T>` 动态条目容器（`items` / `onChange` / `createItem` / `renderItem` / `getKey` / `minItems` / `maxItems` / `reorderable` / `removable` / `addLabel` / `emptyText`），内置 `ConfigProvider` 国际化序号标签与移除后焦点保护（回落相邻移除按钮或添加按钮）。

### 4. Phase 2-A 验收证据（2026-12-23）
- 零新增运行依赖，目录扩展至 **51 条（41 内部稳定 / 10 预览）**、185 个交互示例、540 行双语 API、223 条行为声明、111 条站内搜索索引。
- `npm run build`（266 文件仓库校验 + 50 项单测 + 类型检查 + 构建）与 `npm run pack:verify`（`@radishintelligence/radish-ui-react` 31 文件 / `60.0 kB`、`dist/index.js` `115.93 kB` / gzip `26.54 kB`）全绿。
- Playwright 46/46 项交互回归全部确认通过；Chrome 1440 / 390 / 320 明暗 10 组实图（`output/f05-p2a-qa/shots/`）0 横向溢出、0 `pageerror` 并已完成逐张目视核对。

---

## Phase 2-B：复合选择器与富输入控件（设计基线与验收）

### 1. 多选标签下拉：`MultiSelect`
- 复用并扩展 `Command.tsx` 内部 `SearchableList`（支持 `selectedIds` / `multiSelect` / `onBackspaceEmpty`），无嵌套按钮（触发器采用 `role="combobox"` + `tabIndex` 容器配合独立删除标签与一键清空按钮）。
- 支持分组搜索过滤、`maxTagCount` 超出折叠为 `+N` 胶囊、空搜索 `Backspace` 回删末项、填充表面、禁用态及 `ConfigProvider` 国际化；独立目录条目 `multi-select` 诚实标为 `preview`。

### 2. 多级树形联选：`Cascader`
- 支持树形 `options`、`value: string[]` 受控/非受控路径、`expandTrigger: 'click' | 'hover'`、`changeOnSelect` 任意级选中、自定义 `separator` 与 `displayRender`、一键清空及 `FormField` 关联。
- 完整键盘跨列导航（上下移动跳过禁用项、右键进子列、左键返父列、Enter/Space 确认、Escape 无滚动回焦），320px 窄屏通过面板内部横向滚动保持 0 页面溢出；独立目录条目 `cascader` 诚实标为 `preview`。

### 3. 评分控件：`Rate`
- 基于内置 `StarIcon` 零依赖实现双层叠星，支持 `count`、`allowHalf`（0.5 半星切分）、`allowClear`、`readOnly`、`disabled`、自定义 `character`、`tooltips` 与三档 `size`；单 Tab `role="slider"` 配合方向键/Home/End/数字键 `0–9` 快速评分；独立目录条目 `rate` 诚实标为 `preview`。

### 4. 纯原生取色器：`ColorPicker`
- 零外部依赖纯原生 HSV/HEX 双向换算，提供 2D 饱和度/明度色板（Pointer Capture 拖拽 + 四方向键/Shift 1% 精调）、全光谱色相条、实时校验规范化的 HEX 输入框与预设色卡网格（默认 8 色，可自定义或隐藏），触发器保持紧凑 `fit-content` 宽度；独立目录条目 `color-picker` 诚实标为 `preview`。

### 5. Phase 2-B 验收证据（2026-12-23）
- 零新增运行依赖，目录扩展至 **55 条（41 内部稳定 / 14 预览）**、197 个交互示例、607 行双语 API、235 条行为声明、115 条站内搜索索引。
- `npm run build`（270 文件仓库校验 + 50 项单测 + 类型检查 + 构建）与 `npm run pack:verify`（`@radishintelligence/radish-ui-react` 35 文件 / `69.4 kB`、`dist/index.js` `146.97 kB` / gzip `32.29 kB`）全绿。
- Playwright 47/47 项交互回归全部确认通过；Chrome 1440 / 390 / 320 明暗与浮层展开态 11 组实图（`output/f05-p2b-qa/shots/`）0 横向溢出、0 `pageerror` 并已完成逐张目视核对。

---

## Phase 3：日期与时间体系（设计基线与验收）

### 1. 零依赖纯原生日期时间内核：`dateUtils.ts`
- 全套日期组件统一采用无时区漂移的本地 ISO 字符串 `YYYY-MM-DD` 与 24 小时时间字符串 `HH:mm` / `HH:mm:ss`，借助浏览器原生 `Intl.DateTimeFormat` 实时根据 `ConfigProvider` 生成本地化年月标题、月份表与星期简称，零外部日期库依赖。

### 2. 日历与单日选择：`Calendar`、`DatePicker`
- **`Calendar`**：6×7 固定高度月视图网格，支持月视图 → 12 月年视图 → 十年视图无缝切换；内置 roving tabindex 全套网格键盘导航（方向键、PageUp/PageDown 翻月与 Shift 翻年、Home/End 跳周首尾、Enter/Space 确认），支持 `minDate` / `maxDate` / `disabledDate`、`weekStartsOn` 与底部「今天」快捷按钮。
- **`DatePicker`**：基于 `Popover` + `Calendar`，无嵌套按钮 `role="combobox"` 触发器、支持自定义 `formatDate`、一键清空、`FormField` 关联与关闭无滚动回焦。

### 3. 双月区间与多列时间：`DateRangePicker`、`TimePicker`
- **`DateRangePicker`**：桌面端双月并排联动 + 左侧可选快捷区间预设（`presets`），悬停实时渲染连续区间高亮带，起止反选自动按早到晚排序提交；`< 640px` 窄屏自动收敛为单月视图并将预设折行至顶部，保持零横向溢出。
- **`TimePicker`**：2–3 列（时 / 分 / 可选秒）滚轮选择，支持 `hourStep` / `minuteStep` / `secondStep`、方向键循环步进、底部「此刻」快捷填充与「确定」收口。

### 4. Phase 3 验收证据（2026-12-23）
- 零新增运行依赖，目录扩展至 **59 条（41 内部稳定 / 18 预览，新增 4 条诚实标为 `preview`）**、209 个交互示例、666 行双语 API、247 条行为声明、119 条站内搜索索引。
- `npm run build`（275 文件仓库校验 + 50 项单测 + 类型检查 + 构建）与 `npm run pack:verify`（`@radishintelligence/radish-ui-react` 40 文件 / `77.9 kB`、`dist/index.js` `183.90 kB` / gzip `38.03 kB`）全绿。
- Playwright 48/48 项交互回归全部确认通过；Chrome 1440 / 390 / 320 明暗与浮层展开态 11 组实图（`output/f05-p3-qa/shots/`）0 横向溢出、0 `pageerror` 并已完成逐张目视核对。

---

## Phase 4：树形与企业级数据引擎（设计基线与验收）

### 1. 树形控件与下拉：`Tree`、`TreeSelect`
- **`Tree`**：内置平铺父子索引与完整级联勾选半选算法（支持 `checkStrictly` 解除联动）、搜索过滤自动保留祖先路径并用高对比 `<mark>` 高亮匹配片段、完整 WAI-ARIA `role="tree"` / `role="treeitem"` roving tabindex 键盘导航（方向键展开/收起/跨层、Home/End、Enter 选中、Space 勾选）。
- **`TreeSelect`**：基于 `Popover` 复用 `Tree`，支持单选与多选级联勾选、实时搜索过滤、多选芯片删除、`maxTagCount` `+N` 溢出折叠、一键清空与 `FormField` 自动关联。

### 2. 企业级数据表格引擎：`DataTable`
- 在完整保留既有 `Table` 原语 100% 向后兼容的基础上，新增声明式泛型引擎 `DataTable<T>`：支持列排序（复用 `TableSortButton`）、表头筛选浮层（复选 + 重置/确定）、行多选半选（复用 `TableSelectCheckbox`）、左右固定列（`fixed: 'left' | 'right'`）、独立状态的可展开详情行（`expandable`）与树形子行（`childrenColumnName`）、以及内置 `Spin` 加载遮罩与 `Empty` 空数据态。

### 3. 双栏穿梭框：`Transfer`
- 左右双栏各自独立的全选/半选复选框、已选计数、可选关键词搜索过滤与禁用条目保护；中间提供双向移入/移出按钮，`< 640px` 窄屏自动切换为上下垂直堆叠与纵向箭头，保持零横向溢出。

### 4. Phase 4 验收证据（2026-12-23）
- 零新增运行依赖，目录扩展至 **63 条（41 内部稳定 / 22 预览，新增 4 条诚实标为 `preview`）**、221 个交互示例、745 行双语 API、259 条行为声明、123 条站内搜索索引。
- `npm run build`（279 文件仓库校验 + 50 项单测 + 类型检查 + 构建）与 `npm run pack:verify`（`@radishintelligence/radish-ui-react` 44 文件 / `89.1 kB`、`dist/index.js` `222.86 kB` / gzip `45.64 kB`）全绿。
- Playwright 49/49 项交互回归全部确认通过；Chrome 1440 / 390 / 320 明暗与展开态 10 组实图（`output/f05-p4-qa/shots/`）0 横向溢出、0 `pageerror` 并已完成逐张目视核对。

---

## Phase 5：导航、多媒体与信息展示完备（设计基线与验收）

### 1. 导航与流程组件：`Steps`、`NavMenu`
- **`Steps`**：支持水平、垂直与紧凑点状三种形态，自动根据 `current` 推导 `finish` / `process` / `wait` 状态并允许单项显式覆写 `error`；提供 `onStepClick` 点击跳转、`aria-current="step"` 与 `< 640px` 窄屏水平自动折叠为垂直布局。
- **`NavMenu`**：多级可折叠侧栏导航菜单，支持嵌套子菜单受控/非受控展开、前置图标、状态角标、链接项、禁用态与 `aria-current="page"`；收起态（`collapsed`）自动切换为图标窄轨并在点击分组时弹出悬浮子菜单面板（复用 `Popover`）。

### 2. 信息展示与多媒体组件：`Timeline`、`Statistic`、`Result`、`Image`、`Typography`
- **`Timeline`**：原生 `<ol>` 时间轴，支持 6 档语义节点色、自定义节点图标、`reverse` 倒序排列与 `pending` 末尾进行中旋转指示器。
- **`Statistic`**：内置基于当前语言环境的千分位格式化（`Intl.NumberFormat`）与 `precision` 精度控制、前后缀、`trend` 涨跌语义胶囊（`up` / `down` / `neutral`）及 `loading` 骨架态。
- **`Result`**：内置 `success` / `info` / `warning` / `error` 及 `404` / `403` / `500` 状态图标与等宽状态码徽章，支持主次操作区（`extra`）与明细卡片槽（`children`）。
- **`Image`**：支持尺寸裁剪（`fit`）、圆角、加载失败降级占位（`fallback`）与基于 Radix `Dialog` 的全屏预览灯箱（缩放 `50%–300%`、左右 90° 旋转、Escape 关闭并无滚动回焦）。
- **`Typography`**：提供 `TypographyTitle`（`h1–h5`）、`TypographyText`（行内 `code` / `strong` / `del` / `underline` / 7 档语义色 / 一键复制）与 `TypographyParagraph`（多行截断 `ellipsis`），同时挂载复合入口 `Typography.Title` / `Typography.Text` / `Typography.Paragraph`。

### 3. 既有 `stable` 组件向后兼容深化：`Progress`、`Tabs`、`Drawer`
- **`Progress`**：在保持默认 `type="line"` 零 DOM 变更的前提下新增 `type="circle"` 环形与 `type="dashboard"` 底部开口仪表盘 SVG 形态，支持自定义 `diameter`、`strokeWidth`、`showInfo` 与 `format`。
- **`Tabs`**：新增 `orientation="vertical"` 左侧垂直轨（`< 640px` 自动回退为水平折行）及 `TabsList` 可编辑模式（`editable`、`onAdd`、`onRemove`、单项 `closable={false}` 锁定，采用无嵌套按钮的分段圆角容器并适配 320px 极窄屏多行折行）。
- **`Drawer`**：扩展 `side` 为四方位（`'right' | 'left' | 'top' | 'bottom'`，默认 `'right'`）并新增三档尺寸 `size: 'sm' | 'md' | 'lg'`，补齐四方位对称进退场动效与 `prefers-reduced-motion` 静音。

### 4. Phase 5 验收证据（2026-12-23）
- 零新增运行依赖，目录扩展至 **70 条（41 内部稳定 / 29 预览，新增 7 条诚实标为 `preview`）**、246 个交互示例、842 行双语 API、280 条行为声明、130 条站内搜索索引。
- `npm run build`（286 文件仓库校验 + 50 项单测 + 类型检查 + 构建）与 `npm run pack:verify`（`@radishintelligence/radish-ui-react` 51 文件 / `100.4 kB`、`dist/index.js` `249.69 kB` / gzip `50.86 kB`）全绿。
- Playwright 50/50 项交互回归全部确认通过；Chrome 1440 / 390 / 320 明暗与灯箱展开态 12 组实图（`output/f05-p5-qa/shots/`）0 横向溢出、0 `pageerror` 并已完成逐张目视核对。

---

## Phase 6：旗舰级文档站与 Playground（设计基线与验收）

### 1. 去 Demo 化品牌架构与全站 Theme Studio
- **去内部代号与导航清晰分离**：彻底清理展示站面向外部访问者的内部工程代号（`F-02.4` / `E-03` / `F-01 · C-02` / `M1 视觉基线` 及示例中的内部阶段号）；侧栏以分隔线清晰划分「设计系统」与「演示工作台」，新增独立懒加载路由 `#/playground`（综合演练场）并同步接入 `⌘K` 快捷命令与站内搜索索引（131 条）。
- **全站浮动 `ThemeStudio`（`apps/docs/src/ThemeStudio.tsx`）**：挂载于桌面侧栏顶区与移动顶栏，支持全站实时调节外观（浅/深/系统）、4 套官方主题色（`jade` / `slate` / `cobalt` / `amber`）、5 档全局圆角（`0` / `sm` / `md` / `lg` / `pill`）、3 档界面密度与中英双语切换，并与 `FoundationsPage` 实时双向同步，内置一键复制 `<Theme ...>` 标签与重置默认。

### 2. Bento 实景首页、可视缩略图目录与组件页 Props Playground
- **Bento 实景交互首页（`OverviewPage.tsx`）**：保留语义色板一键复制与快速主题色切换条，新增 4 张全部由共享 `stable` 组件直接渲染的可交互 Bento 舞台卡（触感控件与滑块联动进度、表单与快速直达 Combobox、微冷陶瓷浅色 × 三层炭黑实时材质对照、70 条目诚实双轨指标速览）。
- **可视缩略图目录（`CatalogThumbnails.tsx` + `CatalogPage.tsx`）**：为全部 70 个目录卡片顶部配备响应全站主题色、圆角与明暗模式的纯语义 Token 可视预览缩略图，零额外运行时负担。
- **交互式 Props Playground（`ComponentPlayground.tsx` + `ComponentDetailPage.tsx`）**：为 14 个代表性高频与新组件（`Button`、`Input`、`StatusBadge`、`Badge`、`Progress`、`Slider`、`Switch`、`Rate`、`Steps`、`Statistic`、`Result`、`InlineAlert`、`Avatar`、`Typography`）提供实时调参画布、一键重置与带多角色语法高亮的实时 JSX 代码生成复制。

### 3. 企业级综合演练场（`PlaygroundPage.tsx`）与诚实双轨保持
- 围绕「企业级发布与运营控制台」真实连贯场景，在 `#/playground` 串联展示 `Statistic`、`AvatarGroup`、`Badge`、`NavMenu`（含收起悬浮子菜单）、`Steps`、`TreeSelect`、`MultiSelect`、`DateRangePicker`、`DataTable`（排序/筛选/多选/展开行）、`Popconfirm`、`Timeline`、`Cascader`、`DatePicker`、`TimePicker`、`ColorPicker`、`Rate`、`CheckboxGroup`、`PasswordInput`、`Transfer`、`Image` 灯箱、`Typography`、`Progress` 环形/仪表盘、`Result` 与 `Spin`。
- 在 `scripts/component-catalog.test.mjs` 的 `documentationOnly` 中显式登记 `ComponentPlayground.tsx` 与 `PlaygroundPage.tsx`，明确演练场属于文档展示范畴而非真实业务工作台采用，严格保持 **41 内部稳定 / 29 预览** 的诚实双轨口径。

### 4. Phase 6 验收证据（2026-12-23）
- 零新增运行依赖，目录保持 **70 条（41 内部稳定 / 29 预览）**，站内搜索索引增至 **131 条**（新增 `#/playground`）。
- `npm run build`（291 文件仓库校验 + 50 项单测 + 类型检查 + 构建）与 `npm run pack:verify`（`@radishintelligence/radish-ui-react` 51 文件 / `100.4 kB`、`dist/index.js` `249.69 kB` / gzip `50.86 kB`）全绿。
- Playwright 51/51 项交互回归全部确认通过（全部 70 个组件页 1440 / 390 结构与多角色语法高亮零失败 + 第 51 项 Phase 6 端到端场景全绿）；Chrome 1440 / 390 / 320 明暗 12 组实图（`output/f05-p6-qa/shots/`）0 横向溢出、0 `pageerror` 并已完成逐张目视核对。

---

## 2026-12-23 F-05 全量里程碑三端复验（Chrome / Safari / Firefox）

- **复验基线与环境**：基于 Phase 1–6 全量提交（`27c11eb`）构建生产包，通过本地 preview（`4510`）与无侵入加载期错误注入代理（`4511`），零新增依赖直接驱动本机 **Mozilla Firefox 159.0.1**（headless WebDriver BiDi `9224`）与 **Safari 27.3**（`safaridriver` `4452`，WebDriver BiDi + W3C HTTP）运行同一套全量复验套件（`output/cross-browser-2026-12-23/`）。
- **覆盖范围**：
  - 7 组视口 × 语言 × 主题矩阵（`1440×900` 亮/暗 × 中/英、`390×844` 亮/暗 × 中/英、`320×800` 极窄屏暗色中文），逐一核对 Bento 首页、全站 Theme Studio、70 项可视缩略图目录、`#/playground` 企业级综合演练场、组件页 Props Playground、`#/search`（131 条）及 Workbench 承载页（资源库、文档、320px 单行顶栏）。
  - 双端各自全量遍历全部 **70/70 个组件独立文档页**（`#/components/<id>`），逐页校验示例数量、API 与行为表、全量代码块语法高亮、0 横向溢出与 0 运行时错误。
  - 跨引擎深度交互专项：`Image` 灯箱打开与 `125%` 缩放 + `Escape` 关闭、`PasswordInput` 显隐切换、`DateRangePicker` 双月浮层、`Tree` ARIA 树项、`Steps` 点击切步、`Tabs` 可编辑新增与 `Drawer` 左侧抽屉。
- **复验定位并根治的两项真实跨端问题**：
  1. `ThemeStudio.tsx` 点击「重置」时条件卸载按钮导致 Firefox / Safari 焦点逸出到 `document.body` → 改为常驻按钮（`disabled={isDefault}`）并在重置后将焦点安全托管回弹层容器。
  2. `packages/react/src/Feedback.tsx` 的 `StackedToastItem` 在未聚焦状态下按 `Escape` 会与当前活跃的 `Popover`（如 `Theme Studio`）抢占退场事件 → 为 `StackedToastItem` 补充焦点守卫（仅焦点位于 Toast 区域内时由 Toast 消费 `Escape`），并在 `App.tsx` 让 `ThemeStudio` 实时调参静默保存，避免遮挡与按键争抢。
- **最终结果与实图**（已随跨端修复本地提交 `35396cd`）：
  - **Chrome（Playwright）**：**51 / 51** 通过；
  - **Firefox 159.0.1（WebDriver BiDi）**：**165 / 165** 通过（0 失败、0 溢出、0 加载期与交互期错误）；
  - **Safari 27.3（safaridriver）**：**165 / 165** 通过（0 失败、0 溢出、0 加载期与交互期错误）；
  - 双端合计 **330 / 330** 全部通过，16 张真实 Firefox / Safari 关键页实图（`output/cross-browser-2026-12-23/firefox/` 与 `safari/`）已目视核对一致；全部临时端口（`4510` / `4511` / `9224` / `4452`）与临时 Firefox profile 均已清理。
- **仍未覆盖边界**：真实屏幕阅读器（VoiceOver / NVDA）、Windows 真实高对比、实体移动设备与真实浏览器 200% 整页缩放仍为长期未覆盖项，不据此扩大支持声明。

---

## 验收标准

- 每个 Phase 均须通过：`npm run build`（含 `check:repo`、`test:repo`、`test:workbench`、`test:catalog`、`check:tokens`、`check:search`、`check:notices`、`type-check` 与 Vite 构建）、`npm run pack:verify`、全量 Playwright 交互回归与 1440 / 390 / 320 明暗多端实图核对。
- 关键里程碑节点统一补跑 Safari / Firefox 跨端全量复验；未获明确授权不推送、不发包、不触发生产部署。
