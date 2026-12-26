# C-02：Workbench 首批 React 组件

状态：进行中（2026-11-12 起按 shadcn/ui + lucide + ant.design 对标继续完善；先修同类控件与页面一致性，当前 28 个组件与 C-02.4 用法页为起点（2026-11-22 新增 Form，2026-11-23 新增页面原语 DescriptionList），组件数量不代替完成度；组件目录与独立文档页自 2026-11-17 起归 [E-03](component-site-1.md)，本文件继续维护组件合同与验收）
主要归属：[C：跨平台通用组件](../planning/topics.md#components)，协同 F-01 / F-02 与 [E-02 三代表页](workbench-preview.md)。2026-11-04 萝卜SAMA明确授权在本仓 Web 展示站实施；当前现代圆角版作为首轮实现起点，后续视觉仍可调整，不代表产品采用或正式包发行。

## 范围与依赖

实现位于 `packages/react/src/`，展示站直接导入 `@radishintelligence/radish-ui-react`，无第二份演示组件。React / React DOM 19 范围先行；Flutter、React 18、正式包构建和跨产品迁移不在本轮范围。

- `radix@1.8.1`：MIT，采用其 Select、Switch、Tabs、Dialog、DropdownMenu、Tooltip、Toast 行为；RadishUI 负责语义 token、视觉、公开组合及真实页面验证。未采用 Radix Themes、antd 或产品业务依赖。
- `lucide-react@1.68.0`：ISC，部分 Feather 派生图标保留 MIT 声明；按需导入，统一默认尺寸和语义，不使用运行时全量图标注册表。
- 两者的 peer 范围包含 React 19，实际运行验证以本仓锁定的 React 19.2.7 为准。完整版本由 lockfile 固定，来源与声明见[第三方依赖](../development/third-party-dependencies.md)。

## 组件合同

所有样式消费 `@radishintelligence/radish-ui-tokens` 的语义变量，不引用产品接口、权限、路由或业务模型。当前导出为内部 workspace API；之后的稳定发行另行处理类型构建与消费兼容。

| 组件 | 输入 / 输出与行为 |
| --- | --- |
| Button / IconButton | 保留原生 button 属性、ref、四种 variant 与 loading，增加 sm / md；默认 type=button。loading 保留焦点，设置 aria-disabled / aria-busy 并拦截重复激活；显式 disabled 仍使用原生 disabled。IconButton 的 label 必填；loading 时仅显示 spinner 并替换图标，不与图标叠加 |
| FormField / Input / Textarea | FormField 提供 label、hint / error、required 与稳定 id；Input / Textarea 读取字段上下文关联 aria-describedby / aria-invalid，也可独立传入原生属性；可选 surface: outline（默认）| filled。Switch 等其他控件由调用方显式关联 id / 标签及所需说明。失败不清空输入 |
| Form | 调用方校验的表单编排：包装原生 form 并接管提交（noValidate），提交时调用 `validate()` 取以字段 id 为键的错误，全部通过才调用 `onValidSubmit`，未通过回调 `onInvalid` 并把焦点移到 DOM 顺序中第一个错误字段；不计算规则、不渲染错误文案，错误状态与 FormField error 仍由调用方维护；资源新建与文档编辑表单已采用 |
| Select | 受控 value / onValueChange、options、placeholder、disabled / required；可选 surface: outline（默认）/ filled、size: sm（chrome 13px）/ md（表单，桌面 13 / 触屏 16）；触发值和箭头分离，浮层不透明，支持当前值、键盘、滚动与碰撞避让；已展开时再次点按触发器收起，触控关闭以同一次点按开始时的展开状态为准；outline 触发器 hover 时边界加深，filled 沿用背景变化；选项的键盘焦点由 `data-highlighted` 高亮承担，不叠加 1px 环；强制颜色下背景高亮会被系统色覆盖，改用 2px 系统色描边 |
| Checkbox / Switch | Checkbox 保留原生表单与键盘行为，Switch 使用受控 checked / onCheckedChange；标签、禁用、焦点与选择状态分别表达。未选中 hover 加深边界 / 轨道，选中 hover 使用 action-hover；禁用不响应 hover |
| InputOTP | 受控 value / onValueChange、label、length（默认 6）、hint / error、required、disabled、autoFocus、name、onEnterPress；数字输入、自动前进、退格 / 方向键 / Home / End、粘贴；每格为标准正方格并可访问，`name` 提交隐藏的完整值；有 `onEnterPress` 时 Enter 只触发回调并阻止表单提交，无回调时保留浏览器表单提交；错误用 `role="alert"` 并通过 `aria-describedby` 关联到每格；`required` 以 group `aria-required` 表达，原生表单校验由调用方基于受控值处理 |
| RadioGroup | 受控 value / onValueChange，options: { value, label, disabled? }[]；orientation: vertical（默认）/ horizontal；name、required、disabled；FormField 内自动关联标签、说明与错误；方向键移动即选中，单项 label 使用字符串保证可访问名称 |
| ToggleGroup | 单选使用 radiogroup / radio 语义，方向键移动即选中；多选使用 toolbar / button + aria-pressed，方向键只移动焦点。受控 value / onValueChange，items: { value, label, disabled? }[]，label、disabled |
| Accordion | type: single（默认）/ multiple；items: { value, label, content, disabled? }[]；value / defaultValue / onValueChange；single 可 collapsible；标题按钮与内容区域由 Radix 维护，键盘可展开 / 收起 |
| Tabs | 受控或非受控 Root，配合 TabsList / TabsContent，保持 tab / tabpanel 关联、方向键、选择与焦点；列表在极窄 + 大字号下可换行，避免入口被裁切；辅助导出不另算组件数量 |
| StatusBadge | neutral / info / success / warning / danger 表达展示语义，文字与图标由调用方提供，不伪装为交互按钮 |
| Avatar | name 提供可访问名称与首字回退；src、fallback、shape: circle（默认）/ square、size: sm / md / lg、decorative；图片加载失败回退，图片源变化后重试；纯展示不进入 Tab 顺序 |
| Tag | 中性标签文本；纯展示，不进入 Tab 顺序；状态用 StatusBadge，不用 Tag 伪装状态 |
| TagInput | 受控标签与草稿。Enter 或添加按钮调用 `onAdd`，空输入的 Backspace 移除末项，每个标签可单独删除；粗指针下标签行随控件高度撑高，删除按钮视觉随控件、命中经外扩到至少 44。添加规则与表单提交由调用方负责，使用 FormField 关联帮助和错误 |
| Skeleton | width / height（CSS 长度或数字）、className / style；纯展示占位并 aria-hidden；外层用 aria-busy / status 说明加载中，加载完成移除；减少动效时保持静态 |
| Dialog / Drawer | 受控 open / onOpenChange，标题、可选说明、正文与 footer；role: dialog（默认）/ alertdialog；支持 Escape、焦点约束、可指定初始焦点并恢复入口；菜单项打开时关闭后回到菜单触发器；`closeDisabled` 可在 loading 时禁用头部关闭按钮。关闭按钮 32px 可视、44px 命中由共享组件提供。Drawer 是同一弹层合同：`side="right"`（默认）从侧边滑入，`side="bottom"` 为底部抽屉，方位只改编排、不改变 Escape、焦点约束与回焦 |
| Menu | trigger 与具名 items，支持禁用、危险项、分隔与链接 / 动作；键盘、关闭与焦点由行为基础维护；焦点项以 `data-highlighted` 高亮表达，不叠加 1px 环；强制颜色下改用 2px 系统色描边 |
| ConfirmDialog | 基于 Dialog 的确认组合：open / onOpenChange、title、description、children、confirmLabel / cancelLabel、tone: default | danger、loading、onConfirm；初始焦点在取消，loading 时拦截关闭并禁用头部关闭按钮，确认按钮保留焦点并带 aria-disabled / aria-busy，role=alertdialog |
| InlineAlert | info / success / warning / danger，错误以 alert 播报，其余状态使用 status；必要说明不只放在 Tooltip |
| Toast / Tooltip | Toast 以顶部胶囊提供可关闭的短时反馈，关闭按钮显示剩余时间，悬停 / 聚焦暂停，超时自动关闭；区域名随 `label` 本地化并带 F8 提示，F8 / Tab 进入提示后关闭会先回到打开它的控件、其次回到进入提示前的位置，viewport 与胶囊在键盘焦点下显示 1px token 环；Tooltip 补充已有可访问名称；不替代持久错误、字段帮助或必要操作入口 |

本表记录已确认的组件行为。组件站 P3 已于 2026-11-21 把逐组件行为来源声明落在 `apps/docs/src/component-behavior.ts`，并经生成器输出到组件页与 `llms.txt`；组合行为按来源拆条，完整清单以生成物为准。页面、合同与实际行为不一致时，按[设计系统契约](../development/design-system.md)核对并修正过期的说明或发生回归的实现。登记范围见 [E-03 契约与行为](component-site-1.md#contract-and-behavior-2026-11-18)。

A 批 10 个基础组件与 B 批 6 个反馈 / 浮层组件由三代表页实际消费。第二版运行基线累计 24 个组件，随后为资源新建新增 TagInput，2026-11-14 新增 Pagination 与 TableOfContents，2026-11-22 新增 Form，当前共 28 个；2026-11-23 新增页面原语 DescriptionList（目录 32 个条目：28 个组件与 4 个页面原语）。AppShell、表格和业务数据仍属于展示站组合；分页与目录已抽为共享原语。 2026-11-12 起进入组件与视觉完善阶段：逐项审计现有组件与 shadcn/ui 的范围、状态、键盘 / 焦点、明暗与页面承载，按批次修订；新增组件必须有 Workbench 页面使用位置。

## 视觉与失败路径

现代圆角和紧凑留白按[设计条例](../design/design-rules.md)，具体 token 映射按 [F-01](token-foundation.md)。桌面组件控件密度可调（紧凑 / 标准 / 宽松，默认标准），粗指针 / 无指针设备保持至少 44px 的主要控件范围，窄桌面窗口沿用所选桌面密度；焦点与选中不同，浮层可在 Dialog 内正常使用。

组件只输出事件，不替调用方宣称保存成功。IO 失败由页面明确反馈，表单保留输入；只读、禁用、loading 与错误分别判断。Dialog / Menu 的焦点恢复、Select 的键盘、长中文 / English、窄屏与明暗必须在组合页面检查，不能只凭引用 Radix 推断验收通过。

## 实施与验收

| 工作项 | 状态 | 依据与限制 |
| --- | --- | --- |
| C-02.1 A 批控件与语义样式 | 已完成（本地 React 19 范例） | 十个基础组件由三页直接消费；类型、真实表单与明暗 / 窄屏检查通过 |
| C-02.2 B 批浮层与反馈 | 已完成（本地 React 19 范例） | 六个反馈 / 浮层组件由 E-02 消费；Select 键盘、不透明菜单、Dialog / Drawer 焦点约束与恢复、失败反馈通过 |
| C-02.3 状态与兼容验证 | 已完成（本轮限定范围） | 模型测试、浏览器流程和组合检查通过；具体证据与其他平台 / 辅助技术等未覆盖面归开发记录 |
| C-02.4 组件用法与状态展示 | 已完成（本地 React 19 用例；旧单页参考已于 2026-11-25 退役并重定向到 `#/catalog`） | `#/components` 曾提供 27 个共享组件的实际用例、关键 props / 事件、代码与键盘说明（P4 新增 Form、Drawer 底部编排与 DescriptionList 只在独立组件页，旧单页参考保持 27 个）；适用的禁用 / 加载 / 错误 / 只读和长内容可操作；11 月 7 日同步顶部通知与倒计时说明，明暗 / 窄屏验证见开发记录 |

前三项完成指本轮真实页面的有限组合验收，C-02.4 已补齐独立用法页；这仍不等于每个组件的所有组合或所有消费环境均已验收。之后按页面需求决定新增组件，不以复制组件实现或静态截图替代运行用例。

定向检查为 `npm run type-check`、`npm run test:workbench`、`npm run check:tokens`、`npm run check:notices`；完整基线使用 `npm run build`。浏览器验收由 E-02 的矩阵驱动，日期化证据见[本周记录](../devlogs/2026-W45.md)。不推断 Flutter、其他 React 主版本或产品接入可用。

## 组件用法页与本轮收敛

2026-11-05，`apps/docs/src/ComponentsPage.tsx` 直接导入共享组件，按操作、字段、选择、反馈、导航五组展示。桌面从“开发参考 → 组件用法”进入，移动端从账号菜单进入；保留三代表页的主导航。示例仅在当前分组内保留内存状态，离开分组 / 页面即重置，不写入资源、正文或偏好。关键 props 与代码示例帮助理解用法，完整类型仍以共享包导出为准；示例内容以中文和 English 合成文案为主，不承诺文档全文英文化。

2026-11-07 的 B2 采用：组件页临时 Surface & state spike 在候选方向确认后已移除，共享变更与示例保留如下：

- 新增 `control-surface-filled` token（浅色 `#F0F2F5` / 深色 `#272C33`），由 token 管线生成。
- `Input` / `Textarea` / `Select` 增加可选 `surface?: 'outline' | 'filled'`，默认仍为 `outline`；填充态使用 token 表面、透明边框，hover 用 85% 表面 + 文本色混合，focus 回到 surface + `border-control`，invalid 保持 danger 边框，readonly 使用 muted。
- 组件示例使用真实 `surface="filled"`；Textarea 示例保留一条填充字段。分组表面与状态层未进入共享组件，Button 沿用现有 action / bg-selected / inset 状态，不新增状态 token。
- 设置页当时作为首个采用页面，4 个 Select 改为 filled；资源库搜索、文档与其他页面仍为 outline。所有者已确认该采用，设置页 filled 纳入 F-02.4 基准修订。
- 2026-11-08 RadioGroup 修订：设置页界面语言、显示密度、正文字号、段落行距改为横向 RadioGroup；设置页不再使用 filled Select，filled 字段保留在组件示例与其他页面。原 B2 记录保留为历史采用，不删除 token 或 API。

按所有者“桌面按钮、输入框、选择器偏大”的反馈，展示站默认偏好改用已有 compact 档；共享 token 值与 API 未改。Input / Select 的纵向内边距随现有高度计算，普通字号时桌面三档对齐到 30 / 34 / 38px，移动为 38 / 42 / 46px（2026-11-07 重命名为紧凑 / 标准 / 宽松，2026-11-14 调整档位）；Textarea 保留多行留白，大字号允许自然撑高，coarse / none pointer 保留至少 44px 控件范围，fine pointer 不再仅因窗口变窄而放大。Button 长文案可换行，避免大字号溢出。

Safari 的指针激活不一定自动聚焦按钮；Button 在执行 onClick 前显式聚焦自身（preventScroll），资源详情的原生按钮采用同一方式，保证 Dialog / Drawer 能记录并恢复真实入口。消费者仍可在 onClick 内主动移动焦点。Safari 原生窗口已复验这两条关闭路径，其他浮层组合仍按具体环境判断。

## 顶部通知与倒计时（2026-11-07）

按所有者对底部通知的反馈，Toast 改为顶部居中的深色胶囊：关闭按钮的边框即 4500ms 倒计时环，走完后自动关闭；悬停或聚焦时暂停，离开后继续。Escape、关闭按钮与向上滑动都可关闭，F8 仍进入通知区域。减少动效时，进出场动画和边框进度动画停止，关闭按钮显示静态边框，仍在 4500ms 后自动关闭。其他页面与 ComponentsPage 示例直接获得同一形态。

倒计时环使用 `pathLength="1"` 的圆角矩形描边，随时间增加 `stroke-dashoffset`；暂停状态由 Radix Toast 的 `onPause` / `onResume` 同步到 `data-paused`，避免动画与自动关闭时间脱节。通知不进入页面布局，也不改变固定单屏的滚动所有者。

## 对话框关闭尺寸与 chrome（2026-11-07）

此前关闭按钮只在展示站 ≤799px 覆盖；本轮把 32px 可视、44px 命中的关闭按钮收进共享 Dialog / Drawer（`.rd-dialog-close`，`::after` 外扩），展示站删除重复覆盖。footer 按钮由展示站按 [DR-17](../design/design-rules.md#dr-17) 随控件密度（桌面 34 / 移动 38–46），触屏命中 44 / 44 / 46；Dialog 正文表单同样随密度，不单独缩小。公开 props 未变，键盘、焦点恢复与 Escape 行为沿用原合同（2026-11-15 新增可选 `closeDisabled`，见文末）。


## 表单可用性吸纳（2026-11-08）

按外部移动端表单清单一轮评估，只落地现有页面可验证的部分，详细判断见[表单可用性规则](../design/patterns/forms.md)：

- `FormField` 必填星号使用 danger 色；不改变标签、hint、error 结构和公开 props。
- 资源新建弹窗：名称在失焦时校验空值与重名，提交复用同一规则；名称与摘要补常驻 hint。
- 文档编辑：标题在失焦时校验空值，保存复用；标题补常驻 hint。
- 组件用法页的 FormField 示例改为失焦或提交校验，展示输入时清除、失焦显示的节奏。
- 验证码、上传、日期、滑块、自动补全、级联、标签、密码与单选组只登记为候选，等真实页面需要时再进入 C-02；本轮不因截图新增组件。
- 验证：`npm run type-check`、`npm run build` 通过；资源弹窗、文档标题、组件示例定向浏览器检查 19/19；未覆盖 Safari / Firefox、屏幕阅读器与复杂表单组件。必填星号颜色已纳入 F-02.4 第二版运行基线。


## RadioGroup 与设置页单选（2026-11-08）

按表单可用性规则 #10，新增 `RadioGroup` 并替换设置页 4 个 2–4 项字段；5 项以上仍用 Select，可搜索 Combobox 仍为候选。

- API：受控 `value` / `onValueChange`，`options: { value, label, disabled? }[]`，`orientation: vertical（默认）| horizontal`，`name`、`required`、`disabled`；FormField 内自动关联 label、hint / error 与 invalid 状态。
- 键盘：Tab 进入当前选中项；方向键移动并选中，鼠标点选后改用方向键也会显示焦点环；Space 选中；禁用项跳过。字段标签的 `htmlFor` 锚定当前选中项，点击字段标签不会误选第一项。
- 视觉：列表单选使用 18px 圆点，选中用 action 色填充；粗指针 / 无指针设备每个选项至少 44px 行高。设置页使用横向单选组，桌面控件列放宽到 320px 并右对齐，窄容器换行；移动单列左对齐。
- 验证：type-check、build 通过；设置页与组件页定向浏览器检查 28/28（四组单选、方向键即选中、字段标签不误选、保存、语言切换、桌面右对齐 / 移动左对齐、390 / 514 / 1440、514 + 200% 基础字号、无溢出、无 pageerror / 4xx）。
- Safari / Firefox 后续复验见 [E-02.5](workbench-preview.md#e-025-补验检查项)。设置页 RadioGroup 视觉已纳入 F-02.4 第二版运行基线。


## Avatar 与 Tag（2026-11-08）

按家族 UI 盘点与 shadcn/ui 参考，新增两个展示组件；Avatar 用于侧栏账号 / 工作区，Tag 用于资源与文档标签，组件用法页扩到 19 个。

- Avatar：`name` 用于可访问名称与首字回退，`src` 图片加载失败回退，图片源变化后重新尝试，`fallback` 可覆盖回退文字，`shape: circle（默认）/ square`，`size: sm / md / lg`；装饰性用法设置 `decorative`，避免与父级按钮名称重复。
- Tag：中性标签，`children` 文本；只负责标签，不承担状态语义；状态继续用 StatusBadge。两者都是纯展示，不进入 Tab 顺序。
- 接入：侧栏账号 / 工作区头像、资源详情标签、文档属性标签；组件用法页提供回退、图片、方形 / 圆形、尺寸与长文本示例。
- 验证：`npm run type-check`、`npm run build` 通过；定向浏览器检查 19/19（侧栏头像回退 / 装饰性、资源与文档标签、组件页图片加载、明暗、390 无横向溢出、无 pageerror / 4xx）。
- 未覆盖：屏幕阅读器实际朗读。图片失败、损坏 URL 与换源重试的 Safari / Firefox 结果见[单一入口组件补验](#单一入口组件补验2026-11-09)。视觉已纳入 F-02.4 第二版运行基线。


## Skeleton（2026-11-08）

- 目标：为家族工作区加载提供通用占位；不把动画当作唯一加载反馈。
- API：`width` / `height` 接受 CSS 长度或数字，`className` / `style` 可覆盖；组件自身 `aria-hidden`，外层用 `aria-busy` / `role="status"` 说明正在加载，完成后移除占位。
- 视觉：`--rd-bg-muted` 表面 + 低对比高光扫过；`prefers-reduced-motion: reduce` 时保留静态占位、停止动画。
- 接入：组件用法页反馈组；本仓没有真实异步页面，未伪造加载态。家族 Radish 工作区有 Skeleton 使用位置，后续真实页面需要时再接入。
- 验证：`npm run type-check`、`npm run build` 通过；定向浏览器 26/26（含 Avatar / Tag / Skeleton、正常 / 减少动效、390 无横向溢出）；表单 19/19、RadioGroup 28/28 复跑通过。


## InputOTP（2026-11-08）

- 目标：为家族登录 / 验证码类场景提供通用输入；参考 Radish `@radish/ui` 的 PasscodeInput 行为，但不搬产品实现。
- API：受控 `value` / `onValueChange`；`label` 必填，`length` 默认 6；`hint` / `error`、`required`、`disabled`、`autoFocus`、`name`、`onEnterPress`。
- 视觉：每格为正方形，与标准控件同高；细指针随控件高度（桌面 34 / 移动 38–46），粗指针 44 / 44 / 46（`--rd-touch-height`）；数字使用 mono 字体。
- 键盘 / 输入：数字自动前进，Backspace 清除当前或上一格，Delete 清除当前格。清空中间格时，右侧数字保留原位，`onValueChange` 继续返回连续数字字符串。支持方向键、Home / End 和系统粘贴快捷键，粘贴按位填充。每格有独立可访问名称，组用 `aria-labelledby` / `aria-describedby` 关联标签与说明。
- 表单：`name` 时额外提交完整值的隐藏字段；错误状态通过 `aria-invalid` 与 danger 边框表达。
- 接入：组件用法页字段组示例；本仓暂无真实登录页，未伪造验证码页面。家族 Radish 的 PasscodeInput 是后续真实接入参考。
- 验证：`type-check` / `build` 通过；定向浏览器 21/21（6 格、正方形、与标准控件同高、自动前进、Backspace、粘贴、无障碍名称、错误 / 禁用状态、Inter / JetBrains 字体、390 无溢出、无 pageerror / 4xx）。
- 未覆盖：真实登录 / 验证码流程、屏幕阅读器实际朗读。命名字段的表单夹具和 Safari / Firefox 结果见[单一入口组件补验](#单一入口组件补验2026-11-09)。


## ConfirmDialog（2026-11-08）

- 定位：基于现有 `Dialog` 的确认组合，不新增浮层原语；复用叠层、焦点约束、关闭与恢复。
- API：`open` / `onOpenChange`、`title`、`description`、`children`、`confirmLabel` / `cancelLabel`、`tone: default | danger`、`loading`、`onConfirm`、`closeLabel`。
- 交互：`role="alertdialog"`；初始焦点在取消按钮；Tab 在两个操作间移动；Escape / 关闭按钮关闭并回到入口；`loading` 时取消、关闭与遮罩关闭被拦截，确认按钮显示加载。
- 接入：组件页反馈组、资源删除、文档放弃修改；危险操作用 danger tone，破坏性说明放在 description / children。
- 验证：`type-check` / `build` 通过；定向浏览器 24/24（alertdialog、标题 / 描述、初始焦点取消、确认结果、Escape 与回焦、loading 拦截关闭、真实文档放弃 / 继续编辑、390 无溢出、无 pageerror / 4xx）。
- 未覆盖：`loading` 异步确认的实际业务路径、屏幕阅读器实际朗读。文档放弃修改的 Safari / Firefox 结果见[单一入口组件补验](#单一入口组件补验2026-11-09)。


## ToggleGroup（2026-11-08）

- 定位：单选 / 多选分段组，参考 shadcn/ui ToggleGroup 与 Radix 语义；不新增运行时依赖。
- API：`type: single（默认）| multiple`、`value` / `onValueChange`、`items: { value, label, disabled? }[]`、`label`、`disabled`、`className`。
- 语义：单选由 Radix 提供 `radiogroup` / `radio` 与 `aria-checked`；多选使用 `toolbar` / `button` + `aria-pressed`；`label` 必填，禁用项不响应。
- 接入：资源库类型筛选使用单选（全部 / 文档 / 清单），保留原筛选结果；组件页展示多选、方向键、Space 与状态文本。它替代了原资源页的 Tabs 过滤，Tabs 仍用于设置 / 组件页。
- 验证：`type-check` / `build` 通过；定向浏览器 16/16（单选筛选、多选追加 / 取消、禁用项、方向键、Space、390 无横向溢出、无 pageerror / 4xx）。
- 未覆盖：多选在真实产品页面、屏幕阅读器实际朗读。资源类型单选的 Safari / Firefox 结果见[单一入口组件补验](#单一入口组件补验2026-11-09)。


## Accordion（2026-11-08）

- 定位：单选 / 多选折叠组，参考 shadcn/ui Accordion 与 Radix；不新增运行时依赖。
- API：`type: single（默认）/ multiple`、`items: { value, label, content, disabled? }[]`、`value` / `defaultValue` / `onValueChange`、`label`、`className`；single 可 `collapsible`。
- 交互：标题为 button，Tab 进入，Enter / Space 展开 / 收起，方向键在标题间移动；内容区域由 Radix 关联，禁用项跳过；减少动效时箭头不旋转。
- 接入：文档页移动端“本文目录”取代原生 `<details>`，保留原目录链接与 44px 顶栏；组件页新增单选折叠示例。桌面目录仍是常驻侧栏。
- 验证：`type-check` / `build` 通过；定向浏览器 14/14（默认可展开项、单次一项、禁用项、Space、移动目录展开 / 收起、390 无横向溢出、无 pageerror / 4xx）。
- 未覆盖：多选折叠在真实产品页面、屏幕阅读器实际朗读。移动目录的 Safari / Firefox 结果见[单一入口组件补验](#单一入口组件补验2026-11-09)。Progress 暂缓，等真实异步进度流程。

## 单一入口组件补验（2026-11-09）

- Avatar 在 Safari 的损坏内联图片上收到错误事件，却仍保留损坏的 `img`。移除会清空快速失败的挂载 effect，按当前图片源记录失败。两款浏览器均验证有效图片、损坏内联图片、损坏 URL 图片、换图恢复和重新切回失败源。
- Skeleton 在 Safari 与 Firefox 的默认模式保留扫光，减少动效时显示静态占位并保留 `aria-hidden`。InputOTP 在组件示例验证粘贴处理、删格保留后续位置和补位，独立表单验证 `name` 只提交一项并保留前导零。Safari 另用原生粘贴、键盘和点击提交，得到 `012945`。
- ConfirmDialog 在文档编辑中验证描述关联、取消按钮初始焦点、继续编辑时回焦并保留草稿、放弃后回到编辑入口。资源类型筛选和移动目录定位通过页面组合验收。浏览器版本、布局与本轮限制见 [E-02](workbench-preview.md#单一入口补验2026-11-09) 和[开发记录](../devlogs/2026-W46.md)。

## TagInput（2026-11-09）

- 资源已有标签数据、详情和搜索，新建表单接入 [TagInput](workbench-preview.md#新建资源的标签)。共享组件复用 Input、Button、IconButton 和 Tag，调用方决定如何解析、验证和提交草稿。
- 调用方控制 `value` 和 `draft`。`onValueChange` 接收删除后的标签，`onDraftChange` 接收正在编辑的文字，`onAdd` 由调用方校验并提交草稿。添加按钮和逐项删除按钮的名称由 `addLabel` 与 `removeLabel(tag)` 提供。在 FormField 内由现有 Input 关联字段标签、帮助和错误，独立使用时传 `label`。禁用时输入、添加、删除均不可操作。
- 添加与删除后焦点回输入框，输入为空时 Backspace 一次删除一项，组合输入期间保留 IME 按键。长标签在窄容器换行，粗指针下操作沿用 44px 目标。组件页可尝试有效输入、超限错误与禁用状态。
- Chrome 首验后，Safari 27.0.1 与 Firefox 159.0.1 各通过 12 组布局与 4 组功能流程。原生键盘与焦点环在 Safari 的 Option+Tab 和 Firefox 前台的 Tab 路径验证。Safari / Firefox 的粗指针 44px 命中、真实输入法、实体设备和屏幕阅读器朗读待验证。视觉已由所有者复审确认并登记为 [F-02.4 修订](visual-baseline-proposal.md#taginput-修订登记2026-11-09)。[开发记录](../devlogs/2026-W46.md#taginput-跨浏览器补验2026-11-09)

## 浮层入场试点（2026-11-14）

- 背景：评估外部动效库 EasyUI（MIT，React + Tailwind + Framer Motion）后不引入依赖，只借“浮层从触发边生长”的关系，用现有 CSS 与 token 实现。
- 实现：Select / DropdownMenu / Tooltip 打开时 `opacity 0 → 1`、`scale .96 → 1`，原点取 Radix 的 popper transform-origin；Select / Menu 160ms，Tooltip 120ms，缓动 `ease-enter`。关闭仍即时，不做退出动画。
- 验证：Chrome 157 无头实测 computed 值与截图。`data-side="top"` 的账户菜单原点落在右下，底部 Select 原点落在左上；Tooltip 以 `delayed-open` 走 120ms；减少动态下 `animation: none`。键盘 Enter 打开、首项焦点、Escape 关闭并回焦不变。
- 边界：未覆盖 Safari / Firefox、真机、低帧率设备和 Flutter 对应语义；视觉未提交基准评审。

## Pagination 与 TableOfContents（2026-11-14）

- 来源：R1 资源库底部分页与 R3 文档目录此前都是 `apps/docs` 的一次性结构和 CSS。本轮按真实用法抽为共享原语，页面只传数据、回调和文案。
- Pagination：`page` / `pageCount` / `pageSize` / `totalItems`，`onPageChange`、`onPageSizeChange`；`labels` 覆盖导航名、统计、每页条数、页码、位置、跳页与错误文案。组件自带页码省略（`paginationRange`）与跳页校验（`validatePage`），无效输入用 `role="alert"` 报错并保留输入。单页显示 `1 / 1`；窄屏隐藏页码与跳页，改为显示当前位置。
- TableOfContents：`items: { id, level, text }[]`、`currentId`、`label`；`hrefFor` 决定链接地址，`onNavigate(id, event)` 交回页面处理同章节滚动偏移与修饰键。当前章节使用 `aria-current="location"`，三级标题按层级缩进。
- 纯函数 `paginationRange` / `validatePage` 移到 `packages/react/src/pagination.ts`（无 JSX），页面模型只保留 `pageCount`；原有测试改为直接导入新位置，断言不变。
- 验证：Chrome 157 无头，1440 / 390 / 320+200%、明暗。单页、三页、页码切换、跳页非法与合法、390 隐藏页码与跳页、目录当前章节、键盘 Enter 激活页码与目录链接、组件页五组 tabs 窄屏换行均通过；无横向溢出、无 pageerror。跳页按钮焦点环距面板边缘 13px，未被裁切。
- 边界：只验证细指针无头环境；粗指针 44px 命中、Safari / Firefox、真机与屏幕阅读器未复验。窄屏目录链接在精细指针下按密度保持约 37px，粗指针沿用既有 44px 规则。视觉已随 [2026-11-15 运行基线修订](visual-baseline-proposal.md#2026-11-15-运行基线修订登记)登记。

## Card 表面原语（2026-11-14）

- 来源：概览卡片与色板、视觉基础四类卡片、平台卡片、资源详情面板、文档目录、组件页目录示例各自重复同一套表面配方（`border-soft` + `radius-panel` + 12 / 16px 内边距 + surface / muted / app 底色）。本轮抽为共享 `Card`。
- API：`tone: surface | muted | app`、`padding: none | sm（12px）| md（16px）`；默认 `div`，`asChild` 通过 Radix Slot 附着到单个子元素，用于链式卡片，不新增依赖。组件只负责表面与内边距，网格、flex 与定位仍由页面负责。
- 迁移：概览卡片与色板、视觉基础主题 / 字阶 / 空间 / 状态四类卡片、平台入口卡、资源详情 `aside`、文档目录、组件页目录示例。`overview-palette` 移动端原本单独写 10px，统一回到 12px 角色。
- 收敛结果：卡片内边距只剩 `sm` 12px 与 `md` 16px 两档；20 / 24 / 26px 属于页面与区块间距，不再混作卡片内边距。资源详情面板通过 Card `padding` 的 sm / md（12 / 16）按密度传入，页面不再写 padding 覆盖；该例外已收口。
- 验证：Chrome 157 无头实测计算值——概览卡片 12px / `rgb(255,255,255)`、视觉基础主题卡 16px / `rgb(245,246,248)`、平台链接卡 16px、资源详情 12px、文档目录 12px / `rgb(240,242,245)`；1440 / 390、明暗无横向溢出与 pageerror，`asChild` 的 `<a>` 与 `<aside>` 语义保留。证据在忽略目录 `output/card-primitive/`。
- 边界：未覆盖粗指针、Safari / Firefox、真机与屏幕阅读器；视觉基准待所有者评审。Section、Table 与组件页模板仍待下一批。

## Section 区块原语（2026-11-14）

- 来源：视觉基础 5 个区块与组件用法页 27 个示例重复同一套区块 chrome：顶部 1px 分隔线、24 / 20px 区块内边距与标题结构（可带 eyebrow 与说明）。
- API：`title`、`eyebrow`、`description`、`size: md | sm`。`md` 用于阅读型区块（18px 标题、24px 内边距），`sm` 用于密集参考（16px 标题、20px 内边距）；`aria-labelledby` 指向自动生成的标题 id。`description` 只服务文档区块，产品页的控件说明仍按 DR-18 判断。
- 迁移：视觉基础 5 个区块、组件用法页 27 个示例。删除 `.foundation-section`、`.foundation-heading`、`.component-example` 的重复样式；示例内部间距由 Section 的 16px gap 接管，`.component-demo` 不再自带上内边距。
- 验证：视觉基础 1440 截图与迁移前逐字节一致（`09b0dc34…`）；计算值对得上——视觉基础 padding 24 / 标题 18px / 说明 max-width 760px，组件示例 padding 20 / 标题 16px；390 与明暗无横向溢出，`aria-labelledby` 均可解析到标题。证据在忽略目录 `output/section-primitive/`。
- 边界：未覆盖粗指针、Safari / Firefox、真机与屏幕阅读器；`sm` 区块在紧凑密度下的 12px 由 Section 共享 CSS 消费 `data-density`，页面不再写覆盖；该例外已收口。组件页模板已在后续批次完成。

## Table 表格原语（2026-11-14）

- 来源：R1 资源表格的表格元素、隐藏 caption 与吸顶表头此前只存在于 `apps/docs/styles.css`。
- API：`label`（渲染为视觉隐藏的 caption）、`stickyHeader`（默认 `true`；页面退化到整页滚动时传 `false`），其余透传原生 `table` 属性。组件负责 caption、吸顶表头与单元格基本尺度，列宽、行状态与单位仍由页面组合。
- 迁移：资源列表改用 `Table`，面板改为 `Card padding="none"`；删除页面里的 table / th / td 规则和 fallback 的 `position: static` 覆盖，退化状态改由 `stickyHeader={!scrollFallback}` 表达。
- 验证：1440 下 caption 隐藏且可读、`table-layout: fixed`、表头 `sticky`；内层滚动 120px 后表头仍贴顶；300px 高度触发 `is-scroll-fallback`，表头变 `static`、页面接管滚动；390 隐藏表格并显示列表；明暗无横向溢出与 pageerror。证据在忽略目录 `output/table-primitive/`。
- 边界：Table 通过 `--rd-table-*` 变量消费 `data-density`：表头 42 / 36 / 32、行 64 / 52 / 48、单元格 padding 8 / 4 / 4；页面高度覆盖已删除。R1 首行因两行资源内容实测 51.98 / 52.5 / 64.5（紧凑 / 标准 / 宽松），与 token 化前一致。粗指针、Safari / Firefox、真机与屏幕阅读器未复验；组件页模板与完整示例滚动审计已在后续批次完成。

## 组件页参考模板（2026-11-14）

- 结构：每个组件一条 `ComponentExample`（`apps/docs/src/ComponentExample.tsx`）——Section 标题 → 有边界的预览面板 → Props / Events 与键盘 / 状态 → 可展开的用法代码。示例顺序与分组不变。
- 预览面板：`bg-surface` + `border-soft` + panel 圆角 + 16px 内边距；API 块用一条 `border-top` 与预览分开；代码仍用 `<details>` 折叠，不占首屏。紧凑密度下预览内边距收到 12px。
- 滚动审计：5 个分组共 27 个示例，在 1440 / 390 / 320 + 200% 下逐个比较 `.component-demo` 的 `scrollWidth` 与 `clientWidth`，并检查页面 `scrollWidth`，均无横向溢出；预览面板计算值为 padding 16px、1px 边框、16px 圆角。证据在忽略目录 `output/component-template/`。
- 边界：粗指针、Safari / Firefox、真机与屏幕阅读器未复验；模板视觉待所有者评审，未登记视觉基准。

## 分段控件行高修正（2026-11-14）

- 现象：所有者 200% 字号下看到设置页 tabs 比按钮臃肿，激活项接近圆形。实测默认字号时列表 36 / 项 28 / 按钮 36，是一致的；200% 时列表 55 / 项 47 / 按钮 38——`line-height: 1.5` 让分段项的高度完全随字号线性膨胀。
- 修正：`--rd-segmented-line-height` 1.5 → 1.2，并去掉分段项的垂直内边距（`item padding` 4px 10px → 0 10px，垂直留白交给最小高度）。控件内的行高只服务控件高度，不承担正文阅读节奏。
- 验证：默认字号下列表 36 / 项 28 / 按钮 36，与修改前一致；150% 字号列表 36 / 项 28 / 按钮 36；200% 时列表 39 / 项 31 / 按钮 38；250% 时列表 47 / 项 39 / 按钮 48。控件高度在全区间与按钮同步，单项宽度 72、高度 31（200%），保持药丸比例。组件页五组 tabs 200% 下无横向溢出。行高与内边距变量同时被 Tabs 与 ToggleGroup 消费。
- 跨页一致性：工具条筛选的 `lg` 变体原先 `list 0` + `item = --rd-control-height`，激活项填满轨道，阴影贴边读成边框；tabs 则是 28px 药丸浮在 4px 轨道里。先后改为 `list 2` 与最终 `list 4` + `item 28`，让两处几何完全一致。1000 / 440 实测 tabs 与筛选均为轨道 36 / 药丸 28 / 4px 内边距。最终桌面分段控件与资源工具栏整行统一 34（28px 药丸 + 3px 内边距），移动随密度 38 / 42 / 46（药丸 32 / 36 / 40）；页头与文档工具栏 34。分段控件键盘焦点环 1px。
- 边界：粗指针命中区、Safari / Firefox 未复验；视觉已随 2026-11-15 运行基线修订登记，见 [F-02.4](visual-baseline-proposal.md#2026-11-15-运行基线修订登记)。

## 分段控件焦点环一致性（2026-11-14）

- 现象：组件页 / 设置页的 tabs 用鼠标点击后出现 2px 焦点环，看起来像高亮项带了边框；资源筛选点击后没有。两者尺寸一致时仍然「一个像带边框、一个不像」。
- 根因：Radix Tabs 在 pointerdown 时把焦点交给触发器，Chrome 将其判为 `:focus-visible`；工具栏的 ToggleGroup 不触发该路径。不是边框或阴影样式不同。
- 修正：`TabsList` 记录指针交互，指针触发焦点时不显示环；键盘进入、方向键切换仍保留 2px 环。`data-pointer-focus` 在指针按下时置位，键盘按键或焦点离开列表时清除。
- 验证：点击后 `outline: none`（`data-pointer-focus=true`），方向键切换后 `outline: solid 2px`；资源筛选点击前后均无环。两处高亮药丸一致（28px）。

## 触屏下的分段控件视觉高度（2026-11-14）

- 根因：组件在 `@media (pointer: coarse)` 下把 `.rd-tab`、`.rd-toggle-group__item` 的最小高度设为 44px，视觉跟着变高；而设置页 footer 按钮被页面固定在 36px。设备模拟（iPhone / DPR 2 / 触摸）下就出现 tabs 比按钮高、单项接近方形的观感。细指针环境不会触发这条规则，所以桌面无头验证一直复现不到。
- 修正：触屏下分段控件的**视觉高度保持** 28 / 轨道 36，命中区改由 `::after` 扩展到 44（`inset: calc((44px - item)/-2) 0`），符合 DR-16「视觉可小于 44、命中不能小于 44」。`sm` 24px 项同样得到 44。页面里重复的 `.rd-tab::after` 规则删除。
- 焦点环：`ToggleGroup` 也加入 `data-pointer-focus`，点击筛选不再出现 2px 环；键盘操作仍保留。两处分段控件的点击与键盘表现一致。
- 验证：Chrome 触屏模拟 440×956 / DPR 2 下，设置页 tabs 150×36、单项 46×28、命中 44；资源筛选轨道 36 / 项 28 / 命中 44；footer 按钮 36。明暗与窄屏无溢出。
- 边界：未在实体设备、Safari / Firefox 复验。

## 触屏按钮与移动目录表面（2026-11-14）

- 首页 hero 按钮 44、页脚按钮 36：根因同分段控件——`@media (pointer: coarse)` 把 `.rd-button` 视觉高度撑到 44，而部分页面把 footer / 工具栏按钮钉在 36。修正：触屏下按钮视觉保持 36 / 32，命中区由 `::after` 扩展到 44；同时在 ≤799px 把 `--rd-control-height` 统一到 36（原先 hero 等未列入页面容器白名单，退回密度 32）。
- 移动端目录是透明底 + 10px 圆角，PC 是 muted 底 + 16px 圆角。修正：`.mobile-outline` 改用 `bg-muted` + `radius-panel`，与 PC 的 `Card tone="muted"` 同一表面。
- 资源筛选的「边框」是点击后的焦点环；`ToggleGroup` 补 `data-pointer-focus` 后与 tabs 一致，指针点击不再显示，键盘仍保留。
- 验证：触屏模拟 440×956 / DPR 2，hero 与 footer 按钮均为 36（同日后续统一为移动 38 / 42 / 46），移动目录 muted / 16px 圆角，筛选点击后无 outline；键盘方向键仍触发 2px 环。
- 边界：实体设备、Safari / Firefox 未复验；输入框 / 选择器当时仍保持 44 视觉高度，同日后续压到 38 / 42 / 46。

## 全局 34px 尺度与 1px 焦点环（2026-11-14）

- 所有者先确认桌面统一 34；移动随后按下一节调整为 38 / 42 / 46。桌面密度为 **30 / 34 / 38**；键盘焦点环统一 **1px**。
- token：`control-height` 34、`control-height-sm` 30、`control-height-compact` 30、`control-height-standard` 34、`control-height-spacious` 38。
- 分段控件：桌面轨道 34（28px 药丸 + 3px 内边距），`lg` 与 `md` 完全相同；移动轨道见下一节 38 / 42 / 46。轨道不再有 32 / 36 两套。
- 图标按钮改用 `--rd-control-height`（34）；标签内的移除按钮单独保持 22px，避免标签被撑高（2026-11-15 粗指针批次改为随控件高度，见文末）。
- 焦点环：组件与展示站的 `outline` 统一 1px；分段控件指针点击不显示、键盘保留；底部导航沿用全局 1px 环。
- 触屏命中：按钮、分段控件视觉 34，命中区由 `::after` 扩到 44。文本输入与选择器在触屏下也压到 34px；按所有者确认，DR-16 增加了对应例外（替换元素无法用伪元素外扩命中，命中即视觉）。按钮、分段、导航仍保持 44 命中。
- 验证：1280 下筛选 / 搜索 / 状态选择 / 页头按钮均 34，图标按钮 34，密度三档实测 30 / 34 / 38；440 触屏下 tabs / 工具栏 34，表单输入 44；键盘方向键焦点环 1px，点击无环；无横向溢出。

## 移动端 38 / 42 / 46 与触控命中（2026-11-14）

- 所有者确认：移动端密度基准改为 **38 / 42 / 46**（紧凑 / 标准 / 宽松，默认 42），触控命中按 **44 / 44 / 46**；桌面维持 30 / 34 / 38（默认 34）。
- 实现：≤799px 时按 `data-density` 映射 `--rd-control-height` 与 `--rd-touch-height`；分段控件药丸 = 轨道 − 6（32 / 36 / 40）；按钮与图标按钮的 `::after` 用 `calc((touch - control + 2px) / -2)` 计算外扩，标签内移除按钮保持 22（2026-11-15 粗指针批次已修订）。
- 文本输入与选择器的命中就是视觉高度（替换元素无法外扩）：紧凑 38、标准 42 低于 44，按 DR-16 的例外接受；其他控件仍按 44 / 44 / 46。
- 页面里重复的 `::after` 命中规则删除，统一由组件计算；弹窗、工具栏、页头不再各自钉高度。移动顶栏的工作区切换、明暗与账号入口统一随密度（38 / 42 / 46），头像用 `calc` 跟随。
- 验证：440 触屏三档实测——紧凑控件 38 / 药丸 32 / 命中 44；标准 42 / 36 / 44；宽松 46 / 40 / 46；搜索与选择器随 38 / 42 / 46；按钮命中 44 / 44 / 46；无横向溢出。

## 跨环境复验与 Pagination 尺寸修正（2026-11-15）

- 复验 11-14 的尺度与第二批原语：Chrome 157.0.8103.51（13 组）、Safari 27.0.1（8 组）、Firefox 159.0.1（8 组），覆盖 1440 / 390 / 320+200%、1440+200%、390+200%、明暗、桌面紧凑 / 宽松与 440 触屏三档；每组 7 个页面和组件页 5 组 27 个示例。矩阵与证据见[开发记录](../devlogs/2026-W46.md#跨环境复验与-pagination-尺寸修正)。
- 发现：Pagination 抽为共享原语时仍保留 30 / 32 / 34 混用：页大小选择器 32、页码 30、跳页输入 32、跳页按钮 30、前后翻页 34；390 的页大小仍 34，440 触屏被窄屏规则覆盖回 34，桌面紧凑 / 宽松仍是 32。单页状态只显示选择器，页码与跳页默认隐藏，单页截图容易漏检。
- 修正：Pagination 内部控件统一消费 `--rd-control-height`；页码与跳页按钮改用标准 Button；页大小选择器、跳页输入与前后翻页图标随控件尺度（桌面 30 / 34 / 38，移动 38 / 42 / 46）；删除窄屏固定 34、触屏撑到 44 与选择器 `::after` 的旧规则。触屏只放大选择器 / 输入文字，命中区保持视觉高度（DR-16 例外）。
- 结果：1440 标准多页的页大小 / 页码 / 前后翻页 / 跳页输入 / 跳页按钮均为 34（条 48），紧凑 30（条 48），宽松 38（条 63）；390 / 440 标准 42（条 55），紧凑 38（条 51），宽松 46（条 59）；320+200%（触屏）分页条 117–121px，无横向溢出。三款浏览器在 1440 标准多页一致，7 个页面与 27 个示例无横向溢出或 wide demo；焦点环在 Chrome 指针抑制 / 键盘 1px、Safari 与 Firefox 键盘 1px 通过。
- 边界：未覆盖实体设备、真实屏幕阅读器、Windows、Safari / Firefox 粗指针与触控、真实输入法和 Flutter；Safari 以 iframe 固定视口，Firefox 为无头实例；视觉已随 2026-11-15 运行基线修订登记（`b411f79`）。11-14 Pagination 条目中的 Safari / Firefox 与粗指针缺口已由本节补验，实体设备与屏幕阅读器仍未覆盖。

## Dialog / Drawer 与 Accordion 入场（2026-11-15）

- 目的与完整规则见 [05 动效](../design/foundations/05-motion.md#dialog--drawer-与-accordion-入场2026-11-15)；触发为 Dialog / ConfirmDialog / Drawer 打开与 Accordion 单项展开 / 收起，关闭 Dialog / Drawer 仍即时卸载，不等待动画。
- Dialog：面板 `opacity 0 → 1`、`scale .98 → 1`，160ms `--rd-ease-enter`；`scale` 使用独立变换属性，避免覆盖 `.rd-dialog` 的居中 `transform`。Drawer 用 `translate 16px 0 → 0` 从右侧滑入；展示站 `.resource-sheet` 在 ≤799px 覆盖为 `translate 0 16px → 0` 的底部纵向滑入。
- Accordion：内容使用 Radix 的 `--radix-accordion-content-height` 做 `height` 与 `opacity` 的展开 / 收起，160ms；收起结束后内容带 `hidden`，焦点、Escape 与键盘切换合同不变。
- 验证：Chrome 157.0.8103.51 无头，`Animation.setPlaybackRate(0.1)` 取中间帧；Safari 27.0.1 / Firefox 159.0.1 以 2s 动画覆盖取中间帧。Dialog `opacity .75 / scale .995` 且居中 `transform` 保持；Drawer translate 中途值；Accordion 高度与透明度按 160ms 运行，收起后 `hidden`；减少动态下三者 `animation: none`；无 pageerror。资源库底部 sheet 与文档右侧目录分别复验。证据在忽略目录 `output/motion-dialog-accordion-2026-11-15/`。
- 分段指示器：按所有者选择的 B 交叉淡入实现，`.rd-tab` / `.rd-toggle-group__item` 的 `background-color` / `box-shadow` / `color` 使用 160ms `--rd-ease-enter`；不移动药丸、不新增结构或共享 API；减少动态下 `transition: none`。Chrome 1440 分组 tabs 与 390 资源筛选中间帧 / 落定通过，Safari / Firefox 以 2s 过渡覆盖复验。代码提交为 `520bf1e`。
- 边界：真机、低帧率设备、Flutter 与 Safari / Firefox 的减少动态未实机验证；所有者 2026-11-15 已确认，纳入 F-02.4 动效补充。A 滑动方案保留为后续候选，见 [05 动效](../design/foundations/05-motion.md#分段指示器2026-11-15)。

## Select 触发器与候选项字号（2026-11-15）

- 现象：R1 每页条数选择器在 PC / 移动视图下，选中显示（触发器值）与候选项字号不一致。触发器在触屏由 `.rd-select` 切到 16px，内容与候选项仍停留在 13px；portal 内容在部分环境还会继承页面字号，导致 PC 上候选项反而偏大。
- 第一步修正（`4d72db1`）：`.rd-select-item` / `.rd-menu-item` 显式使用 `--rd-font-size-sm`、`line-height: 1.5`；触屏下内容、候选项与触发器一起切到 16px。
- 第二步（`36c86f4`）：所有者反馈 16px 在页脚的密集 chrome 中仍突兀。`Select` 新增可选 `size: sm | md`：`sm` 用于页大小 / 状态筛选等 chrome，触发器、内容与候选项在桌面和触屏都保持 13px；`md` 用于表单，桌面 13 / 触屏 16，与 16px 输入框一致。选中项保留 500 字重，行高、选项宽度与选中逻辑不变。
- 结果：390 触屏下 chrome 选择器 13 / 13、表单选择器 16 / 16；320+200% 触屏分别为 26 / 26 与 32 / 32；1440 均为 13；候选项行高 34 / 44 / 60；无横向溢出、无 pageerror。证据在忽略目录 `output/select-font-2026-11-15/` 与 `output/select-chrome-size-2026-11-15/`。
- 边界：Chrome 1440 / 390 触屏 / 320+200% 触屏；Safari / Firefox、实体设备与屏幕阅读器未复验；所有者已确认 chrome 13px 合适，随 F-02.4 补充记录。代码提交为 `4d72db1` / `36c86f4`。

## 组件状态 / 键盘审计与 Batch A（2026-11-15）

- 起点为 `dev` / `898aef3`，工作区干净；按 27 个组件 × 状态 / 键盘 / 明暗 / 390 / 320+200% / 真实页面用法完成审计。缺口排序、逐项矩阵与证据在忽略目录 `output/component-state-audit-2026-11-15/`；本轮实施证据在 `output/batch-a-2026-11-15/`。
- G1 菜单 → Dialog 回焦：Dialog 打开时同时记录打开中的菜单触发器，关闭时优先回到该触发器；菜单项本身被卸载后不再把焦点落到 `body`。覆盖工作区“关于本地演示”、页面菜单“恢复演示数据”、资源详情“版本信息 / 删除资源”。
- G2 loading 焦点：Button / IconButton 的 loading 改用 `aria-disabled` + `aria-busy`，保留焦点并拦截重复点击 / 隐式表单提交；显式 disabled 仍用原生 disabled。Dialog 新增可选 `closeDisabled`，ConfirmDialog loading 时取消按钮 native disabled、关闭按钮禁用，确认按钮保留焦点；loading 结束后仍由 Dialog 回到入口。
- G3 尺度与触控：资源详情“打开 / …”改用共享 `Button size="sm"` / `IconButton size="sm"`，删除页面 28px 覆盖，桌面 30、移动随密度 38 / 42 / 46；`IconButton` 的 sm 尺寸与粗指针命中随之生效。TagInput 标签在粗指针下随控件高度撑高，删除按钮视觉随控件 38 / 42 / 46、命中经外扩到至少 44；Switch 用 44 高 `::after` 命中，Accordion 粗指针标题 44。细指针下 TagInput 删除按钮仍为 22px 视觉，避免撑高标签。
- G4 破坏性确认：未保存离开、恢复演示数据、重新初始化文档库从普通 Dialog 迁到 ConfirmDialog；统一 `alertdialog`、初始焦点取消和 Tab 顺序。恢复演示数据由页面管理 `loading`，写入失败保留错误。
- G5 ToggleGroup 单选：单选组在项获得焦点时同步 `onValueChange`，方向键移动即选中，符合 radiogroup / radio 合同；多选 toolbar 行为不变。组件页键盘说明同步。
- 验证：Chrome 157.0.8103.51 无头；键盘路径（菜单回焦、ConfirmDialog loading Tab、分享慢剪贴板、单选方向键）、390 粗指针命中、桌面 / 移动详情动作尺寸，以及 1440 / 390 / 320+200% × 明暗 × 7 页和 27 个示例无横向溢出；`npm run type-check`、`npm run check`、`npm run build` 通过。证据见 `output/batch-a-2026-11-15/report.json` 与截图。
- 边界：Safari / Firefox、实体设备、真实屏幕阅读器、真实剪贴板权限和真实输入法未复验；G5 的“方向键即选中”是本轮所有者确认的行为变化。TagInput 粗指针标签变高、详情动作由 28 变为 30 / 38–46 属于视觉修订，所有者于 2026-11-15 复审两处并通过，纳入 [F-02.4 Batch A 修订](visual-baseline-proposal.md#组件状态--键盘-batch-a-修订登记2026-11-15)（代码 `477e2fe`）。

## 组件状态 / 键盘 Batch B（2026-11-16）

- 起点为 `dev` / `334edc4`，工作区干净，`origin/dev` 同点。按所有者确认的范围实施审计剩余项 G6–G8；不新增共享 API、不改 token、不改页面原语。所有者于 2026-11-16 复审 Toast 焦点环与关闭按钮间距并通过；实现本地提交为 `7ce3ec0`，未推送。
- G6 Toast 区域与焦点：`Viewport` 的区域名改为 `${label} ({hotkey})`，由 Radix 把 `{hotkey}` 替换为 `F8`，中文界面实测「通知 (F8)」、英文界面「Notification (F8)」；Provider 的播报名称仍用 `label`。F8 / Tab 进入提示后关闭（Escape、关闭按钮、自动消失）时，优先把焦点还给打开 Toast 的控件；打开控件已卸载或被禁用时，回到进入提示前的位置；两者都不可用时把焦点移出空 viewport，不把焦点留在不可见区域。鼠标点击的打开控件由模块级 `pointerdown` 记录兜底，覆盖 App 以 `key` 重挂载 Toast 与 macOS Chrome 点击按钮不聚焦的情况；自动消失且用户已在别处操作时不抢焦点。viewport 与胶囊在键盘焦点下分别使用 1px `--rd-focus-ring`、4px / 2px 偏移；胶囊右内边距 11px，关闭按钮的聚焦环与胶囊边界不重叠，减少动效下不依赖动画表达焦点；组件页 Toast 的 Props / 键盘说明同步区域名与回焦行为。
- G7 资源空结果播报：`ResourcesPage` 增加常驻 `sr-only` `role="status"`，从有结果变为无结果时播报「没有匹配的资源」；资源本身为零时播报「还没有资源」；恢复结果后清空。空态视觉块不新增 `role` / `aria-live`，避免重复播报；没有为它新增共享 EmptyState API。
- G8 资源移动选中态：移动列表的资源按钮补 `aria-pressed`，与桌面表格按钮一致；视觉选中与 `aria-pressed` 同步，列表 `<li>` 不冒充可选中语义。桌面按钮行为不变。
- 验证：Chrome 157.0.8103.51 无头。Toast 的区域名、F8 → viewport 1px 环、Tab → 胶囊 1px 环、Escape / 关闭按钮回到触发按钮、自动消失不抢焦点、禁用打开控件时焦点落到 body、进入提示前位置兜底、`prefers-reduced-motion` 下关闭回焦均通过；资源空结果中英文与零资源播报、390 移动选中态 `aria-pressed` 切换与详情抽屉打开通过；7 个页面 × 1440 / 390 / 320+200% × 明暗共 42 组与 27 个组件示例三组组合无横向溢出、无 pageerror。`npm run check` 与 `npm run build` 通过。证据在忽略目录 `output/batch-b-2026-11-16/`。
- 边界：Safari / Firefox、实体设备、真实屏幕阅读器朗读与真实输入法未复验；200% 为根字号 32px 模拟。组件页同时存在 App 与示例两个 Toast viewport 的复用风险（审计 G12）未处理；G9 InputOTP、G10 Select / Menu 选项焦点环、G11 hover 状态未进入本批。Toast 焦点环与关闭按钮间距已由所有者 2026-11-16 复审通过，登记见 [F-02.4 Batch B 修订登记](visual-baseline-proposal.md#组件状态--键盘-batch-b-修订登记2026-11-16)。

## 组件状态 / 键盘 Batch C（2026-11-16）

- 起点为 `dev` / `5c5ee0b`，工作区与暂存区干净，`origin/dev` 同点。所有者确认本批范围为 G10 + G11 + G14，并选定 G10「保留高亮、写明例外」、G11「三处都补轻量 hover」；不新增共享 API、不改 token、不改页面结构。所有者于 2026-11-16 复审 hover 与选项焦点口径并通过；实现本地提交为 `1a0e206`，未推送。
- G10 Select / Menu 选项焦点：保留 `data-highlighted` 的背景与文字色作为键盘焦点表达；新增显式 `.rd-select-item:focus-visible, .rd-menu-item:focus-visible { outline: none }`，避免链接型菜单项继承展示站全局的 `a:focus-visible` 1px 环而在高亮上再叠一层。触发器和菜单触发器仍保留 1px `--rd-focus-ring`。口径已写入 [DR-17](../design/design-rules.md#dr-17) 与组件合同，不新增 API。
- G11 三处 hover：Select outline 触发器 hover 时 `border-color` 由 `border-control` 变为 `text-secondary`（filled 沿用既有背景变化）；Checkbox 未选中 hover 加深方框边界，选中 hover 使用 `action-hover` 背景与边界；Switch 未选中 hover 用 `bg-muted` 与 `text-primary` 的 85% / 15% 混合加深轨道，选中 hover 使用 `action-hover`；三者均以 `:not(:disabled)` 限定，禁用不响应。
- G14 Accordion 示例：组件页示例根节点补 `label="组件示例折叠面板"`，获得可访问名称，不改组件 API。
- 验证：Chrome 157.0.8103.51 无头。Select 边界浅色 `#83938B → #5B6B63`、深色 `#7C8F86 → #9FB2AA`；Checkbox 未选中边界同源，选中背景浅色 `#3E6C8E → #305A78`、深色 `#A9C9E3 → #BED8EE`；Switch 未选中轨道浅色 `#ECF3F0 → rgb(206,214,210)`、深色 `#293536 → rgb(68,80,80)`，选中同用 `action-hover`。禁用 Select / Checkbox / Switch hover 前后计算值不变；`aria-invalid` 的 Select hover 仍保持 danger 边界；Select / Menu 选项（含链接项）`outline: none` 且高亮背景 / 文字色生效；Accordion 根节点 `aria-label` 为「组件示例折叠面板」。7 页 × 1440 / 390 / 320+200% × 明暗共 42 组与 27 个示例三组组合无横向溢出、无 pageerror；`npm run check` 与 `npm run build` 通过。证据在忽略目录 `output/batch-c-2026-11-16/`。
- 边界：Safari / Firefox、实体设备、真实指针设备、真实屏幕阅读器与 forced-colors 未复验；触屏没有 hover 是预期行为。hover 只改边界 / 背景，不改变布局与命中区；视觉已由所有者 2026-11-16 复审通过，登记见 [F-02.4 Batch C 修订登记](visual-baseline-proposal.md#组件状态--键盘-batch-c-修订登记2026-11-16)。

## 组件状态 / 键盘 Batch D（2026-11-16）

- 起点为 `dev` / `b914d39`，工作区与暂存区干净，`origin/dev` 同点。所有者决定保留 InputOTP 并修正 G9：Enter 双提交、错误关联与组件页缺少真实表单示例。改动不新增 props、不改 token、不改其他组件；所有者于 2026-11-16 复审新增表单示例与错误关联并通过；实现本地提交为 `21ebe9e`，未推送。
- Enter：`onEnterPress` 存在时在 keydown 中 `preventDefault` 并只调用一次回调，表单不再隐式提交；未提供回调时不拦截，保留浏览器对所在表单的默认提交。回调与表单提交的取舍由调用方通过是否传入 `onEnterPress` 表达。
- 错误关联：错误文本增加 `role="alert"`；每个数字格与 group 一起通过 `aria-describedby` 指向 hint / error 的说明 id，`aria-invalid` 保持逐格设置。`required` 仍在 group 上以 `aria-required` 表达，原生表单校验由调用方基于受控值处理，不给六个单格分别加原生 `required`。
- 组件页：字段分组新增一个带提交按钮的表单示例，`onEnterPress` 显示「Enter 已触发回调」，表单提交显示「表单已提交」，可直接对比两种路径；同时更新 Props / 键盘说明。
- 验证：Chrome 157.0.8103.51 无头。填满 6 位后在第一格按 Enter，原生 submit 计数 0、状态为「Enter 已触发回调」；点提交按钮后 submit 计数 1、状态为「表单已提交」。错误示例的六个输入格与 group 的 `aria-describedby` 均指向同一错误 id，错误文本 `role=alert`。方向键移动与 Backspace 清除行为不变；6 个组合（1440 / 390 / 320+200% × 明暗）无页面级或示例级横向溢出，无 pageerror。`npm run check` 与 `npm run build` 通过。证据在忽略目录 `output/batch-d-2026-11-16/`。
- 边界：Safari / Firefox、实体设备、真实屏幕阅读器、真实输入法与触控候选词未复验；无 `onEnterPress` 的表单提交路径由浏览器默认行为承担，未单独加页面示例。`f61475e` 的页面级尺寸例外已于 2026-11-16 单独确认；G12 / G13 / G15 无真实页面承载，未进入本批。

## 强制颜色与减少动效补验（2026-11-17）

- 起点 `dev` / `ff3c79e`，工作区与暂存区干净，`origin/dev` 同点。按当前规划的跨环境 / 辅助技术顺位，只补 Chrome 的 forced-colors、`prefers-reduced-motion`、键盘焦点与 Batch A–F 回归，不新增共享 API、token、页面或依赖；普通模式不改。
- 发现：forced-colors 会替换作者设置的背景、边框与阴影，`data-highlighted` 选项高亮、tabs / 分段选中项、分页当前页、侧栏当前项、资源选中行（含移动选中项）、开关、单选与复选的选中底色都被压平（复选框的勾仍可见）；视觉基础页 14 个色板与设置页主题缩略图全部变成同一底色。Toast、Dialog、文档目录当前项与 1px 焦点环本身仍可辨；设置页主题卡的勾选标记仍可见。
- 修复（仅 `@media (forced-colors: active)`）：选项、tabs / 分段选中项、分页当前页与侧栏当前项改用 2px `Highlight` 描边；开关用系统色轨道 / 滑块，复选框与单选改用系统色边框与指示点；资源选中行加 2px 上下边框、移动选中项加描边；色板与主题缩略图用 `forced-color-adjust: none` 保留原色。文字保持 `CanvasText`：本机 Chromium 的 forced-colors 模拟会把 `Highlight` / `HighlightText` 白字画成实心块，描边方案不依赖该路径。改动落在 `packages/react/src/styles.css`、`apps/docs/src/styles.css` 与 `apps/docs/src/foundations.css`。
- 验证：Chrome 157.0.8103.51 无头（Playwright 1.64.0-alpha）。7 页 1440 的强制颜色遍历共 83 个焦点停靠，全部 `:focus-visible` 且焦点可见，无零尺寸焦点、无横向溢出、无 pageerror；390 另做选中态与溢出检查，同样无溢出。Select / Menu 选项、tabs、分段、开关、复选、单选、分页当前页与资源选中态均重新可辨。减少动效下 Skeleton、Toast、Dialog、Drawer、Accordion、Select、Menu 的动画均为 none；Toast 4500ms 自动关闭且焦点留在入口，Dialog 初始焦点在名称输入、Escape 关闭并回焦。Batch A–F 关键路径回归通过：Toast F8 / Escape 回焦、InputOTP Enter 只触发回调而按钮提交、Select 选项正常高亮、资源空结果播报「没有匹配的资源」、移动列表仅当前项 `aria-pressed="true"`。`npm run check` 与 `npm run build` 通过，证据在忽略目录 `output/accessibility-2026-11-17/`。
- 边界：Playwright 的 forced-colors 是模拟，未验证 Windows 高对比真实系统；Safari / Firefox、真实屏幕阅读器、实体设备与真实浏览器 200% 整页缩放未复验。1px 焦点环在强制颜色下可见但比 Windows 默认 2px 细，是否加宽待所有者确认。`data-highlighted` 的描边是 [DR-17 选项例外](../design/design-rules.md#dr-17) 在强制颜色环境下的补充，普通模式仍只有高亮、不叠 1px 环。

## 跨环境焦点缺陷修订（2026-11-17）

- B4 的 InputOTP 在键盘可见焦点进入时按最近边缘滚动，给 1px 焦点环保留滚动余量，继续选择格内数字。TabsList 在 Radix 将键盘焦点留在容器时把焦点交给可用标签，优先当前项。
- C4 / C12 的 Tabs 与 ToggleGroup 在强制颜色下分别绘制 2px 系统色选中边线和 1px 外侧焦点环。悬停保留选中边线。
- 本轮定向复验与边界见[开发记录](../devlogs/2026-W47.md#跨环境报告缺陷的修订与复验)。页面通知位置与保存回焦归 [E-02](workbench-preview.md#2026-11-17-窄屏通知与保存焦点)。
- 实现与文档提交为 `6674bae`，2026-11-17 推送 `dev`，手动 PR Checks（run `44092521435`）通过；不新增 props、token 或其他共享 API。

## Form 与字段校验（2026-11-22）

- 范围：按 P4 首项补齐表单级共享能力，解决三个真实表单各自手写「阻止默认提交 + 校验 + 首个错误聚焦」的重复；不引入声明式校验规则或第二个表单框架，不改 token、路由与其他组件。
- 决策（所有者 2026-11-22 确认方向）：校验责任留在调用方——规则、错误状态与 FormField error 仍由页面维护；Form 只做编排：接管原生提交（noValidate，避免浏览器校验气泡与共享错误 UI 冲突）、调用 `validate()` 取以字段 id 为键的错误、全部通过才调用 `onValidSubmit`、未通过回调 `onInvalid` 并把焦点移到 DOM 顺序中的第一个错误字段。
- API：`Form` 包装原生 form 并透传原生属性；`validate?: () => FormErrors | undefined`、`onValidSubmit?`、`onInvalid?`、`children`。错误文案仍由 FormField 的 `role=alert` 渲染，Form 不渲染错误文案。未采用 Radix Form 的字段注册：现有 FormField 承载 Input / Textarea / Select / RadioGroup / TagInput 等多种控件，绑定 Form.Control 反而增加迁移成本。
- 采用：资源新建弹窗与文档编辑表单改用共享 Form，保留原有失焦 / 提交校验、错误文案、输入清除错误的时机与保存逻辑；资源新建仍由 Dialog 初始焦点进入名称字段。
- 生成与文档：Form 进入组件目录（fields 组，31 个条目 / 28 个组件）；`component-api.generated.ts`、`llms.txt` 与代码高亮生成物同批更新；组件页新增 3 个示例（提交前校验、首个错误字段聚焦、校验事件）。
- 验证：`npm run type-check`、`npm run test:catalog`（11 项）、`npm run test:interaction`（14 项，新增 Form 两项与工作台两个真实表单各一项）、`npm run check`、`npm run build` 通过；Chrome 157 探针覆盖 Form 页 1440 明暗 / 390 与两个工作台表单错误态，7 项检查 0 失败，证据在忽略目录 `output/p4-form-2026-11-22/`。实现 `2a053c1` 与文档登记 `a4f1223` 已推送 `origin/dev`；手动 PR Checks run `45017363740` 的 Web Build 执行 `npm run test:interaction`（14 项）通过；未部署。
- 边界：Form 不承担规则 DSL、异步校验与字段数组；错误只有焦点定位与 FormField alert，没有单独的可见汇总块；Safari / Firefox 未复验；两个工作台表单迁移不改视觉，仍需所有者复审。

## Drawer 底部编排（2026-11-22）

- 范围：P4 目录扩展第 4 项，优先扩展现有 Drawer 的方位能力而不是新增第二套浮层。工作台资源详情在窄屏原本用页面级 `.rd-drawer.resource-sheet` 覆盖成底部抽屉；本批把该编排收进共享组件并删除页面覆盖。
- API：`DrawerProps` 增加 `side?: 'right' | 'bottom'`，默认 right；`side="bottom"` 使用同一 Dialog 合同——Escape、焦点约束、初始焦点与关闭回焦、标题 / 说明 / footer 结构不变，只改变出现方位与进入动效。
- 样式：共享 `styles.css` 提供底部编排：窄屏占满宽度并贴底、顶部圆角消费 `--rd-radius-panel`、正文底部计算 `env(safe-area-inset-bottom)`、`max-height: min(86dvh, 720px)` 内滚动；481px 起为居中 560px 的底部面板。工作台原有的 20px 硬编码圆角与页面动画覆盖随之删除。
- 组件站：Drawer 页新增「底部编排」示例；API 表由 `DrawerProps` 生成（新增 side 行），行为声明补充「方位只改变编排，合同与焦点约束不变」。
- 验证：`npm run test:interaction` 17 项（新增组件页底部抽屉、工作台 390 资源详情与 800–1099 侧向抽屉断点）、`npm run check`、`npm run build` 通过；Chrome 157 探针覆盖 390 明暗、组件页 1440 居中底部面板与 1200 侧向抽屉不变，12 项检查 0 失败，证据在忽略目录 `output/p4-drawer-2026-11-22/`。实现 `2693e81` 与文档登记 `3087220` 已推送 `origin/dev`；手动 PR Checks run `45025132513` 的 Web Build 执行 `npm run test:interaction`（16 项）通过；收尾补 800–1099 断点断言后为 17 项，未部署。
- 边界：不包含拖拽把手 / 下滑关闭 / 半展开状态，这些需要真实移动场景与触控规则；Safari / Firefox 未复验；圆角从页面硬编码 20px 改为语义 token 16px，视觉变化待所有者复审。

## DescriptionList 描述列表（2026-11-23）

- 范围：P4-③。先做家族真实用量审计（console 4 个详情页在用 Descriptions，本站资源详情 / 文档属性 / 版本弹窗已有 3 处页面级 `<dl class="property-list">`），按证据新增共享展示原语，不引入第二套元数据展示方式，不改 token、路由与其他组件。
- API：`items: readonly { label, value }[]`（`value` 可为文本或组件），其余原生 `dl` 属性透传；渲染为原生 `<dl>` 的 `dt` / `dd` 行，标签在左、值在右，长值换行、数字等宽。不含多列 / bordered / 折叠变体，也不声明点击行为。
- 采用：资源详情（侧栏与底部抽屉）、文档属性、版本弹窗改用共享组件；删除页面级 `.property-list` 规则与标记，资源详情的顶部分隔线与内边距保留在页面组合层。
- 视觉：抽取前后对 4 个真实位置 × 1440 / 390 × 明暗共 8 张截图逐像素比较全部一致，几何与计算样式无差异；未新增视觉状态。
- 验证：`npm run test:catalog`（11 项）、`npm run test:interaction`（22 项，新增原生 dl 语义与工作台资源详情采用、组件页目录两项、变更记录页与图标参考页各一项）、`npm run check`、`npm run build` 通过；Chrome 157 探针覆盖 1440 明暗 / 390，3 个示例 dt / dd 齐全、行为表 5 行、API 3 行、代码块均有高亮，无 pageerror 与页面级横向溢出，证据在忽略目录 `output/p4-description-list-2026-11-23/`。
- 边界：只有行式窄栏排版；Safari / Firefox、真实屏幕阅读器与实体设备未复验。组件站页面契约见 [E-03 P4-③](component-site-1.md#p4-description-list-2026-11-23)；实现与文档本地提交，未推送、未部署。

## InputNumber 数字输入（2026-11-24）

- 范围：P4-④。家族用量最强（console 18 / 11 个文件），本站此前无承载；所有者确认以设置页「资源库每页条数」为首个真实页面，并让资源库分页消费。不新增 Slider / Upload，不改 token 与其他组件 API。
- API：受控 `value: number | null` + `onValueChange`；`min` / `max` / `step`、`surface`、`controls` 与 `increaseLabel` / `decreaseLabel`；原生 input 属性透传，`type` / `value` / `onChange` / `min` / `max` / `step` 由组件接管。输入框为 `role="spinbutton"`，带 `aria-valuenow` / `aria-valuemin` / `aria-valuemax`。
- 行为：方向键上 / 下按 step 调整并阻止光标移动，点击上下按钮同样钳制到 min / max；失焦时空值回到最近有效值、越界值钳制；上下按钮不进入 Tab 顺序；`FormField` 内自动关联标签、说明、错误与 required。粗指针 / 触屏隐藏步进按钮，改用数字键盘输入，避免叠放小按钮不满足触控命中。
- 采用：设置页「外观」页签新增 5–50、步进 5 的每页条数，默认 20；资源库初始 `pageSize` 读取偏好，页内仍可临时调整，页大小选项包含当前自定义值。偏好存储从 v2 升到 v3，旧 v2 / v1 数据补默认每页条数，保留主题、语言、密度、字号与行高。
- 组件站：InputNumber 加入时 33 个条目 / 29 个组件（Empty 后当前 34/30），3 个示例覆盖基础步进、精度与边界、表单字段 / 只读；API 16 行、行为 6 条；API / `llms.txt` / 代码高亮 / 站点搜索索引同批生成。
- 验证：`npm run test:catalog`（11 项）、`npm run test:workbench`（17 项，新增 v2→v3 迁移）、`npm run test:interaction`（当时 28 项，新增方向键 / 失焦 / Tab、设置页保存与资源库分页、v2 迁移；Empty 后 29）、`npm run check`、`npm run build` 通过；Chrome 1440 / 390 × 明暗探针覆盖组件页与设置页，1440 两种主题保存后资源库 5 行，无横向溢出与 pageerror，证据在忽略目录 `output/p4-input-number-2026-11-24/`。
- 边界：不做千分位、货币前缀、任意精度格式化、异步校验或空值提交；Slider 仍无承载，Upload 已于 2026-11-25 单独落地；Safari / Firefox 已于 2026-11-24 定向复验通过（4 组组合，含方向键与设置页 / 资源库采用），真实触屏与真实屏幕阅读器未复验。组件站页面契约见 [E-03 P4-④](component-site-1.md#p4-input-number-2026-11-24)；实现与文档本地提交，未推送、未部署。

## Empty 空态（2026-11-24）

- 范围：P4-⑤。承载评审确认目录搜索无结果与资源库筛选 / 首次使用两处空态结构可共享；新增 Empty 并删除页面级 `.catalog-empty` / `.empty-state`。不新增插画、缩略图、空数据列表或新依赖。
- API：`title` 必填；可选 `description`、`icon`、`action`、`align: 'start' | 'center'` 与 `fill`；主文案渲染为 h2，图标统一对辅助技术隐藏；组件不默认加 `role="status"`，播报仍由页面决定；其余原生 div 属性透传，`title` 保留给主文案。
- 采用：目录搜索无结果使用 start + 「清除搜索」；资源库无结果使用 fill 居中 + 「清除筛选 / 新建资源」；空态所在表格滚动区仍由页面布局负责高度。
- 组件站：Empty 进入 feedback 分组（34 个条目 / 30 个组件），3 个示例覆盖基础居中、行内与 fill；API 8 行、行为 4 条；API / `llms.txt` / 代码高亮 / 站点搜索索引同批生成。
- 验证：`npm run test:catalog`（11 项）、`npm run test:workbench`（17 项）、`npm run test:interaction`（29 项，新增 Empty 组件页与目录 / 资源空态采用）、`npm run check`、`npm run build` 通过；Chrome 1440 / 390 × 明暗探针覆盖组件页、目录与资源空态，无横向溢出与 pageerror，证据在忽略目录 `output/p4-empty-2026-11-24/`；Safari / Firefox 定向复验见 [E-03](component-site-1.md#p5-cross-browser-2026-11-24)。
- 边界：只有 start / center 两种对齐与 fill，不含插画、自动播报、倒计时或空数据列表；不替代字段错误、保存结果或列表计数。实现与文档本地提交，未推送、未部署。

## Upload 文件附件（2026-11-25）

- 范围：P4-⑥，组件站 1.0 收口后的扩展。新增共享 Upload，以工作台资源新建 / 资源详情为首个真实承载；不内置网络传输、分片、图片裁切或灯箱，不改 token 与其他组件 API。
- API：受控 `files` / `onFilesSelected` / `onRemove` / `removeLabel`；`prompt` 为可见拖放提示；`label`、`accept`、`multiple`、`disabled`、`required`、`className`。`UploadFile` 可带 `progress`，由调用方维护（本地读取或上传进度），提供时显示进度条；原生 `input[type=file]` 由 FormField 自动关联标签 / 说明 / 错误；删除后焦点移到下一个删除按钮，移除最后一个后回到选择器。
- 承载：资源新建弹窗「附件」字段（可选，最多 3 个 .md / .txt / .pdf、每个 ≤ 2 MB；桌面拖入 + 点击选择，移动端点击选择；FileReader 本地读取进度为真实读取，只读取到当前浏览器）；资源详情 DescriptionList 增加「附件」行展示名称与大小；`Resource` 增加可选 `attachments` 元数据，旧数据兼容，模型校验类型 / 大小 / 数量 / 重名与上限。
- 组件站：Upload 进入 fields 分组（35 个条目 / 31 个组件），3 个示例覆盖选择与移除、类型 / 大小 / 数量校验、进度与禁用；API 11 行、行为 4 条；API / `llms.txt` / 代码高亮 / 站点搜索索引同批生成，中英文同源。
- 验证：`npm run test:catalog`（13 项）、`npm run test:workbench`（18 项）、`npm run test:interaction`（30 项，新增文件选择 / 校验 / 移除断言）、`npm run check`、`npm run build` 通过；Chrome 1440 / 390 × 中英 × 明暗 4 组探针 0 问题；证据在忽略目录 `output/upload-2026-11-25/`。长套件在本机内存压力下出现环境层渲染进程回收，`playwright.config.mjs` 禁用 GPU 进程后连续两轮 30 项通过。
- 边界：不内置上传请求 / 分片 / 图片裁切 / 服务端错误处理；附件只保存在当前浏览器元数据中；Safari / Firefox 与真实辅助技术未复验；实现、测试与文档为本地提交，未推送、未部署。

## 2026-12-19 实战反哺与 F-04 M1 / M2 合同补充

经 RadishX 全站采用重构反哺与 [F-04 框架级演进](v2-framework-evolution.md) M1 / M2 落地，共享 React 包新增以下向后兼容能力与行为合同（均已入 `dev` 并经 `build` / `pack:verify` / 41 项 Playwright 回归验收）：

- **零图标库运行时强依赖（`2c9ef86`）**：内置 11 个基础 UI SVG 图标（`packages/react/src/Icons.tsx`），从 `packages/react/package.json` 移除 `lucide-react` 强依赖，仅保留 `radix-ui` 与 `@radishintelligence/radish-ui-tokens`。
- **`Button` / `IconButton`（`da7d505`、`2c9ef86`、`d3ee009`）**：新增 `asChild`（复用 `radix-ui` `Slot.Slot`，保持链接语义并拦截禁用/加载态激活）、`size="lg"`（`38px`）与 7 档 `variant`（`'primary' | 'soft' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'danger-soft'`，`ghost` 改为静息透明）；按钮圆角改为跟随 `--rd-radius-button`。
- **`Card` / `ToggleGroup` / `Toast` / `StatusBadge`（`da7d505`、`2c9ef86`、`d3ee009`）**：`Card` 新增 `interactive`；`ToggleGroup` 新增 `iconOnly`、`shape="rounded"` 与 `ToggleGroupItem` 的 `ariaLabel` / `title`；`Toast` 新增 `offsetTop` 与 `triggerKey` 并升级为卡片式抬升面；`StatusBadge` 新增 `tone="accent"`，并将 `info` 徽标与 `InlineAlert` 默认信息态独立至 `--rd-state-info`。
- **M2 动效引擎与滑块合同（`9eb3c66`）**：`TabsList` 与单选 `ToggleGroup` 接入内部 `useSlidingIndicator.ts` 物理滑动指示器（多选与窄屏折行自动回退单项药丸）；`Dialog` / `Drawer` / `Select` / `Menu` / `Tooltip` 补齐 `[data-state="closed"]` 对称退场动画，且 `Dialog` / `Drawer` 的 `onCloseAutoFocus` 统一采用 `focus({ preventScroll: true })` 防止退场回焦干扰锚点滚动；`Checkbox` 升级为左向右 SVG 路径勾绘、`Select` 展开箭头旋转 `180deg`，全部受 `prefers-reduced-motion` 与 `forced-colors` 保护（详见 [05 动效](../design/foundations/05-motion.md#2026-12-19-m2-动效引擎与触感微交互)）。
