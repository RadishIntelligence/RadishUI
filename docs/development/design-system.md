---
maintenance: normative
---

# 设计系统变更与接入契约

RadishUI 服务多个产品，统一视觉决策、组件语义和关键状态。当前具体能力以[架构](../architecture/overview.md)和[当前规划](../planning/current.md)为准；本文规定能力增长时的边界，不把规划写成已实现支持。

## 通用与产品的分界

- 通用基础负责颜色语义、尺度、字体层级、密度、交互状态、可访问性及平台组件。
- 产品负责接口、身份与权限、业务状态、领域模型和路由；组件使用 props / callback 表达通用输入输出，不引用产品运行时。
- 页面范例展示导航、列表详情、表单、阅读与反馈模式，使用真实共享组件；示例数据留在展示站。不得为展示效果维护组件的第二份实现。
- 新能力先说明复用场景，再进入共享包；产品专用能力留在产品侧，不因已有一份实现就整包提升。

## token 与平台

`packages/tokens/src/tokens.json` 是机器来源；通过 `npm run tokens:generate` 校验亮暗对称与 224 组 WCAG 2.1 对比度后同步生成 `dist/tokens.css`、Tailwind CSS v4 `@theme`（`dist/tailwind.css`）、W3C DTCG JSON（`dist/tokens.dtcg.json`）与 JS/TS 常量（`dist/index.js` / `dist/index.d.ts`），并由 `npm run check:tokens` 核对一致性。来源和全部精确纳管的 `packages/tokens/dist/` 产物一起提交，不手改生成物。

React 与 Flutter 分别实现，保持颜色角色、层级、状态含义及关键反馈对应，遵守各平台交互习惯；不要求共享组件源码或像素级一致。新增 Dart、其他平台产物或 token 层级时，先确认格式、消费路径和生成责任。Godot / egui / 自绘环境根据真实需求单独适配，不自动进入 React / Flutter 的运行依赖。

主题通过正式 token 与组件变体表达。产品的直接 CSS 覆盖只作为有范围、原因和退出条件的例外，不默认为共享 API。已有 family-ui 和产品样式是参考输入，迁移需逐项识别来源、授权、通用语义及保留的产品行为。

## 同类控件的尺寸与复用

