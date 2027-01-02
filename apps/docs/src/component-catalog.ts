export type ComponentGroupId = 'actions' | 'fields' | 'selection' | 'feedback' | 'navigation' | 'primitives';
export type ComponentStatus = 'stable' | 'preview';

export interface ComponentEntry {
  id: string;
  name: string;
  group: ComponentGroupId;
  /** 中文摘要；目录、组件页与站点搜索共同消费。 */
  summary: string;
  /** 英文摘要，与 `summary` 同源维护；英文切换下由目录、组件页与搜索展示。 */
  summaryEn: string;
  /**
   * `stable` 已被工作台或站内真实页面采用。`preview` 尚无真实页面采用，示例和演练场不计入。
   * `test:catalog` 扫描站内真实页面的导入，保持状态与实际承载一致。
   */
  status: ComponentStatus;
  detail: boolean;
}

export const componentGroups: readonly { id: ComponentGroupId; label: string; labelEn: string }[] = [
  { id: 'actions', label: '操作', labelEn: 'Actions' },
  { id: 'fields', label: '字段', labelEn: 'Fields' },
  { id: 'selection', label: '选择', labelEn: 'Choice' },
  { id: 'feedback', label: '反馈', labelEn: 'Feedback' },
  { id: 'navigation', label: '导航', labelEn: 'Navigation' },
  { id: 'primitives', label: '页面原语', labelEn: 'Page primitives' },
] as const;

/**
 * The component catalog is the single source for navigation and search.
 * `detail` marks entries with a dedicated documentation page; the remaining
 * entries still point at the current single-page reference until they migrate.
 */
