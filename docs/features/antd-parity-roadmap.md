# F-05 Antd 级高标准组件库长期建设计划（Phase 1–6）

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
| **Phase 2：表单与选择深度升级** | **2-A**：`Checkbox` `indeterminate` + `CheckboxGroup`、`Input.Password` / `PasswordInput` + `showCount`、`Form` 水平/行内布局与动态 `FormList`；**2-B**：`MultiSelect`、`Cascader`、`Rate`、`ColorPicker` | 2-A 已完成本地实现与 Chrome 验证；2-B 待启动 |
| **Phase 3：日期与时间体系** | `Calendar`（月/年/十年网格键盘导航）、`DatePicker`、`DateRangePicker`（快捷区间预设、禁用规则、双月面板）、`TimePicker`（纯原生 `Intl` 零日期库依赖） | 待启动 |
| **Phase 4：树形与企业级数据引擎** | `Tree`（展开动效、级联半选、搜索高亮）、`TreeSelect`、`DataTable` 引擎化（声明式列、左右固定列、表头筛选、可展开行、树形行、内置空态/加载态）、`Transfer`（穿梭框） | 待启动 |
| **Phase 5：导航、多媒体与信息展示完备** | `Steps`（水平/垂直/点状步骤条）、`NavMenu`（多级可折叠侧栏菜单与收起悬浮子菜单）、`Timeline`、`Statistic`、`Result`、`Image` 预览灯箱、`Progress` 环形/仪表盘、`Tabs` 垂直/可编辑、`Typography` 排版增强、`Drawer` 四方位与尺寸 | 待启动 |
| **Phase 6：旗舰级文档站与 Playground** | 吸收原 F-04 M4：清理内部代号、分离设计系统主站与演示工作台、Bento 实景首页、全站浮动 Theme Studio、可视缩略图目录、企业级综合演练场与交互式 Props Playground | 待启动 |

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

## 验收标准

- 每个 Phase 均须通过：`npm run build`（含 `check:repo`、`test:repo`、`test:workbench`、`test:catalog`、`check:tokens`、`check:search`、`check:notices`、`type-check` 与 Vite 构建）、`npm run pack:verify`、全量 Playwright 交互回归与 1440 / 390 / 320 明暗多端实图核对。
- 关键里程碑节点统一补跑 Safari / Firefox 跨端全量复验；未获明确授权不推送、不发包、不触发生产部署。