- 同一视觉模式只允许一个共享实现和一组共享尺寸变量；页面通过 `size` / variant 等语义参数选择尺寸，不得用页面 CSS 改 padding、font-size、height、radius 或覆盖共享变量。
- [Tabs / ToggleGroup](../../packages/react/src/styles/controls-layout.css) 共用 `--rd-segmented-*`。导航 `md`、筛选 `lg` 默认均为单行轨道 34px、选中项 28px。容器留白 3px，项内边距 0 10px，字号默认 13px，行高 1.2。`sm` 容器留白 2px，项最小高度 24px，内边距 2px 8px，字号 `--rd-font-size-xs`。
- [Theme](../../packages/react/src/Theme.tsx) 通过 `data-rd-density` 选择密度。紧凑、标准、宽松的常规控件高度依次为 30 / 34 / 38px，粗指针或无指针下为 38 / 42 / 46px。触控命中高度目标为 44 / 44 / 46px。展示站外壳及窄屏分段控件另有[按宽度设置的布局规则](../design/design-rules.md#dr-17)，不能据此推定消费方有同样的断点行为。
- 展示站以本站 PageHeader 和共享 Section、Tabs / ToggleGroup、Table、Pagination、TableOfContents 等组合页面。尺寸、间距、分割线与卡片内边距由原语或变量决定，页面不写一次性尺寸。
- 密度行为由共享组件或语义参数承载。Table 的 `--rd-table-*` 与 Section 的紧凑间距由组件层提供，Card 的 `padding` 可选 `none / sm / md`。页面不自行添加密度选择器覆盖共享尺寸。展示站资源工具栏在 ≥800px 时保留 34px 复合行。
- Select 的触发器、内容与候选项使用同一字号角色，并由 `size` 区分：`sm`（页大小 / 状态筛选等 chrome）默认 13px。`md`（表单）默认 13px，粗指针或无指针时默认 16px。弹层内容不另继承页面字号，也不在同一选择器内混用 13 / 16。
- 复合原语内部的可交互控件同样消费 `--rd-control-height` / `--rd-control-height-sm`，不各自保留 30 / 32 / 34 等历史尺寸；单页与多页、组件示例与页面用法使用同一尺度。Pagination 的页大小选择器、页码、前后翻页与跳页输入按此执行；触屏选择器与输入框的命中就是视觉高度（DR-16 例外），不用 `::after` 或单独放大到 `--rd-touch-height` 制造假命中。
- 浮层与 loading 的焦点属于共享合同：菜单项打开 Dialog / ConfirmDialog 时，关闭后焦点回到菜单触发器；loading 不得把当前焦点丢到 `body`，模态内 Tab 不得落到焦点守卫；ConfirmDialog 的关闭入口随 loading 禁用。
- 粗指针命中：TagInput 标签行随 `--rd-control-height` 撑高，删除按钮视觉随控件、命中经 `::after` 至少 44；Switch 视觉保持 44×28，命中高度由共享 `::after` 扩展到触控高度。Accordion 标题最小高度同样取 `--rd-touch-height`。细指针下 TagInput 删除按钮保持 22 视觉，避免撑高标签。
- 内容与分割线之间至少 16px（`--rd-space-4`）；分割线属于区块边界，不能紧贴文字或导航。
- 视觉验收必须比较同一组件在不同页面的同一视口、同一缩放下的计算值（宽、高、padding、font-size、line-height），并检查分割线/卡片间距；页面级尺寸覆盖没有书面例外不得合入。
- 确实需要不同尺寸时，新增/使用共享 `size` 变体并同步 token/契约，不在页面内写死。

## 变更评审

具体设计判断按[设计条例与约束](../design/design-rules.md)引用已确认的默认原则、例外和待审参考建议；后者不自动升格为家族强制规范。条款不替代本文的来源、兼容性与真实交互验收要求。

| 变化 | 必须说明 |
| --- | --- |
| token 删除、改名、角色或默认值变化 | 消费位置、明暗对应、视觉影响和迁移 |
| props / 事件 / 导出变化 | 兼容性、默认行为、键盘与焦点、失败或边界状态 |
| 默认视觉、密度、排版变化 | 组件及代表页面前后对照、长中文 / 长名称、窄屏影响 |
| 新平台、运行时或依赖 | 来源、版本、许可、打包与支持范围；实际验证平台 |
| 第三方图标、字体、截图或设计 | 原始来源、作者 / 许可、采用范围、署名要求 |

新增组件应说明可访问名称、键盘行为、焦点处理，以及适用的默认、hover、active、focus、disabled、loading、error、empty、readonly 状态。纯展示组件可标明不适用，不能以缺省实现代替状态设计。

组件页与组件合同的 API 声明应能追溯到导出类型。键盘、焦点与可访问性声明按具体行为注明浏览器原生语义、Radix 或 RadishUI 各自承担的部分。页面、合同与实现不一致时，先对照已确认的合同与可复现的行为。实现发生回归就修实现并复验，文档过期就修订相应合同或页面。`npm run test:catalog` 随 `npm run check` 检查 API 表与 `llms.txt` / `llms-en.txt` 是否与来源一致。

## 验收与证据

- 自动化沿用根 `package.json` 的检查 / 构建入口。新增行为时用可发现回归的断言覆盖。ARIA 属性可在 DOM 层断言，Tab 顺序、Escape 回焦和强制颜色下的可见性用浏览器探针与人工复核验证，记录环境、证据路径与未覆盖项。
- 视觉：至少桌面和窄屏、亮暗主题；检查适用状态、溢出、长内容、缩放及键盘焦点。记录视口、主题、浏览器、源码 SHA 或工作区状态、实际结果与未覆盖内容。
- 页面：共享组件在真实长度内容和组合场景中检查；组件陈列通过不能代替代表页面或产品接入验证。
- 批准：运行截图与自动比较只提供证据，家族视觉基准由萝卜SAMA确认。未批准的工程预览不能成为家族强制视觉标准。

设计探索可将自有合成候选保存到 `designs/` 与 `assets/design-baselines/candidates/`，附原生 frame、变量、范围及未批准身份；不能用候选充当正式基准。本仓对外部受限参考只纳管公开元数据，所需副本放在获准的仓库外私有库；本仓研究不自动授权移动来源文件或切换产品入口。来源与采用边界见[家族设计资料](../design/README.md)。

截图等临时验证输出放在忽略目录 `output/`，开发记录引用路径与结论。正式基准需要先确认来源、采用范围和固定运行环境，再纳入版本管理。2026-11-14 起停用 Pencil；旧 `.pen` 源稿与 `2026-11-03` 首稿快照已原样外迁至 `../../HistoricalAssets/RadishUI/`，仍在文档中引用的 `2026-11-04*` 预览、清单与评审记录原位留档。

新组件、新交互及明显布局变更可选用本机自部署 Penpot（界面或 MCP），也可用可编辑代码原型预审。记录源稿或代码锚点、代表视口、相关 token 和关键状态。既有模式的局部修订用运行截图评审。已登记的 React 运行基线继续作为组件交付依据，设计评审与真实交互验收分别记录。

### Penpot 评审包与恢复验证

1. **归档源稿。** 在本机 Penpot 选择「下载 Penpot 文件（.penpot）」，将完整的可编辑源稿和评审说明 `README.md` 存入 `designs/reviews/<专题>/<评审版本>/`。对应组件或交互专题链接该评审包。工作区链接可作导航，恢复使用入库的 `.penpot`。
2. **归档预览。** 从同版源稿导出代表画板的原尺寸 PNG，放入 `assets/design-baselines/candidates/<日期>-<专题>-<评审版本>/`。在评审包的 `README.md` 链接 PNG，记录对应画板、尺寸、主题、组件变体、关键状态和评审结论。桌面、窄屏及明暗覆盖按所评审内容确定，候选预览的批准状态随包记录。
3. **验证恢复。** 首次归档或评审源稿变更后，在本机 Penpot 的项目菜单选择「导入 Penpot 文件」，将归档的 `.penpot` 导入为独立副本。核对画板数量与尺寸、主要文案、字体、素材、布局和组件定义及实例引用。有原型交互时点通代表路径。在同一份 `README.md` 中记录导出与导入所用的 Penpot 版本、源文件名、SHA-256、验证结果和差异。如有外部字体、素材或组件库依赖，记录版本和获取方式。

归档与恢复可参考已验证的 Button / Dialog 试点。试点覆盖组件变体、桌面与窄屏的 Dialog 以及共享 Button 实例引用。[试点记录](../devlogs/2026-W46.md#button--dialog-恢复参考)

## 版本、产品采用与回滚

根工作区与展示站保持 `private`。[React](../../packages/react/README.md) 与 [tokens](../../packages/tokens/README.md) 通过受限 GitHub Packages 发行。React 客户端支持范围为 React 19（已具备按模块 `'use client'` 边界与 Node `renderToString` 烟雾门禁）；React 18 及完整框架级 SSR / RSC 水合流式渲染尚未验证。Flutter 仅预留边界规划，未发行 pub 包。

npm 使用家族日历版本 `YY.M.RELEASE`，发行记录见[版本策略](versioning.md)。后续发行须按[根 LICENSE](../../LICENSE)取得相应授权，核对包名、构建、类型导出、支持矩阵和[发行门禁](../features/release.md)。

产品以明确版本或固定提交采用，记录采用组件、平台、主题 / 变体、例外、验证和回滚目标。共享库变更通过产品升级生效，不自动改写所有产品，也不以浮动最新依赖绕过审阅。API、token 语义和默认视觉可能分别产生迁移成本，不能仅凭 TypeScript 编译成功判断无破坏。