export const componentCatalog: readonly ComponentEntry[] = [
  {
    id: 'button', name: 'Button', group: 'actions', status: 'stable', detail: true,
    summary: '七档操作层级（含 soft / outline / danger-soft）与 sm / md / lg 三档尺寸；loading 保留焦点并拦截重复激活。',
    summaryEn: 'Seven action variants (including soft / outline / danger-soft) and sm / md / lg sizes; loading keeps focus and blocks repeated activation.',
  },
  {
    id: 'icon-button', name: 'IconButton', group: 'actions', status: 'stable', detail: true,
    summary: '纯图标按钮，label 必填；默认 ghost，继承 Button 的尺寸、loading 与焦点。',
    summaryEn: 'Icon-only button with a required label; ghost by default, inheriting Button\'s sizes, loading, and focus behavior.',
  },
  {
    id: 'form-field', name: 'FormField', group: 'fields', status: 'stable', detail: true,
    summary: '字段标签、说明与错误关联；Input / Textarea / Select 自动读取字段上下文。',
    summaryEn: 'Associates field labels, hints, and errors; Input / Textarea / Select read the field context automatically.',
  },
  {
    id: 'form', name: 'Form', group: 'fields', status: 'stable', detail: true,
    summary: '原生 form 语义与提交门禁：支持 vertical / horizontal / inline 布局、动态列表 FormList 与首个错误字段聚焦；不渲染错误文案。',
    summaryEn: 'Native form semantics and submission gate supporting vertical / horizontal / inline layouts, dynamic FormList rows, and first-error focus without rendering error copy.',
  },
  {
    id: 'input', name: 'Input', group: 'fields', status: 'stable', detail: true,
    summary: '单行文本输入，支持 outline / filled 表面、前后缀、一键清除、showCount 字数统计与 Input.Password 密码显隐。',
    summaryEn: 'Single-line text input with outline / filled surfaces, affixes, one-click clear, showCount character counter, and Input.Password visibility toggle.',
  },
  {
    id: 'input-number', name: 'InputNumber', group: 'fields', status: 'stable', detail: true,
    summary: '受控数字输入与步进：min / max / step、方向键与失焦钳制；上下按钮不占 Tab。',
    summaryEn: 'Controlled numeric input and stepping: min / max / step, arrow keys, and clamping on blur; the up and down buttons stay out of the Tab order.',
  },
  {
    id: 'textarea', name: 'Textarea', group: 'fields', status: 'stable', detail: true,
    summary: '多行文本输入，支持 showCount 字数统计、只读、禁用与字段错误；保留垂直 resize。',
    summaryEn: 'Multiline text input supporting showCount character counts, read-only, disabled, and field errors while preserving vertical resize.',
  },
  {
    id: 'input-otp', name: 'InputOTP', group: 'fields', status: 'preview', detail: true,
    summary: '六位验证码输入，自动前进、粘贴与逐格错误关联；Enter 回调可接管提交。',
    summaryEn: 'Six-digit verification code input with automatic advance, paste handling, and per-cell error association; an Enter callback can take over submission.',
  },
  {
    id: 'select', name: 'Select', group: 'fields', status: 'stable', detail: true,
    summary: '受控选择器，支持选项分组、项前图标、键盘高亮与字段关联；chrome 用 sm，表单用 md。',
    summaryEn: 'Controlled select supporting option groups, leading icons, keyboard highlighting, and field association; sm for chrome, md for forms.',
  },
  {
    id: 'combobox', name: 'Combobox', group: 'fields', status: 'stable', detail: true,
    summary: '可搜索单选选择器，支持分组、关键词过滤、键盘高亮与 FormField 上下文关联。',
    summaryEn: 'Searchable single-select combobox supporting groups, keyword filtering, keyboard navigation, and FormField context.',
  },
  {
    id: 'multi-select', name: 'MultiSelect', group: 'fields', status: 'stable', detail: true,
    summary: '可搜索多选标签下拉，支持分组过滤、+N 溢出折叠、Backspace 回删末项、一键清空与 FormField 关联。',
    summaryEn: 'Searchable multi-select tag dropdown with grouped filtering, +N overflow folding, Backspace removal, one-click clear, and FormField context.',
  },
  {
    id: 'cascader', name: 'Cascader', group: 'fields', status: 'preview', detail: true,
    summary: '多级树形联选面板，支持点击/悬停展开、任意级选中、方向键跨列导航与自定义路径渲染。',
    summaryEn: 'Multi-level hierarchical cascader supporting click or hover expansion, change-on-select, cross-column keyboard navigation, and custom path display.',
  },
  {
    id: 'slider', name: 'Slider', group: 'fields', status: 'stable', detail: true,
    summary: '单值与区间滑块，支持步进、方向键微调、触控热区与 FormField 错误关联。',
    summaryEn: 'Single-value and range slider supporting stepping, arrow-key nudging, coarse-pointer hit targets, and FormField validation.',
  },
  {
    id: 'color-picker', name: 'ColorPicker', group: 'fields', status: 'preview', detail: true,
    summary: '零依赖纯原生颜色选择器，内置 2D HSV 色板、色相滑块、HEX 输入校验与预设色卡。',
    summaryEn: 'Zero-dependency native color picker with a 2D HSV saturation/value board, hue bar, validated HEX input, and preset swatches.',
  },
  {
    id: 'calendar', name: 'Calendar', group: 'fields', status: 'preview', detail: true,
    summary: '零外部日期库的纯原生 Intl 日历，支持月 / 年 / 十年视图切换、禁用规则与网格键盘导航。',
    summaryEn: 'Zero-dependency native Intl calendar supporting day, month, and decade views, disabled rules, and grid keyboard navigation.',
  },
  {
    id: 'date-picker', name: 'DatePicker', group: 'fields', status: 'preview', detail: true,
    summary: '基于 Calendar 的单日选择器，支持 ISO 本地日期值、禁用范围、自定义展示格式与一键清空。',
    summaryEn: 'Single-date picker built on Calendar with ISO local date values, disabled bounds, custom formatting, and one-click clear.',
  },
  {
    id: 'date-range-picker', name: 'DateRangePicker', group: 'fields', status: 'stable', detail: true,
    summary: '双月联动日期区间选择器，支持悬停区间预览、快捷预设、自动起止排序与窄屏单月自适应。',
    summaryEn: 'Dual-month date range picker with hover preview highlighting, preset shortcuts, automatic endpoint ordering, and narrow-screen fallback.',
  },
  {
    id: 'time-picker', name: 'TimePicker', group: 'fields', status: 'preview', detail: true,
    summary: '纯原生多列时间选择器，支持时 / 分 / 秒步进列、此刻快捷填充、键盘上下移动与一键清空。',
    summaryEn: 'Native multi-column time picker supporting hour, minute, and second step lists, quick now fill, arrow-key navigation, and one-click clear.',
  },
  {
    id: 'tree-select', name: 'TreeSelect', group: 'fields', status: 'preview', detail: true,
    summary: '树形下拉选择器，支持单选与多选级联勾选、实时搜索高亮、+N 标签折叠与 FormField 关联。',
    summaryEn: 'Hierarchical tree dropdown supporting single or cascaded multi-select, live search highlighting, +N tag folding, and FormField context.',
  },
  {
    id: 'tag-input', name: 'TagInput', group: 'fields', status: 'stable', detail: true,
    summary: '标签草稿与去重、删除；Enter / 按钮添加，空输入 Backspace 移除末项。',
    summaryEn: 'Tag drafts with deduplication and removal; Enter or the add button commits a draft, and Backspace on an empty input removes the last tag.',
  },
  {
    id: 'upload', name: 'Upload', group: 'fields', status: 'stable', detail: true,
    summary: '文件附件字段：选择或拖入文件，展示名称 / 大小并可移除；类型、大小、数量校验与进度由调用方维护。',
    summaryEn: 'File attachment field: select or drop files, list names / sizes with removal; the caller owns type, size, count validation and progress.',
  },
  {
    id: 'radio-group', name: 'RadioGroup', group: 'selection', status: 'stable', detail: true,
    summary: '少量选项的单选；方向键移动即选中，FormField 内自动关联标签与错误。',
    summaryEn: 'Single choice among a few options; arrow keys move and select, and FormField associates the label and error automatically.',
  },
  {
    id: 'avatar', name: 'Avatar', group: 'selection', status: 'stable', detail: true,
    summary: '首字 / 图片头像与 AvatarGroup 叠堆（支持 max 与 +N 溢出胶囊），三档尺寸；纯展示不进入 Tab 顺序。',
    summaryEn: 'Initial- or image-based avatar and AvatarGroup stacking (with max and +N overflow pill), three sizes; purely presentational and stays out of the Tab order.',
  },
  {
    id: 'badge', name: 'Badge', group: 'selection', status: 'stable', detail: true,
    summary: '数字角标、99+ 封顶、状态红点与行内状态点；六档语义色，区分于文字状态标签 StatusBadge。',
    summaryEn: 'Numeric badge, 99+ overflow cap, status dot, and inline status indicator across six semantic tones, distinct from StatusBadge.',
  },
  {
    id: 'tag', name: 'Tag', group: 'selection', status: 'stable', detail: true,
    summary: '中性标签文本；纯展示，状态语义用 StatusBadge 而不是 Tag。',
    summaryEn: 'Neutral tag text; purely presentational, so use StatusBadge rather than Tag for status semantics.',
  },
  {
    id: 'kbd', name: 'Kbd', group: 'selection', status: 'stable', detail: true,
    summary: '键盘快捷键帽原语，采用原生 <kbd> 与等宽字体，支持 sm / md 尺寸与明暗/高对比语义。',
    summaryEn: 'Keyboard shortcut cap primitive using native <kbd> with monospace styling, sm / md sizes, and light, dark, and high-contrast semantics.',
  },
  {
    id: 'toggle-group', name: 'ToggleGroup', group: 'selection', status: 'stable', detail: true,
    summary: '单选 / 多选的分段切换；单选方向键即选中，多选以 aria-pressed 表达。',
    summaryEn: 'Segmented single- or multi-select toggle; in single mode, arrow keys select, and multi-select expresses state with aria-pressed.',
  },
  {
    id: 'checkbox', name: 'Checkbox', group: 'selection', status: 'stable', detail: true,
    summary: '原生复选框与键盘行为，支持 indeterminate 半选态与 CheckboxGroup 上下文联动。',
    summaryEn: 'Native checkbox and keyboard behavior supporting indeterminate state and CheckboxGroup context integration.',
  },
  {
    id: 'checkbox-group', name: 'CheckboxGroup', group: 'selection', status: 'preview', detail: true,
    summary: '受控/非受控多选复选组，支持 options 声明与 children 组合、水平/垂直排布、批量禁用与 FormField 语义关联。',
    summaryEn: 'Controlled or uncontrolled checkbox group supporting declarative options, composed Checkbox children, vertical/horizontal layout, and FormField semantics.',
  },
  {
    id: 'rate', name: 'Rate', group: 'selection', status: 'preview', detail: true,
    summary: '星级与自定义符号评分，支持 0.5 半星、再次点击清除、只读展示、语义提示与键盘微调。',
    summaryEn: 'Star or custom-character rating supporting half steps, clear-on-repeat, read-only display, semantic tooltips, and keyboard stepping.',
  },
  {
    id: 'transfer', name: 'Transfer', group: 'selection', status: 'preview', detail: true,
    summary: '左右双栏穿梭框，支持全选半选联动、双栏搜索过滤、禁用条目与窄屏垂直堆叠自适应。',
    summaryEn: 'Dual-pane transfer list with select-all indeterminate checkboxes, per-pane search, disabled items, and vertical stacking on narrow screens.',
  },
  {
    id: 'switch', name: 'Switch', group: 'selection', status: 'stable', detail: true,
    summary: '即时布尔开关；Space / Enter 切换，标签由调用方显式关联。',
    summaryEn: 'Boolean switch that applies immediately; Space / Enter toggles, and the caller associates the label explicitly.',
  },
  {
    id: 'tabs', name: 'Tabs', group: 'selection', status: 'stable', detail: true,
    summary: 'tab / tabpanel 关联、方向键、垂直排布与可编辑增删标签；列表在窄屏可换行。',
    summaryEn: 'tab / tabpanel association, arrow keys, vertical orientation, and editable add/remove tabs; the list wraps on narrow screens.',
  },
  {
    id: 'status-badge', name: 'StatusBadge', group: 'selection', status: 'stable', detail: true,
    summary: 'neutral / info / success / warning / danger 状态标签；文字与图标由调用方提供。',
    summaryEn: 'neutral / info / success / warning / danger status labels; the caller provides the text and icon.',
  },
  {
    id: 'dialog', name: 'Dialog', group: 'feedback', status: 'stable', detail: true,
    summary: '受控对话框，Escape、焦点约束、初始焦点与关闭回焦。',
    summaryEn: 'Controlled dialog with Escape, focus containment, initial focus, and focus return on close.',
  },
  {
    id: 'confirm-dialog', name: 'ConfirmDialog', group: 'feedback', status: 'stable', detail: true,
    summary: '基于 Dialog 的确认组合；初始焦点取消，loading 时拦截关闭。',
    summaryEn: 'Confirmation built on Dialog; initial focus is on cancel, and loading blocks dismissal.',
  },
  {
    id: 'accordion', name: 'Accordion', group: 'feedback', status: 'stable', detail: true,
    summary: '单选 / 多选折叠面板；标题按钮与内容区域由 Radix 维护。',
    summaryEn: 'Single- or multiple-open accordion; Radix maintains the trigger buttons and content regions.',
  },
  {
    id: 'drawer', name: 'Drawer', group: 'feedback', status: 'stable', detail: true,
    summary: '与 Dialog 同一合同的四方位（右 / 左 / 顶 / 底）抽屉与 sm / md / lg 三档尺寸；适合辅助内容与移动编排。',
    summaryEn: 'Four-sided (right, left, top, bottom) drawer with sm / md / lg sizes sharing the Dialog contract.',
  },
  {
    id: 'menu', name: 'Menu', group: 'feedback', status: 'stable', detail: true,
    summary: '触发器具名菜单，支持禁用、危险项、链接与分隔；焦点由行为基础维护。',
    summaryEn: 'Named menu on a trigger, supporting disabled items, danger items, links, and separators; focus is maintained by the behavior foundation.',
  },
  {
    id: 'popover', name: 'Popover', group: 'feedback', status: 'stable', detail: true,
    summary: '轻交互浮层面板，支持方位、对齐、箭头、碰撞避让与对称进出动效；Escape 或点击外部关闭并回焦。',
    summaryEn: 'Lightweight interactive overlay supporting side, alignment, arrow, collision avoidance, and symmetric motion; Escape or outside click closes and returns focus.',
  },
  {
    id: 'popconfirm', name: 'Popconfirm', group: 'feedback', status: 'stable', detail: true,
    summary: '原地轻量气泡确认，支持 warning / danger / info 语义与异步 Promise 自动 loading 拦截关闭。',
    summaryEn: 'Inline popover confirmation supporting warning, danger, and info tones plus automatic async Promise loading states.',
  },
  {
    id: 'context-menu', name: 'ContextMenu', group: 'feedback', status: 'stable', detail: true,
    summary: '右键上下文菜单，复用 MenuItem 契约（图标、链接、禁用、危险与分隔线）与对称进出动效。',
    summaryEn: 'Right-click context menu sharing the MenuItem contract (icons, links, disabled, danger, separators) and symmetric overlay motion.',
  },
  {
    id: 'hover-card', name: 'HoverCard', group: 'feedback', status: 'preview', detail: true,
    summary: '富内容悬停预览卡片，支持展开/收起延迟、方位对齐与对称进出动效。',
    summaryEn: 'Rich preview card shown on hover or focus with configurable open/close delays, placement, and symmetric motion.',
  },
  {
    id: 'inline-alert', name: 'InlineAlert', group: 'feedback', status: 'stable', detail: true,
    summary: '持久的上下文提示；danger 用 alert，其余状态用 status 播报。',
    summaryEn: 'Persistent contextual alert; danger is announced with alert, and the other tones with status.',
  },
  {
    id: 'empty', name: 'Empty', group: 'feedback', status: 'stable', detail: true,
    summary: '空结果 / 首次使用提示：图标、标题、说明与操作；行内与居中两种对齐，可填满列表区域。',
    summaryEn: 'Empty-result or first-use state: icon, title, description, and action; start or center alignment, and it can fill the list area.',
  },
  {
    id: 'result', name: 'Result', group: 'feedback', status: 'stable', detail: true,
    summary: '结果状态页：支持 success / info / warning / error / 404 / 403 / 500 内置图标、说明、操作区与明细区域。',
    summaryEn: 'Outcome status view with built-in icons for success, info, warning, error, 404, 403, and 500 plus actions and detail content.',
  },
  {
    id: 'skeleton', name: 'Skeleton', group: 'feedback', status: 'stable', detail: true,
    summary: '静态占位，aria-hidden；由外层 aria-busy / status 说明加载中。',
    summaryEn: 'Static placeholder with aria-hidden; the surrounding aria-busy / status communicates loading.',
  },
  {
    id: 'progress', name: 'Progress', group: 'feedback', status: 'stable', detail: true,
    summary: '线性、环形与仪表盘进度指示，支持确定态与不定态、五档语义色阶及自定义数值格式。',
    summaryEn: 'Linear, circular, and dashboard progress indicators supporting determinate/indeterminate modes, five semantic tones, and custom formatting.',
  },
  {
    id: 'spin', name: 'Spin', group: 'feedback', status: 'stable', detail: true,
    summary: '独立加载指示器与容器级半透明遮罩，支持延迟防闪烁、提示文案、aria-busy 与减少动效降级。',
    summaryEn: 'Standalone spinner and container loading overlay with anti-flicker delay, tip copy, aria-busy, and reduced-motion fallback.',
  },
  {
    id: 'toast', name: 'Toast', group: 'feedback', status: 'stable', detail: true,
    summary: '提供堆叠队列 Toaster、命令式 toast() 与 toast.promise() 异步流转 API（含加载态、语义层级与操作按钮），并保留受控单条 Toast 兼容；F8 进入、关闭回焦并自动消失。',
    summaryEn: 'Provides the stacked Toaster queue, imperative toast(), and async toast.promise() flow (with loading states, semantic tones, and action buttons) alongside the controlled Toast; F8 enters, closing returns focus, and items dismiss automatically.',
  },
  {
    id: 'tooltip', name: 'Tooltip', group: 'feedback', status: 'stable', detail: true,
    summary: '短文字提示，补充可访问名称；不替代 label、字段帮助或必要操作入口。',
    summaryEn: 'Short text hint that supplements an accessible name; it does not replace a label, field help, or a required action entry point.',
  },
  {
    id: 'pagination', name: 'Pagination', group: 'navigation', status: 'stable', detail: true,
    summary: '页码、页大小与跳页；桌面 / 移动尺度随密度，单页渐进披露。',
    summaryEn: 'Page numbers, page size, and jump; desktop / mobile sizing follows density, and single-page states use progressive disclosure.',
  },
  {
    id: 'table-of-contents', name: 'TableOfContents', group: 'navigation', status: 'stable', detail: true,
    summary: '文档目录，当前章节用 aria-current；hrefFor 与 onNavigate 交回页面处理。',
    summaryEn: 'Document outline with aria-current on the current section; hrefFor and onNavigate leave navigation to the page.',
  },
  {
    id: 'breadcrumb', name: 'Breadcrumb', group: 'navigation', status: 'stable', detail: true,
    summary: '层级路径导航，原生 nav / ol 语义；当前页用 aria-current="page"，支持链接、按钮回调与自定义分隔符。',
    summaryEn: 'Hierarchical path navigation with native nav / ol semantics; marks the active item with aria-current="page" and supports links, button callbacks, and custom separators.',
  },
  {
    id: 'command', name: 'Command', group: 'navigation', status: 'stable', detail: true,
    summary: '内嵌命令列表与 ⌘K 快捷命令面板 CommandDialog，支持分组、快捷键提示、键盘导航与无滚动回焦。',
    summaryEn: 'Inline command list and ⌘K CommandDialog palette with grouping, shortcut hints, keyboard navigation, and scroll-safe focus return.',
  },
  {
    id: 'steps', name: 'Steps', group: 'navigation', status: 'stable', detail: true,
    summary: '多步骤流程条：支持水平 / 垂直 / 点状形态、错误与完成状态、可点击切换及窄屏自动纵向折叠。',
    summaryEn: 'Multi-step progress indicator supporting horizontal, vertical, and dot variants, error/finish states, step click navigation, and mobile stacking.',
  },
  {
    id: 'nav-menu', name: 'NavMenu', group: 'navigation', status: 'preview', detail: true,
    summary: '多级可折叠侧栏导航菜单：支持嵌套子菜单、角标、链接项及收起态浮层子菜单。',
    summaryEn: 'Collapsible multi-level sidebar navigation menu supporting nested submenus, badges, links, and collapsed popover submenus.',
  },
  {
    id: 'card', name: 'Card', group: 'primitives', status: 'stable', detail: true,
    summary: '内容表面：默认、muted 与 app 三种角色，支持交互态、asChild 与 CardHeader / CardBody / CardFooter 复合插槽。',
    summaryEn: 'Content surface with default, muted, and app roles, supporting interactive elevation, asChild, and CardHeader / CardBody / CardFooter slots.',
  },
  {
    id: 'section', name: 'Section', group: 'primitives', status: 'stable', detail: true,
    summary: '页面分区：标题、eyebrow、说明与 sm / md 两档。',
    summaryEn: 'Page section: title, eyebrow, description, and sm / md sizes.',
  },
  {
    id: 'description-list', name: 'DescriptionList', group: 'primitives', status: 'stable', detail: true,
    summary: '元数据描述列表：原生 dl 语义、标签 / 值成对；窄栏次要信息排版，值可为状态或标签。',
    summaryEn: 'Metadata description list: native dl semantics with label / value pairs; narrow-column layout for secondary information, where values can be a status or a tag.',
  },
  {
    id: 'table', name: 'Table', group: 'primitives', status: 'stable', detail: true,
    summary: '原生表格：可访问名称、可选吸顶表头、组件级密度与可组合列排序 / 多选复选框原语。',
    summaryEn: 'Native table with an accessible name, optional sticky header, component density, and composable sort / row-selection primitives.',
  },
  {
    id: 'tree', name: 'Tree', group: 'primitives', status: 'preview', detail: true,
    summary: '树形控件：支持展开动效、级联勾选与半选联动、搜索关键词高亮与完整 tree 键盘导航。',
    summaryEn: 'Hierarchical tree view with expand motion, cascaded check/indeterminate state, search highlighting, and full tree keyboard navigation.',
  },
  {
    id: 'data-table', name: 'DataTable', group: 'primitives', status: 'stable', detail: true,
    summary: '声明式企业级数据表格：支持列排序、表头筛选、左右固定列、行多选、可展开行、树形子行与内置空态/加载态。',
    summaryEn: 'Declarative data table engine with sorting, column filters, left/right fixed columns, row selection, expandable rows, tree rows, and built-in loading/empty states.',
  },
  {
    id: 'timeline', name: 'Timeline', group: 'primitives', status: 'stable', detail: true,
    summary: '垂直时间轴：支持六档语义节点色、自定义图标、倒序排列与进行中加载尾节点。',
    summaryEn: 'Vertical timeline supporting six semantic dot tones, custom icons, reverse ordering, and a pending loading tail node.',
  },
  {
    id: 'statistic', name: 'Statistic', group: 'primitives', status: 'stable', detail: true,
    summary: '指标数值展示原语：内置本地化千分位、md / lg 尺度、soft / subtle 趋势胶囊、上下文说明与底部插槽。',
    summaryEn: 'Metric figure primitive with localized number formatting, md / lg scales, soft / subtle trend pills, context captions, and footer slots.',
  },
  {
    id: 'sparkline', name: 'Sparkline', group: 'primitives', status: 'preview', detail: true,
    summary: '零依赖纯 SVG 微型趋势图：支持 tick 竖线与 dot 点阵双形态、聚焦区间语义着色、时间粒度标注与空数据零渲染保护。',
    summaryEn: 'Zero-dependency SVG micro-chart supporting tick bars and dot matrices, focused highlight ranges, period captions, and no-fake-chart empty handling.',
  },
  {
    id: 'image', name: 'Image', group: 'primitives', status: 'preview', detail: true,
    summary: '多媒体图片与内置预览灯箱：支持缩放、左右旋转、加载失败回退与无滚动回焦。',
    summaryEn: 'Media image with a built-in lightbox preview supporting zoom, rotation, error fallback, and scroll-safe focus return.',
  },
  {
    id: 'typography', name: 'Typography', group: 'primitives', status: 'stable', detail: true,
    summary: '排版增强原语：提供 Title / Text / Paragraph、七档语义色、行内代码、多行截断与一键复制。',
    summaryEn: 'Typography primitives providing Title, Text, and Paragraph with semantic tones, inline code, multi-line ellipsis, and one-click copy.',
  },
  {
    id: 'separator', name: 'Separator', group: 'primitives', status: 'stable', detail: true,
    summary: '水平或垂直语义分隔线，支持 decorative 控制是否向辅助技术暴露分隔角色。',
    summaryEn: 'Horizontal or vertical semantic divider, with decorative controlling whether the separator role is exposed to assistive technology.',
  },
  {
    id: 'theme', name: 'Theme', group: 'primitives', status: 'stable', detail: true,
    summary: '运行时主题配置壳：声明式设置亮暗外观、主题色、圆角与密度，支持嵌套隔离与 asChild。',
    summaryEn: 'Runtime theme configuration shell that declaratively sets light/dark mode, accent, radius, and density with nested isolation and asChild support.',
  },
  {
    id: 'config-provider', name: 'ConfigProvider', group: 'primitives', status: 'stable', detail: true,
    summary: '全局配置与国际化提供者：一键切换内置 zhCN / enUS 组件文案字典，支持默认尺寸与嵌套主题。',
    summaryEn: 'Global configuration and locale provider switching built-in zhCN / enUS component dictionaries, default control size, and scoped theme options.',
  },
  {
    id: 'scroll-area', name: 'ScrollArea', group: 'primitives', status: 'stable', detail: true,
    summary: '克制细轨道自定义滚动区域，支持垂直、水平与双向滚动、悬停/常驻显示策略及边缘渐隐遮罩。',
    summaryEn: 'Restrained custom scrollbar container supporting vertical, horizontal, and bidirectional scrolling, hover or persistent visibility, and optional edge fade masks.',
  },
  {
    id: 'code-block', name: 'CodeBlock', group: 'primitives', status: 'stable', detail: true,
    summary: '零高亮器依赖的代码与 Diff 展示原语：支持文件头、等宽行号、高亮行、折叠展开与双层叠化一键复制。',
    summaryEn: 'Zero-highlighter code and diff primitive with file header, tabular line numbers, line highlights, collapsible overflow, and icon-swap copy.',
  },
  {
    id: 'resizable', name: 'Resizable', group: 'primitives', status: 'stable', detail: true,
    summary: '可拖拽双栏分割容器：支持水平/垂直方向、方向键与 Shift 精细调节、双击重置及窄容器自动纵向折叠。',
    summaryEn: 'Draggable split-pane container supporting horizontal and vertical layouts, arrow-key and Shift fine stepping, double-click reset, and narrow-container stacking.',
  },
  {
    id: 'prompt-input', name: 'PromptInput', group: 'fields', status: 'stable', detail: true,
    summary: '面向指令与 AI 对话的组合输入原语：支持 pill / panel 形态、前置助手徽章、/ 快捷命令弹层与流式停止态切换。',
    summaryEn: 'Command and AI prompt input supporting pill and panel variants, assistant badges, / slash-command menu, and streaming stop state.',
  },
  {
    id: 'conversation', name: 'Conversation', group: 'primitives', status: 'stable', detail: true,
    summary: '结构化对话消息流容器与 Message 原语：支持用户/助手/系统角色排版、流式状态及不抢滚的智能贴底回底控制。',
    summaryEn: 'Structured conversation container and Message primitive with role styling, streaming indicators, and non-intrusive smart scroll-to-bottom.',
  },
  {
    id: 'reasoning-steps', name: 'ReasoningSteps', group: 'feedback', status: 'stable', detail: true,
    summary: 'Agent 思考与工具调用步骤折叠器：进行态微光脉冲与状态点，完成后自动收敛为紧凑耗时折叠头。',
    summaryEn: 'Collapsible agent reasoning and tool-call trace with shimmer progress while thinking and a compact timed summary when done.',
  },
  {
    id: 'plan-card', name: 'PlanCard', group: 'feedback', status: 'stable', detail: true,
    summary: 'Agent 执行计划与人工审批卡片：嵌套待办清单与计数折叠、详情展开及支持 ⌘↵ 快捷键的确认审批底栏。',
    summaryEn: 'Agent execution plan and approval card with nested task checklist, expandable details, and ⌘↵ keyboard approval actions.',
  },
  {
    id: 'tool-call', name: 'ToolCall', group: 'feedback', status: 'stable', detail: true,
    summary: 'Agent 工具调用与多调用聚合卡片：自动格式化 JSON 参数与结果、超长渐隐折叠、一键复制与失败自动展开重试。',
    summaryEn: 'Agent tool-call card and ToolCallGroup with formatted JSON args/results, line folding, copy actions, and error auto-expand retry.',
  },
  {
    id: 'message-actions', name: 'MessageActions', group: 'actions', status: 'stable', detail: true,
    summary: 'AI 消息底栏操作原语：集成双层图标复制、重新生成、版本切换、赞/踩原因胶囊与桌面静默/触屏常显策略。',
    summaryEn: 'Compact AI message action bar combining icon-swap copy, regenerate, version switching, thumbs feedback reasons, and quiet touch-aware visibility.',
  },
  {
    id: 'canvas-stage', name: 'CanvasStage', group: 'primitives', status: 'preview', detail: true,
    summary: '全幅嵌框画布工作台壳：内置身份胶囊、左轨、检视面板、画中画与底栏浮动槽，支持左轨展开自动避让与窄容器底栏自适应。',
    summaryEn: 'Full-bleed framed canvas stage with floating identity, rail, inspector, PiP, and bottom-bar slots featuring automatic chrome de-confliction and narrow dock adaptation.',
  },
  {
    id: 'floating-rail', name: 'FloatingRail', group: 'navigation', status: 'preview', detail: true,
    summary: '磨砂浮动工具轨与原位抽屉：内置纵向弹性滑动胶囊、共享悬浮背板与可物理分离/回弹的上下文 Pod 胶囊。',
    summaryEn: 'Frosted floating tool rail and morphing drawer with a vertical spring indicator, shared hover plate, and physically detaching contextual pod.',
  },
  {
    id: 'floating-panel', name: 'FloatingPanel', group: 'primitives', status: 'preview', detail: true,
    summary: '画布磨砂浮动检视面板与 PanelWell 凹陷井槽：粘性头、内滚主体、Escape 关闭与低噪分组层次。',
    summaryEn: 'Frosted floating inspector panel with sticky header, Escape dismiss, and recessed PanelWell containers for calm grouped metadata.',
  },
] as const;

export function findComponent(id: string): ComponentEntry | undefined {
  return componentCatalog.find(component => component.id === id);
}

export function groupLabel(group: ComponentGroupId, locale: 'zh-CN' | 'en' = 'zh-CN'): string {
  const entry = componentGroups.find(item => item.id === group);
  if (!entry) return group;
  return locale === 'en' ? entry.labelEn : entry.label;
}

export function filterComponents(query: string): ComponentEntry[] {
  const search = query.trim().toLocaleLowerCase();
  if (!search) return [...componentCatalog];
  // Search both locales regardless of the current language so an English query finds a
  // Chinese-summary entry and vice versa; the input placeholder promises name, summary,
  // or group, not a locale-limited index.
  return componentCatalog.filter(component => [component.name, component.summary, component.summaryEn,
    groupLabel(component.group), groupLabel(component.group, 'en')]
    .some(value => value.toLocaleLowerCase().includes(search)));
}
