import type { BehaviorEntry } from '../component-api-types';

export const authoredBehaviorNavigationPrimitives: Record<string, readonly BehaviorEntry[]> = {
  pagination: [
    {
      topic: 'keyboard',
      source: 'native',
      text: '页码与前后翻页可 Tab 到达，Enter / Space 触发。',
      textEn: 'Page numbers and previous / next controls are reachable with Tab and triggered with Enter / Space.',
    },
    {
      topic: 'keyboard',
      source: 'radish',
      text: '跳页输入按 Enter 提交；非法值提示 1–总页数之间的整数。',
      textEn: 'The page-jump input submits on Enter; an invalid value prompts for an integer between 1 and the total page count.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '当前页用 aria-current="page"，分页导航与摘要使用可访问名称。',
      textEn: 'The current page uses aria-current="page"; the pagination navigation and the position summary use accessible names.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '单页时隐藏页码与跳页，保留摘要与每页条数。',
      textEn: 'With a single page, page numbers and the jump input are hidden while the summary and page-size selector remain.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '页码范围由 page / pageCount 决定，组件不自动钳制传入值。',
      textEn: 'The page range is determined by page / pageCount; the component does not clamp the values passed in.',
    },
  ],
  'table-of-contents': [
    {
      topic: 'keyboard',
      source: 'native',
      text: '链接按 DOM 顺序 Tab 到达，Enter 跳转。',
      textEn: 'Links are reached with Tab in DOM order, and Enter jumps to the section.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '当前章节用 aria-current="location" 表达，不只靠颜色。',
      textEn: 'The current section is expressed with aria-current="location", not by color alone.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '导航使用 nav + aria-label 命名，层级只影响缩进，不额外声明 aria-level。',
      textEn: 'The navigation uses nav and is named with aria-label; hierarchy only affects indentation and does not declare aria-level.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '目录更新由页面驱动的 currentId 控制，组件不监听滚动。',
      textEn: 'Outline updates are controlled by a page-driven currentId; the component does not listen to scrolling.',
    },
  ],
  card: [
    {
      topic: 'keyboard',
      source: 'native',
      text: '纯容器不承担键盘行为；asChild 链接卡片保留链接的 Tab 与 Enter。',
      textEn: 'A pure container adds no keyboard behavior; an asChild link card keeps the link\'s Tab stop and Enter activation.',
    },
    {
      topic: 'aria',
      source: 'radix',
      text: '默认渲染为 div；asChild 时把表面交给唯一子元素并保留其语义。',
      textEn: 'Card renders as a div by default; with asChild the surface is handed to the single child element and its semantics are preserved.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '卡片本身不加点击或 role，交互入口放在子元素上；传 interactive 可统一启用悬停描边、轻抬升与焦点环（减少动效下保持静态）。',
      textEn: 'The card itself adds no click handler or role; interactive entry points live in child elements, and interactive adds shared hover border, subtle elevation, and focus-visible ring (static under reduced motion).',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '长内容与窄屏由内容决定高度，不固定卡片高度。',
      textEn: 'With long content and narrow screens the content determines height; card height is not fixed.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: 'CardHeader / CardBody / CardFooter 提供结构化插槽但不强制标题级别，语义标题可按页面层级传入。',
      textEn: 'CardHeader, CardBody, and CardFooter provide structured layout slots without locking heading levels, so callers keep semantic heading order.',
    },
  ],
  section: [
    {
      topic: 'keyboard',
      source: 'native',
      text: '区块是地标容器，不进入 Tab 顺序。',
      textEn: 'The section is a landmark container and stays out of the Tab order.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '标题通过 aria-labelledby 关联区块；未传时使用生成的标题 id。',
      textEn: 'The heading is associated with the section through aria-labelledby; when not passed, a generated heading id is used.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '标题层级固定为 h2，页面主标题仍由 PageHeader 提供。',
      textEn: 'The heading level is fixed at h2; the page title still comes from PageHeader.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '说明文字不作为必填项；需要时再传 description。',
      textEn: 'The description text is not required; pass description only when needed.',
    },
  ],
  'description-list': [
    {
      topic: 'keyboard',
      source: 'native',
      text: '描述列表是展示语义，不进入 Tab 顺序；值中的链接与按钮按 DOM 顺序聚焦。',
      textEn: 'The description list carries presentational semantics and stays out of the Tab order; links and buttons in values are focused in DOM order.',
    },
    {
      topic: 'aria',
      source: 'native',
      text: '渲染为原生 dl / dt / dd，辅助技术按描述列表成对朗读标签与值。',
      textEn: 'The description list renders as native dl / dt / dd, so assistive technology reads each label and value pair as a description list.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '组件不额外生成 role 或读屏文案；值的含义写在 value 中，标签只说明值的含义。',
      textEn: 'The component generates no extra role or screen reader text; the meaning of the value lives in value, and the label only explains what the value means.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '每条一行、标签在左值在右；宽度与分隔线由页面组合，组件不含多列或折叠变体。',
      textEn: 'One entry per line, with the label on the left and the value on the right; width and dividers are composed by the page, and the component has no multi-column or collapsible variants.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '值需要可操作时由调用方组合按钮或链接，组件本身不加点击行为。',
      textEn: 'When a value needs to be actionable, the caller composes buttons or links; the component itself adds no click behavior.',
    },
  ],
  table: [
    {
      topic: 'keyboard',
      source: 'native',
      text: '表格本身不进入 Tab 顺序；内部链接与按钮按 DOM 顺序聚焦。',
      textEn: 'The table itself stays out of the Tab order; links and buttons inside it are focused in DOM order.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: 'caption 对视觉隐藏但对辅助技术可见，始终提供 label。',
      textEn: 'The caption is visually hidden but available to assistive technology; a label is always provided.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '表头吸顶只影响滚动呈现，不改变阅读顺序。',
      textEn: 'A sticky header only affects scroll presentation and does not change reading order.',
    },
    {
      topic: 'limitation',
      source: 'native',
      text: '列宽与对齐由原生 table 布局和页面 CSS 决定。',
      textEn: 'Column widths and alignment are determined by native table layout and page CSS.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '排序与多选状态由调用方持有；TableSortButton 与 TableSelectCheckbox 提供标准交互、aria-checked="mixed" 半选态与焦点样式，不含虚拟滚动。',
      textEn: 'Sorting and row-selection state stay with the caller; TableSortButton and TableSelectCheckbox provide standard controls, aria-checked="mixed" indeterminate state, and focus rings without virtual scrolling.',
    },
  ],
  breadcrumb: [
    {
      topic: 'keyboard',
      source: 'native',
      text: '路径中的链接与按钮按 DOM 顺序 Tab 到达，Enter 激活；当前页文本不进入 Tab 顺序。',
      textEn: 'Links and buttons in the path are reached with Tab in DOM order and activated with Enter; the current page text stays out of the Tab order.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '使用原生 nav + aria-label 与有序列表 ol，当前节点带 aria-current="page"，分隔符统一 aria-hidden。',
      textEn: 'Uses native nav with aria-label and an ordered list ol, marks the active entry with aria-current="page", and hides separators with aria-hidden.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '窄屏下自动折行而不做硬截断；组件不托管路由，跳转由 href 或 onClick 交回页面处理。',
      textEn: 'Wraps naturally on narrow viewports without hard truncation; routing stays with the caller through href or onClick.',
    },
  ],
  separator: [
    {
      topic: 'keyboard',
      source: 'native',
      text: '纯结构分隔元素，不进入 Tab 顺序。',
      textEn: 'A purely structural divider that stays out of the Tab order.',
    },
    {
      topic: 'aria',
      source: 'radix',
      text: 'decorative 为 true 时输出 role="none"；为 false 时输出 role="separator" 与 aria-orientation。',
      textEn: 'Outputs role="none" when decorative is true, and role="separator" with aria-orientation when false.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '垂直分隔线依赖父级 flex / grid 拉伸高度或显式高度，强制颜色模式下以系统前景色保持可见。',
      textEn: 'Vertical separators rely on parent flex or grid stretch height (or an explicit height), and stay visible using system foreground color under forced colors.',
    },
  ],
  theme: [
    {
      topic: 'keyboard',
      source: 'native',
      text: '主题配置容器不拦截键盘事件，也不进入 Tab 顺序；asChild 时保留子元素原有交互。',
      textEn: 'The theme container does not intercept keyboard events or enter the Tab order; asChild preserves the child element\'s native interaction.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '只写入 data-rd-theme / data-rd-accent / data-rd-radius / data-rd-density 属性，不注入多余 ARIA 角色。',
      textEn: 'Writes only data-rd-theme / data-rd-accent / data-rd-radius / data-rd-density attributes without injecting extra ARIA roles.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '通过 CSS 变量作用域生效，仅影响容器内子树；未传入的属性继续继承外层配置，不自动持久化到浏览器存储。',
      textEn: 'Applies via CSS variable scoping to its subtree only; omitted props inherit from outer scopes and are not persisted automatically to browser storage.',
    },
  ],
  command: [
    {
      topic: 'keyboard',
      source: 'radish',
      text: '上下方向键与 Home / End 移动高亮并跳过禁用项，Enter 激活当前命令；CommandDialog 默认响应全局 Cmd+K / Ctrl+K 切换与 Escape 关闭。',
      textEn: 'Arrow keys, Home, and End move the highlight while skipping disabled items, and Enter activates the command; CommandDialog toggles on Cmd+K / Ctrl+K and closes on Escape.',
    },
    {
      topic: 'focus',
      source: 'radix',
      text: 'CommandDialog 打开时约束焦点并聚焦搜索输入框，关闭后无滚动回焦至触发位置。',
      textEn: 'CommandDialog traps focus and focuses the search input on open, returning focus without scrolling on close.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '使用 combobox + listbox + group + aria-activedescendant 组合；无匹配结果时以 role="status" 播报空态。',
      textEn: 'Combines combobox, listbox, group, and aria-activedescendant semantics; announces empty results through role="status".',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '快捷键提示仅作视觉展示，实际全局快捷键触发由页面或 CommandDialog 的 enableShortcut 负责。',
      textEn: 'Shortcut badges are display hints only; actual keybinding execution is handled by the page or CommandDialog enableShortcut.',
    },
  ],
  'config-provider': [
    {
      topic: 'keyboard',
      source: 'native',
      text: '纯配置上下文容器，不拦截键盘事件；未传主题属性时不渲染额外 DOM 包装节点。',
      textEn: 'Pure configuration context that never intercepts keyboard events and adds no wrapper DOM unless theme props are passed.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '集中下发内置组件本地化可访问名称字典（zhCN / enUS），支持任意局部嵌套覆盖。',
      textEn: 'Distributes localized accessible names (zhCN / enUS) to supported components and supports nested overrides.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '只负责组件库内置文案与默认配置，不替代应用业务 i18n 路由或持久化存储。',
      textEn: 'Manages library defaults and built-in labels only; it does not replace application-level i18n routing or persistence.',
    },
  ],
  'scroll-area': [
    {
      topic: 'keyboard',
      source: 'native',
      text: '内部原生滚动视口支持方向键、PageUp / PageDown 与触摸惯性滚动。',
      textEn: 'The underlying viewport supports native arrow keys, PageUp / PageDown, and touch momentum scrolling.',
    },
    {
      topic: 'aria',
      source: 'radix',
      text: '使用 Radix ScrollArea 保持原生滚动可访问性与惯性，仅视觉替换轨道与滑块。',
      textEn: 'Uses Radix ScrollArea to preserve native scrolling accessibility while styling the scrollbar track and thumb.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '须通过 maxHeight / maxWidth 或父容器限定尺寸后滚动条才会激活。',
      textEn: 'Requires maxHeight, maxWidth, or a bounded parent container to activate overflow scrolling.',
    },
  ],
  tree: [
    {
      topic: 'keyboard',
      source: 'radish',
      text: '采用 roving tabindex，支持上下方向键在可见节点间移动、右键展开或进入首个子节点、左键收起或跳回父节点、Home / End 跳首尾、Enter 选中与 Space 勾选。',
      textEn: 'Uses roving tabindex with Up / Down across visible nodes, Right to expand or enter the first child, Left to collapse or jump to parent, Home / End, Enter to select, and Space to check.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '容器使用 role="tree"，节点使用 role="treeitem" 与 aria-level / aria-expanded / aria-selected / aria-checked（半选为 mixed）。',
      textEn: 'Uses role="tree" and role="treeitem" with aria-level, aria-expanded, aria-selected, and aria-checked (mixed for indeterminate).',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '默认支持内存级联计算与关键词过滤高亮；超大规模虚拟滚动与异步懒加载子节点由业务层按需分片传入。',
      textEn: 'Supports in-memory cascade checking and search highlighting; virtualization and lazy child loading remain caller-managed.',
    },
  ],
  'data-table': [
    {
      topic: 'keyboard',
      source: 'radish',
      text: '排序按钮、表头筛选浮层、全选/行选复选框与展开按钮均支持完整键盘聚焦与 Enter / Space 激活，筛选浮层 Escape 关闭回焦。',
      textEn: 'Sort buttons, header filter popovers, selection checkboxes, and row expand triggers are fully keyboard-focusable, and filter popovers dismiss on Escape.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '复用原生 Table caption 与 aria-sort / aria-expanded / aria-checked="mixed"，加载态通过 Spin 暴露 aria-busy，空态通过 Empty 渲染可读提示。',
      textEn: 'Builds on native Table caption, aria-sort, aria-expanded, and aria-checked="mixed", with Spin aria-busy loading and Empty placeholders.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '支持客户端排序筛选、sort / filters / manual 服务端模式、columnVisibility 列显隐与重置，以及 renderCard 在容器宽 ≤ 560px 下的卡片降级。',
      textEn: 'Supports client or manual server-side sort/filters, columnVisibility with reset and a one-column guard, and renderCard card fallback at container width <= 560px.',
    },
  ],
  steps: [
    {
      topic: 'keyboard',
      source: 'native',
      text: '传入 onStepClick 时可用步骤渲染为原生 button，支持 Tab 聚焦与 Enter / Space 跳转；只读步骤不进入 Tab 顺序。',
      textEn: 'When onStepClick is provided, enabled steps render as native buttons reachable via Tab and Enter / Space; static steps stay out of Tab order.',
    },
    {
      topic: 'aria',
      source: 'native',
      text: '基于原生 ol / li 有序列表，当前步骤标记 aria-current="step"，图标与连接线 aria-hidden。',
      textEn: 'Uses a native ordered list with aria-current="step" on the active item while icons and connectors remain aria-hidden.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '水平步骤条在 640px 以下窄屏自动转为纵向排列，避免长标题互相挤压。',
      textEn: 'Horizontal steps stack vertically below 640px to prevent long step titles from crowding.',
    },
  ],
  'nav-menu': [
    {
      topic: 'keyboard',
      source: 'native',
      text: '菜单项采用原生 a / button 参与顺序 Tab 导航，父分组通过 Enter / Space 展开或收起；收起态下点击图标以 Popover 弹出子菜单并支持 Escape 关闭。',
      textEn: 'Items use native links and buttons in Tab order; submenus expand on Enter / Space, and collapsed rails open popover submenus dismissible with Escape.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '包裹在原生 nav landmark 内，选中项标记 aria-current="page"，子菜单触发器同步 aria-expanded，收起态为纯图标项补充 aria-label。',
      textEn: 'Renders inside a nav landmark with aria-current="page" on active leaves, aria-expanded on submenus, and aria-label on collapsed icon items.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: 'NavMenu 只承接导航展示与选中回调，不接管前端路由或权限守卫。',
      textEn: 'NavMenu handles presentation and selection callbacks only and does not own routing or access control.',
    },
  ],
  timeline: [
    {
      topic: 'keyboard',
      source: 'native',
      text: '纯展示时间轴不抢占焦点，条目内部的链接或按钮保持原生键盘顺序。',
      textEn: 'Presentational timeline stays out of Tab order while any links or controls inside items keep native keyboard flow.',
    },
    {
      topic: 'aria',
      source: 'native',
      text: '采用原生 ol / li 顺序结构，装饰性圆点、连线与加载环均 aria-hidden。',
      textEn: 'Uses native ol / li list semantics with decorative dots, tails, and pending spinners marked aria-hidden.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: 'pending 进行中节点的旋转动效在 prefers-reduced-motion 下自动静音。',
      textEn: 'The pending spinner animation is silenced under prefers-reduced-motion.',
    },
  ],
  statistic: [
    {
      topic: 'keyboard',
      source: 'native',
      text: '纯指标展示元素，不进入 Tab 顺序。',
      textEn: 'Purely presentational metric display that stays out of the Tab order.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '数字采用等宽 tabular-nums 与原生 Intl.NumberFormat 随 ConfigProvider 语言自动格式化；趋势胶囊同时用图标与涨跌文本表达。',
      textEn: 'Formats numeric values with tabular-nums and native Intl.NumberFormat per ConfigProvider locale; trends pair icons with explicit delta text.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '不内置数字滚动计数动画，优先保证高密度仪表盘的清晰可读性。',
      textEn: 'Does not animate number rollups to keep dense dashboards scannable.',
    },
  ],
  sparkline: [
    {
      topic: 'keyboard',
      source: 'native',
      text: '纯数据展示原语，不进入 Tab 顺序；交互式钻取由外层控件承担。',
      textEn: 'Purely presentational chart primitive that stays out of the Tab order; interactive drill-down belongs to surrounding controls.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: 'label 为必填属性并绑定到 SVG 的 role="img" 与 aria-label；明暗与 forced-colors 均通过语义 token 与系统高亮色区分聚焦区间。',
      textEn: 'Requires label bound to SVG role="img" and aria-label; light, dark, and forced-colors separate highlighted ranges with semantic tokens and system Highlight.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: 'data 为空数组时返回 null 不绘制假图；复杂多轴/缩放/提示交互请按需在业务侧接入完整图表库。',
      textEn: 'Returns null when data is empty so no decorative chart is fabricated; use a dedicated charting library in the consuming app for multi-axis or interactive charts.',
    },
  ],
  image: [
    {
      topic: 'keyboard',
      source: 'radix',
      text: 'preview 开启时图片外层为原生 button，支持 Enter / Space 打开灯箱；灯箱内工具栏按钮可 Tab 切换，Escape 关闭并无滚动回焦。',
      textEn: 'With preview enabled, the image trigger is a native button opening the lightbox on Enter / Space; toolbar controls are Tab-reachable and Escape returns focus.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: 'alt 为必填属性，灯箱以 Dialog 约束焦点并提供视觉隐藏标题，缩放/旋转/关闭按钮均具国际化可访问名称。',
      textEn: 'Requires alt text, traps focus in a Radix Dialog lightbox with a screen-reader title, and labels every zoom, rotate, and close control.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '加载失败自动切换到 fallback 占位并禁止打开空灯箱；多图相册切换可由调用方组合实现。',
      textEn: 'Failed loads render the fallback placeholder and disable lightbox opening; multi-image galleries can be composed by callers.',
    },
  ],
  typography: [
    {
      topic: 'keyboard',
      source: 'native',
      text: '标题与正文为原生语义标签不占焦点；开启 copyable 时复制按钮支持 Tab 聚焦与 Enter / Space 触发。',
      textEn: 'Headings and text use native semantic elements without taking focus; when copyable is enabled, the copy button is keyboard-focusable.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: 'TypographyTitle 渲染原生 h1–h5，复制按钮随 ConfigProvider 切换「复制文本 / 已复制」可访问名称。',
      textEn: 'TypographyTitle renders native h1–h5 elements, and copy buttons announce localized copy/copied states via ConfigProvider.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: 'ellipsis 使用 CSS -webkit-line-clamp 实现轻量截断，交互式展开全文可由调用方按需配合按钮控制。',
      textEn: 'ellipsis uses CSS -webkit-line-clamp; interactive expand/collapse toggles can be composed by callers.',
    },
  ],
  'code-block': [
    {
      topic: 'keyboard',
      source: 'radish',
      text: '代码区 pre 带 tabIndex=0 支持键盘横向滚动；复制与展开/收起按钮均可 Tab 聚焦并用 Enter / Space 触发。',
      textEn: 'The code pre element is focusable (tabIndex=0) for keyboard horizontal scrolling; copy and collapse buttons are keyboard operable via Tab and Enter / Space.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '行号标记 aria-hidden 避免干扰朗读；复制按钮随状态切换可访问名称，折叠按钮维护 aria-expanded，Diff 统计提供语义摘要。',
      textEn: 'Line numbers are marked aria-hidden; the copy button updates its accessible label, the toggle exposes aria-expanded, and diff counts carry an accessible summary.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '核心包保持零语法高亮器依赖，复杂语法着色可通过 renderLine 槽由消费方按需接入 Shiki / Prism。',
      textEn: 'Ships with zero syntax highlighter dependencies; plug in Shiki or Prism through the renderLine slot when full token highlighting is needed.',
    },
  ],
  resizable: [
    {
      topic: 'keyboard',
      source: 'radish',
      text: '分隔手柄进入 Tab 顺序：方向键按 step 调节比例、按住 Shift 以 1% 精细微调、Home / End 跳至最小 / 最大边界、Enter 或双击重置为初始比例。',
      textEn: 'The handle is focusable: arrow keys step by step, Shift nudges by 1%, Home / End jump to min / max bounds, and Enter or double-click resets to defaultSize.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '手柄声明 role="separator"、aria-orientation（与分栏轴垂直）、aria-valuenow / min / max / valuetext 及 handleLabel。',
      textEn: 'The handle exposes role="separator", perpendicular aria-orientation, aria-valuenow / min / max / valuetext, and handleLabel.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '专注高频双栏工作台分栏；水平模式下容器宽度 ≤ 600px 且 stackOnNarrow 开启时自动退化为纵向堆叠并隐藏拖拽手柄。',
      textEn: 'Focused on common two-pane workbench splits; horizontal splits with stackOnNarrow automatically stack vertically below 600px container width.',
    },
  ],
  'prompt-input': [
    {
      topic: 'keyboard',
      source: 'radish',
      text: 'Enter 提交、Shift+Enter 换行（尊重中文输入法 isComposing 且输入区自动撑高至上限）；输入 / 展开命令菜单后支持方向键、Home / End、Enter / Tab 选中、Escape 或点击外部关闭，点击输入表面空白处自动聚焦。',
      textEn: 'Enter submits and Shift+Enter inserts a newline (respecting IME composition while auto-growing up to max height); the / menu supports arrows, Home / End, Enter / Tab, Escape, or outside click, and clicking blank surface space focuses the textarea.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '配置 commands 时输入框声明 combobox / aria-expanded / aria-controls / aria-activedescendant，提交与停止按钮具独立可访问名称；默认文案跟随 ConfigProvider 国际化字典并适配触屏 44px 热区。',
      textEn: 'With commands supplied, the textarea exposes combobox, aria-expanded, aria-controls, and aria-activedescendant; submit and stop actions carry explicit labels localized via ConfigProvider with 44px coarse-pointer hit targets.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '适用 AI 指令与多轮对话输入；纯表单文本请改用 Input / Textarea。组件置于容器顶部时请设 menuPlacement="bottom" 且保持父容器 overflow: visible，附件与引用上下文放入 attachments 槽。',
      textEn: 'Use for AI prompts and conversational commands; use Input or Textarea for regular form fields. Set menuPlacement="bottom" for top-docked inputs with overflow: visible on ancestors, and place context chips in attachments.',
    },
  ],
  conversation: [
    {
      topic: 'keyboard',
      source: 'native',
      text: '消息滚区带 tabIndex=0 支持键盘翻阅；通过 ResizeObserver 跟随流式高度增长贴底，滚离底部浮现的「回到底部」按钮支持键盘激活与 44px 触屏热区。',
      textEn: 'The viewport is focusable (tabIndex=0) for keyboard scrolling, uses ResizeObserver to stay pinned during streaming growth, and keeps the back-to-latest button keyboard operable with a 44px touch target.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '消息滚区声明 role="log"、aria-live="polite" 与 aria-relevant="additions"（避免流式逐字打断读屏）；流式消息标注 aria-busy="true"。',
      textEn: 'The viewport uses role="log", aria-live="polite", and aria-relevant="additions" (avoiding token-by-token screen reader chatter); streaming messages set aria-busy="true".',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '适用结构化 AI 对话流（可内嵌 CodeBlock、ReasoningSteps、PlanCard），不内置网络流传输、Markdown 解析或虚拟滚动；失败消息设 status="error"，次要操作栏可启用 quietActions（触屏自动常显）。',
      textEn: 'Use for structured AI threads (embedding CodeBlock, ReasoningSteps, or PlanCard); does not bundle transports, Markdown, or virtualization. Set status="error" for failed turns and quietActions for subtle desktop action rows that remain visible on touch.',
    },
  ],
  'reasoning-steps': [
    {
      topic: 'keyboard',
      source: 'native',
      text: '折叠头为原生 button，支持 Tab 聚焦、Enter / Space 切换与 44px 触屏热区；未手动干预时 thinking → done 自动收敛、步骤报错自动展开。',
      textEn: 'The summary header is a native button supporting Tab, Enter / Space, and a 44px touch target; unless manually toggled, it auto-collapses on thinking → done and auto-expands when a step errors.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '折叠按钮维护 aria-expanded 与 aria-controls 关联至 role="region" 推理面板，折叠态使用 inert 隔离隐藏焦点，运行中步骤标注 aria-current="step" 并礼貌播报活跃/失败状态；微光与折叠过渡遵循 prefers-reduced-motion。',
      textEn: 'Links aria-expanded and aria-controls to the role="region" panel, sets inert while collapsed, marks active steps with aria-current="step", politely announces running/error updates, and respects prefers-reduced-motion.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '适用模型思考与轻量工具步骤摘要（支持 startedAt 节流计时、单步 meta/duration 及 collapseOnDone/openOnError）；需要展示大段源码或 Diff 时请内嵌或配合 CodeBlock，不耦合后端推理协议。',
      textEn: 'Use for concise reasoning and tool-step traces (supporting startedAt live ticking, per-step meta/duration, and collapseOnDone/openOnError); pair with CodeBlock for large code or diff inspection without coupling to backend protocols.',
    },
  ],
  'plan-card': [
    {
      topic: 'keyboard',
      source: 'radish',
      text: '待审批状态下卡片可聚焦，按 Cmd / Ctrl + Enter 触发批准；审批完成底栏移除时自动将焦点承接回卡片，展开任务、查看详情与审批按钮均支持键盘操作。',
      textEn: 'Pending cards are focusable and trigger onApprove on Cmd/Ctrl+Enter; once resolved and action buttons unmount, focus safely moves to the card, and all toggles and actions remain keyboard accessible.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '主标题居左、StatusBadge 居右满足 DR-12，待办进度使用等宽数字；任务折叠与详情按钮均维护 aria-expanded / aria-controls，进行中任务标注 aria-current="step" 且状态变化礼貌播报。',
      textEn: 'Pairs leading title with trailing StatusBadge per DR-12, formats counts with tabular-nums, exposes aria-expanded / aria-controls on checklist and details toggles, marks running tasks with aria-current="step", and politely announces status changes.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '适用需人工审批或追踪进度的 Agent 执行计划（支持 risk 风险分层、Promise 异步锁定与单步 onRetryStep）；简单破坏性二次确认请改用 ConfirmDialog 或 Popconfirm，调度逻辑留在消费方。',
      textEn: 'Use for human-in-the-loop Agent plans (supporting risk tiers, Promise locking, and per-step onRetryStep); use ConfirmDialog or Popconfirm for simple one-shot confirmations while keeping orchestration in the caller.',
    },
  ],
  'tool-call': [
    {
      topic: 'keyboard',
      source: 'native',
      text: '卡片头部、参数/结果复制、超长展开与重试均为原生按钮；非受控且未手动操作时，进入 error 自动展开、重试进入 running 自动收起。',
      textEn: 'Header toggle, copy buttons, line expansion, and retry controls are native buttons; unless manually toggled, error auto-expands and retrying collapses back.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '折叠头维护 aria-expanded 与 aria-controls 指向 role="region" 详情区，折叠态使用 inert 隔离隐藏焦点，状态切为运行或失败时通过 aria-live="polite" 播报并适配 44px 触屏热区。',
      textEn: 'Links aria-expanded and aria-controls to the role="region" body, isolates collapsed content with inert, politely announces running/error states, and meets 44px coarse-pointer targets.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '适用展示 Agent 工具调用的结构化参数与结果（传入 args/result 前请先脱敏密钥或凭据）；纯轻量文字步骤请使用 ReasoningSteps，不耦合任何模型运行时协议。',
      textEn: 'Use to inspect structured tool inputs and outputs (redact secrets before passing args/result); use ReasoningSteps for lightweight text traces without coupling to any agent runtime.',
    },
  ],
  'message-actions': [
    {
      topic: 'keyboard',
      source: 'native',
      text: '内部复制、重新生成、版本切换与赞/踩均为原生按钮并支持 44px 触屏热区；点踩展开的原因胶囊行支持 Escape 收起并将焦点送回点踩按钮。',
      textEn: 'Copy, regenerate, version controls, and thumbs toggles are native buttons with 44px touch targets; Escape dismisses the unfolded feedback reasons row and returns focus to thumbs down.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '操作栏声明 role="toolbar"，赞/踩维护 aria-pressed，点踩展开原因时维护 aria-expanded / aria-controls 与闭合态 inert；复制与版本切换通过 aria-live="polite" 播报。',
      textEn: 'Uses role="toolbar", aria-pressed on thumbs buttons, aria-expanded / aria-controls with collapsed inert on feedback reasons, and polite live announcements for copy and version changes.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '适用 AI 对话消息底栏的轻量交互操作（桌面可用 quiet 降噪、触屏自动常显）；不托管版本存储或反馈上报接口，普通表单或表格操作栏请使用 Button / IconButton。',
      textEn: 'Use for compact AI message footers (quiet dims on desktop while staying visible on touch); callers own version persistence and feedback APIs, and standard toolbars should use Button or IconButton.',
    },
  ],
  'canvas-stage': [
    {
      topic: 'keyboard',
      source: 'native',
      text: '各浮动槽内的控件保持自然 Tab 顺序；舞台本身不劫持画布快捷键（缩放、平移、框选等快捷键由业务画布消费方自主绑定）。',
      textEn: 'Floating slots preserve natural Tab order while the stage never hijacks canvas shortcuts, leaving zoom and pan bindings to the host canvas.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '舞台根容器声明 role="region" 与可访问名称；左侧轨展开或左面板打开时身份胶囊自动隐退并标 aria-hidden，磨砂材质遵循 prefers-reduced-transparency 自动回退实心底色。',
      textEn: 'Declares role="region" with an accessible name, hides the identity pill with aria-hidden when left chrome opens, and falls back to solid surfaces under prefers-reduced-transparency.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '纯画布布局与浮动槽编排壳，不内置流程图渲染引擎、React Flow 或 WebGL 场景；常规后台表单与列表页请使用标准壳层与 Resizable。',
      textEn: 'Pure layout and floating-chrome orchestrator without bundling a graph or WebGL engine; use standard shells or Resizable for conventional CRUD pages.',
    },
  ],
  'floating-rail': [
    {
      topic: 'keyboard',
      source: 'radish',
      text: '工具项与上下文 Pod 均为原生按钮并支持 44px 触屏热区；抽屉展开状态下按 Escape 可快速收起，非对称按压与弹性滑块遵循 prefers-reduced-motion 自动静止。',
      textEn: 'Rail items and pods are native buttons with 44px touch targets; Escape collapses an expanded drawer, and spring/press animations disable under prefers-reduced-motion.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '根容器为 nav 地标，当前项声明 aria-current="page"；收起态自动提供 aria-label 与 title，Pod 胶囊自动合成眉标与主值可访问名称。',
      textEn: 'Renders a nav landmark with aria-current="page" on active items, exposes aria-label/title when collapsed, and composes accessible names for contextual pods.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '专为画布与空间型工作台设计（窄容器自动转为底栏 Dock）；传统多级管理后台侧栏请优先使用 NavMenu。',
      textEn: 'Tailored for canvas and spatial workbenches (adapting into a bottom dock on narrow stages); use NavMenu for conventional multi-level admin sidebars.',
    },
  ],
  'floating-panel': [
    {
      topic: 'keyboard',
      source: 'radish',
      text: '传入 onClose 时右上角关闭按钮可键盘聚焦（带 44px 触屏热区）且在面板内按 Escape 自动关闭；内部滚动区设 overscroll-behavior: contain 防止穿透画布。',
      textEn: 'When onClose is provided, the close button is keyboard focusable (44px touch target) and Escape closes the panel; body scrolling isolates overscroll from the canvas.',
    },
    {
      topic: 'aria',
      source: 'radish',
      text: '使用 section 地标绑定标题可访问名称，严格遵循 DR-12 大 → 中 → 细层级；磨砂表面自动响应 prefers-reduced-transparency 与 forced-colors 高对比边框。',
      textEn: 'Uses a labeled section landmark following DR-12 typography hierarchy, honoring prefers-reduced-transparency and forced-colors borders.',
    },
    {
      topic: 'limitation',
      source: 'radish',
      text: '适用于非阻塞画布浮动检视器与属性卡；需强阻塞背景交互或确认敏感操作时请使用 Dialog / Drawer / ConfirmDialog。',
      textEn: 'Designed for non-blocking canvas inspectors and property cards; use Dialog, Drawer, or ConfirmDialog when modal blocking or destructive confirmation is required.',
    },
  ],
};
