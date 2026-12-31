---
maintenance: living
---

# 05 动效

动效用于解释状态、展开关系和操作反馈。Workbench 不增加循环背景、装饰性入场或持续抖动；Brand 的表现性动效也不能延迟阅读和操作。

当前采用 [M2 动效](#2026-12-19-m2-动效引擎与触感微交互)。[共享 token](../../../packages/tokens/src/tokens.json) 的快、基础、慢三档时长分别为 120、180、240ms。新增动效先说明目的、触发、静态终态与中断行为，再确认时长和缓动。

尊重系统减少动态效果偏好：关闭非必要位移、视差和循环；需要反馈时保留安静、可理解的终态。暂停或关闭动画后，仍能从文字、图标或结构理解结果。

Pen 稿只表示静态状态，没有验证动画、系统偏好、过渡中断或低性能设备。

以下三节记录 2026-11-14 至 11-15 的试点依据和验收范围。其中 160ms 基础时长、关闭即时卸载、仅交叉淡入的方案已由 M2 更新。旧 family-ui 的 120 / 200 / 320 / 500ms 仅作历史参考。

## 浮层入场（2026-11-14 试点）

目的：说明浮层与触发器的空间关系，不承担装饰。触发：Select、DropdownMenu、Tooltip 打开。静态终态与未加动效时一致；关闭保持即时，不延迟焦点归还。

| 项 | 取值 |
| --- | --- |
| 起止 | `opacity 0 → 1`、`scale .96 → 1` |
| 缩放原点 | Radix 的 `--radix-*-content-transform-origin`，由 `data-side` 与对齐方式决定；缺失时回退 `center` |
| 时长 | Select / Menu 用 `--rd-motion-base` 160ms；Tooltip 用 `--rd-motion-fast` 120ms |
| 缓动 | `--rd-ease-enter`，临界阻尼感，不做回弹过冲 |
| 中断 | 关闭时元素直接卸载，动画不阻塞选择、键盘或指针 |
| 减少动态 | `prefers-reduced-motion: reduce` 下 `animation: none`，直接显示终态 |

- 只动画浮层自身，不动 Radix 的定位包装层。实测内容元素自身没有 transform，缩放不会覆盖包装层的 `translate(...)` 定位。
- 暂不做退出动画：关闭保持即时，避免等待动画结束后才归还焦点。
- 外部参考：EasyUI（MIT，<https://easyui.site/>）的 origin-aware 浮层与浮层参数。只借鉴“从触发边生长”的关系；没有采用其代码、Framer Motion、Tailwind 或弹簧过冲，评估结论见开发记录。
- 未覆盖：Safari / Firefox、真机、低帧率设备与 Flutter 对应实现。

## Dialog / Drawer 与 Accordion 入场（2026-11-15）

目的：说明浮层出现与内容展开的层级关系；不承担装饰，不延迟焦点、键盘操作或关闭。触发：Dialog / ConfirmDialog / Drawer 打开，Accordion 单项展开或收起。静态终态与未加动效时一致；Dialog / Drawer 关闭仍即时卸载，不等待退出动画。

| 项 | 取值 |
| --- | --- |
| Dialog | `opacity 0 → 1`、`scale .98 → 1`；`--rd-motion-base` 160ms、`--rd-ease-enter` |
| Drawer | `opacity 0 → 1`、`translate 16px 0 → 0`；底部 sheet 用 `translate 0 16px → 0`；160ms、`ease-enter` |
| Accordion | `height 0 ↔ --radix-accordion-content-height`、`opacity 0 ↔ 1`；160ms、`ease-enter` |
| 中断 | 关闭即时；Accordion 快速切换由 Radix 重新计算内容高度，不阻塞焦点 |
| 减少动态 | `prefers-reduced-motion: reduce` 下 `animation: none`，内容直接显示或隐藏 |

- `scale` / `translate` 使用独立变换属性，避免覆盖 `.rd-dialog` 的居中 `transform` 和 Drawer 的定位 `transform`；Dialog 的居中在实际中途帧保持不变。
- 只动画浮层自身或 Accordion 内容，不改焦点、Escape、滚动锁、触发器行为或组件 API。
- 底部 sheet 的纵向规则在展示站 app 层，因为 `.resource-sheet` 属于页面组合，不是共享 Drawer 的默认合同；共享 Drawer 默认从右侧滑入。
- 验证：Chrome 157.0.8103.51 无头，`Animation.setPlaybackRate(0.1)` 取中间帧；Safari 27.0.1 与 Firefox 159.0.1 以 2s 动画覆盖取中间帧。Dialog opacity / scale、Drawer translate、Accordion height / opacity、分段过渡均按预期运行；Chrome 减少动态下为 `animation: none`；无 pageerror。证据在忽略目录 `output/motion-dialog-accordion-2026-11-15/`（含 `safari-native-checks.json` / `firefox-native-checks.json`）。
- 未覆盖：真机、低帧率设备、Flutter；Safari / Firefox 的减少动态未实机验证（共享媒体规则与 Chrome 一致）。所有者 2026-11-15 已确认本组动效，纳入 F-02.4 运行基线补充。

## 分段指示器（2026-11-15）

试点前，Tabs / ToggleGroup 的选中态由每个 item 自己的 surface pill + shadow 表达，切换时直接跳到新项。所有者于 2026-11-15 选择 **B 交叉淡入**；A 保留为以后需要更强空间关系时的候选，C 未采用。

| 方案 | 做法 | 代价 / 风险 |
| --- | --- | --- |
| A 共享滑动药丸 | 在列表内放绝对定位指示器，测量当前 item，用 `translate` / `width` 160ms 滑动；只在单行时滑动，换行或 200% 时降级为淡入 | 最接近 shadcn 的空间关系；需改 TabsList / ToggleGroup 共享实现和共享 hook，处理换行、字体缩放、初始挂载与 RTL，验证面明显更大 |
| B 交叉淡入 | 给 item 的 `background` / `box-shadow` / `color` 加 160ms transition；不移动 | CSS 小改，所有布局安全；空间关系弱于 A |
| C 保持即时 | 不改 | 与当前设计一致，不增加动效噪音 |

- **采用 B**：`.rd-tab` / `.rd-toggle-group__item` 的 `background-color`、`box-shadow`、`color` 使用 160ms `--rd-ease-enter` 过渡；不移动药丸，不新增结构或共享 API。选中态仍是每个 item 自己的 surface pill + shadow，换行与 200% 下保持安全。
- **验证**：Chrome 157.0.8103.51 无头，`Animation.setPlaybackRate(0.1)` 取中间帧——分组 tabs 切换时旧项 `rgba(255,255,255,.19)`、新项 `rgba(255,255,255,.68)`，落定后分别为透明 / `rgb(255,255,255)`；资源筛选同一路径；Safari 27.0.1 / Firefox 159.0.1 以 2s 过渡覆盖取中间帧；减少动态下 `transition-duration: 0s`、`transition-property: none`；无 pageerror。证据在忽略目录 `output/segmented-fade-2026-11-15/` 与 `output/motion-dialog-accordion-2026-11-15/`。
- **A 的后续条件**：若需要滑动的空间关系，先做单行版本，并把换行 / 200% 降级、RTL、初始挂载和共享 hook 写入合同；不在本轮把 A 落进共享组件。
- **边界**：真机、低帧率设备、Flutter 与 Safari / Firefox 的减少动态未实机验证。所有者 2026-11-15 已确认 B 方案，纳入 F-02.4 运行基线补充。

## 2026-12-19 M2 动效引擎与触感微交互

2026-12-19 按 [F-04 框架级演进计划](../../features/v2-framework-evolution.md) M2 落地，基于 M1 引入的三档时长（`motion-fast 120ms` / `motion-base 180ms` / `motion-slow 240ms`）与三套曲线（`ease-enter` / `ease-spring` / `ease-exit`），将动效体系升级为「对称进出 + 物理空间指示 + 触感反馈」，同时守住不阻塞键盘、焦点回焦与系统降级底线：

### 1. 浮层对称进出场动画

| 组件 | 进场（`data-state="open"`） | 退出（`data-state="closed"`） |
| --- | --- | --- |
| `Dialog` / 遮罩 | 面板 `210ms ease-spring`（`opacity 0→1`、`scale .96→1`、`translate 0 6px→0`）；遮罩 `180ms ease-enter` | 面板与遮罩 `140ms ease-exit` + `pointer-events: none` |
| `Drawer`（上、右、下、左） | `220ms ease-enter`（沿所在边向内滑入，位移见[浮层样式](../../../packages/react/src/styles/overlays-feedback.css)） | `150ms ease-exit` + `pointer-events: none` |
| `Select` / `Menu` | `180ms ease-spring`（基于 Radix `--radix-*-transform-origin` 原点缩放 `.96→1`） | `130ms ease-exit` + `pointer-events: none` |
| `Tooltip` | `120ms ease-enter`（原点缩放 `.96→1`） | `100ms ease-exit` + `pointer-events: none` |
| `Accordion` | `200ms ease-enter` 高度展开 + 箭头旋转 `220ms` | `160ms ease-exit` 高度收起 |

- 退出动画由 Radix 内置 `Presence` 监听 `animationend` 后自然卸载并执行 `onCloseAutoFocus`，`pointer-events: none` 防止退场期间误点；`prefers-reduced-motion: reduce` 下所有进出场均设 `animation: none`，即时卸载不延迟。

### 2. 分段物理滑动指示器（`TabsList` 与单选 `ToggleGroup`）

滑动方案由内部 Hook [useSlidingIndicator](../../../packages/react/src/useSlidingIndicator.ts) 统一承载，保留原有公开 API。

- **零首帧跳变**：首次 `useLayoutEffect` 测量即定位 `data-sliding="ready"`（无过渡），两帧后切换 `data-sliding="animated"`，此后切换使用 `240ms ease-spring` 物理滑移 `transform` / `width` / `height`。
- **局部布局坐标系**：使用 `offsetLeft` / `offsetTop` / `offsetWidth` / `offsetHeight`，计算相对位置，避免把外层浮层缩放计入滑块尺寸。
- **自动降级**：通过 `ResizeObserver`、`MutationObserver` 与 `document.fonts.ready` 持续同步；当多选模式（`ToggleGroup type="multiple"`）、窄屏或 200% 缩放发生折行（任一项 `offsetTop` 偏差 > `4px`）、可见项不足两项或无可测量的当前项时，自动移除 `data-sliding` 隐藏共享滑块并回退到单项药丸背景。
- **无障碍与偏好**：`prefers-reduced-motion: reduce` 下以同权重选择器禁用滑块过渡；`forced-colors: active` 下隐藏滑块并保留既有 `2px solid Highlight` 系统轮廓。

### 3. 控件触感微交互

- `Checkbox`：`CheckIcon` 路径方向调整为左向右（`M4 12l5 5L20 6`），勾选时以 `stroke-dashoffset 24 → 0`（`200ms ease-enter`）自然勾绘，静息态隐藏 SVG 防端帽噪点；按压轻缩 `scale(.93)`。
- `Switch`：保留 `240ms ease-spring` 滑移与按压微拉伸弹性（`prefers-reduced-motion` 下静态）。
- `RadioGroup`：中心圆点 `180ms ease-spring` 弹出，按压轻缩 `scale(.93)`。
- `Select`：触发器展开（`data-state="open"`）时箭头平滑旋转 `180deg`。

## 2026-12-30 对齐 `07` 家族动效规范（等待反馈与减少动态效果）

对照外部素材库 `07 · 咔嗒，什么时候动一下？` 定稿规范，将通用组件侧的等待反馈与系统降级行为收口如下（角色面罩与姐妹碰叶动效归产品与 `GAP-07`，不进入通用组件包）：

- **400 ms 防闪烁基准与可取消等待**：快速完成的操作不闪烁遮罩；长等待建议使用 `Spin` 的 `delay={400}`，并通过 `action` 插槽提供遮罩内可聚焦的取消或重试入口，完成或取消时立即停止，不按计时器假定成功。
- **防重复提交与键盘隔离**：`Button loading` 保留焦点并拦截重复激活；`Spin` 容器遮罩态对底层 `.rd-spin__content` 设置原生 `inert`，同时拦截鼠标与键盘误触，只保留遮罩内 `action` 可操作。
- **减少动态效果全覆盖**：[motion-a11y.css](../../../packages/react/src/styles/motion-a11y.css) 补齐 `.rd-spin__content` 淡入、`.rd-tab-editable`、`.rd-image-lightbox__btn` 与 `.rd-scroll-area__bar / __thumb` 的 `transition: none`，修正粗指针下 `Switch` 按压在减少动效时的滑块宽度回退，并补充 `.rd-spin__ring` 的 `forced-colors` 系统描边。
