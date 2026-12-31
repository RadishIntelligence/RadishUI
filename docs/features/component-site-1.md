---
maintenance: living
---

<a id="组件站-10"></a>

# E-03 组件站、示例与机器说明

归属 [E 展示与采用](../planning/topics.md#examples)。[1.0 内部验收](#closeout-2026-11-25)已完成。持续维护范围包含目录、用法深链、模式、演练场、双语说明、搜索与变更记录。站点展示工作区最新内容，历史查询按[版本化文档决议](versioned-docs.md)。

## 目标

从 [C-02](react-workbench-components.md) 的真实导出到可运行示例，读者能核对适用范围、API、行为来源与采用状态。页面和文本生成共享来源，目录状态由 [C-03](component-quality.md) 解释。

| 变更入口 | 同步办法 | 验收 |
| --- | --- | --- |
| [目录](../../apps/docs/src/component-catalog.ts)、[模式](../../apps/docs/src/pattern-catalog.ts)与[路由](../../apps/docs/src/model.ts) | 登记中英名称、摘要、分组、相关条目和章节。旧 `#/components` 归一到 `#/catalog`，保留 `#/components/<id>`、`#/patterns/<id>` 及章节深链 | 目录、详情、前进后退与无效地址回退 |
| Props、JSDoc、[中文](../../apps/docs/src/component-api.ts)及[英文](../../apps/docs/src/component-api-en.ts)补充 | `npm run api:generate`。复核类型、默认值、必填与多部件归属 | 与实际导出和[行为说明](../../apps/docs/src/component-behavior.ts)一致 |
| [组件示例](../../apps/docs/src/examples/)、[组合示例](../../apps/docs/src/pattern-examples.tsx) | `npm run code:generate` 生成组件、模式、图标与主题代码高亮；组件详情页通过 [example-loader.ts](../../apps/docs/src/example-loader.ts) 按分组动态懒加载示例模块 | 核对预览与复制内容、明暗、密度、键盘、焦点和窄屏 |
| [Props Playground](../../apps/docs/src/ComponentPlayground.tsx) | 在[配置目录](../../apps/docs/src/playground/)按组登记参数与示例（39 项，已覆盖全部 14 个预览组件），运行时使用 `formatCode` | 按条目检查参数联动、复制、恢复和缺省值 |
| 检索、AI 上下文与机器说明 | `npm run search:generate`、`npm run llms:generate`（含设计与组合防偏约束）；组件详情页提供[一键复制 AI 上下文](../../apps/docs/src/component-ai-context.ts)输出双语结构化 Markdown | `npm run check:search`、`npm run test:workbench` 和 `npm run test:catalog` |
| 代表页视觉基线比对 | `npm run visual:baseline` 与 `npm run visual:compare`（[visual-baseline.mjs](../../scripts/visual-baseline.mjs) + [visual-diff.mjs](../../scripts/visual-diff.mjs)）覆盖 6 个代表页 × 明暗 × 桌面/窄屏（24 份标本）并输出 `summary.json` 与离线 `report.html` | 本机零新增依赖复现，输出归 `output/visual/`，核对横向溢出与像素 diff 阈值 |

生成物漂移时从对应源码、声明、翻译或示例修复，并按依赖顺序重跑受影响的生成器。核对生成差异后运行 `npm run build`。交互修改补 `npm run test:interaction`，视觉或跨环境结论需另有对应证据。代表页组合见 [E-02](workbench-preview.md)。

## 非目标

不建平行演示实现，不复制第三方内容，不为尚无用例的组件预置空页。暂不引入跨框架行为层或 Agent 运行时桥接，见[契约与行为](#contract-and-behavior-2026-11-18)。

<a id="contract-and-behavior-2026-11-18"></a>

## 契约与行为

维持现有 Web 行为归属。UI SDK 正式可用、出现非 Web 适配、家族有真实 Agent 操作诉求、Radix 停止维护或现有方案遇到交付障碍时再评估。详见[原始判断](../archive/component-site-1.md#contract-and-behavior-2026-11-18)。

## 历史章节索引

[打开组件站 1.0 设计与验收](../archive/component-site-1.md)。以下链接保留早期章节地址，按当时的范围解读。

- <a id="信息架构"></a>[信息架构](../archive/component-site-1.md#信息架构)
- <a id="组件页模板"></a>[组件页模板](../archive/component-site-1.md#组件页模板)
- <a id="模式页模板"></a>[模式页模板](../archive/component-site-1.md#模式页模板)
- <a id="阶段"></a>[阶段](../archive/component-site-1.md#阶段)
- <a id="p0-usage-review"></a><a id="p0-用法复审"></a>[P0 用法复审](../archive/component-site-1.md#p0-usage-review)
- <a id="p0-usage-review-2026-11-19"></a><a id="p0-用法复审记录2026-11-19"></a>[P0 用法复审记录（2026-11-19）](../archive/component-site-1.md#p0-usage-review-2026-11-19)
- <a id="已实施范围p0-与-p1-首批"></a>[已实施范围（P0 与 P1 首批）](../archive/component-site-1.md#已实施范围p0-与-p1-首批)
- <a id="p1-迁移"></a>[P1 迁移](../archive/component-site-1.md#p1-迁移)
- <a id="p2-起步2026-11-19"></a>[P2 起步（2026-11-19）](../archive/component-site-1.md#p2-起步2026-11-19)
- <a id="p2-源码类型生成2026-11-21"></a>[P2 源码类型生成（2026-11-21）](../archive/component-site-1.md#p2-源码类型生成2026-11-21)
- <a id="p2-收尾jsdoc-与默认值生成2026-11-21"></a>[P2 收尾：JSDoc 与默认值生成（2026-11-21）](../archive/component-site-1.md#p2-收尾jsdoc-与默认值生成2026-11-21)
- <a id="p3-起步行为归属与-a11y-声明2026-11-21"></a>[P3 起步：行为归属与 a11y 声明（2026-11-21）](../archive/component-site-1.md#p3-起步行为归属与-a11y-声明2026-11-21)
- <a id="p3-示例深度六组示例补齐2026-11-21"></a>[P3 示例深度：六组示例补齐（2026-11-21）](../archive/component-site-1.md#p3-示例深度六组示例补齐2026-11-21)
- <a id="p3-c-每示例主题--密度2026-11-21"></a>[P3-C 每示例主题 / 密度（2026-11-21）](../archive/component-site-1.md#p3-c-每示例主题--密度2026-11-21)
- <a id="p3-code-highlight-2026-11-22"></a><a id="p3-d-代码高亮2026-11-22"></a>[P3-D 代码高亮（2026-11-22）](../archive/component-site-1.md#p3-code-highlight-2026-11-22)
- <a id="p3-interaction-2026-11-22"></a><a id="p3-e-交互断言2026-11-22"></a>[P3-E 交互断言（2026-11-22）](../archive/component-site-1.md#p3-interaction-2026-11-22)
- <a id="p4-form-2026-11-22"></a><a id="p4-①-form-与字段校验2026-11-22"></a>[P4-① Form 与字段校验（2026-11-22）](../archive/component-site-1.md#p4-form-2026-11-22)
- <a id="p4-drawer-2026-11-22"></a><a id="p4-②-drawer-底部编排2026-11-22"></a>[P4-② Drawer 底部编排（2026-11-22）](../archive/component-site-1.md#p4-drawer-2026-11-22)
- <a id="p4-description-list-2026-11-23"></a><a id="p4-③-descriptionlist-描述列表2026-11-23"></a>[P4-③ DescriptionList 描述列表（2026-11-23）](../archive/component-site-1.md#p4-description-list-2026-11-23)
- <a id="component-page-layout-2026-11-23"></a><a id="组件页布局与目录2026-11-23"></a>[组件页布局与目录（2026-11-23）](../archive/component-site-1.md#component-page-layout-2026-11-23)
- <a id="component-page-cross-browser-2026-11-23"></a><a id="safari--firefox-定向复验2026-11-23"></a>[Safari / Firefox 定向复验（2026-11-23）](../archive/component-site-1.md#component-page-cross-browser-2026-11-23)
- <a id="p5-changelog-2026-11-23"></a><a id="p5-版本与变更记录2026-11-23"></a>[P5 版本与变更记录（2026-11-23）](../archive/component-site-1.md#p5-changelog-2026-11-23)
- <a id="p5-icons-2026-11-23"></a><a id="p5-②-图标参考2026-11-23"></a>[P5-② 图标参考（2026-11-23）](../archive/component-site-1.md#p5-icons-2026-11-23)
- <a id="p5-followups-2026-11-23"></a><a id="p5-后续项与版本切换2026-11-23-登记"></a>[P5 后续项与版本切换（2026-11-23 登记）](../archive/component-site-1.md#p5-followups-2026-11-23)
- <a id="p5-search-2026-11-24"></a><a id="p5-③-站点搜索2026-11-24"></a>[P5-③ 站点搜索（2026-11-24）](../archive/component-site-1.md#p5-search-2026-11-24)
- <a id="p5-bilingual-2026-11-25"></a><a id="p5-④-双语文档2026-11-25"></a>[P5-④ 双语文档（2026-11-25）](../archive/component-site-1.md#p5-bilingual-2026-11-25)
- <a id="p5-status-2026-11-29"></a><a id="p5-⑤-组件状态标注2026-11-29"></a>[P5-⑤ 组件状态标注（2026-11-29）](../archive/component-site-1.md#p5-status-2026-11-29)
- <a id="p5-llms-bilingual-2026-12-02"></a><a id="p5-⑥-llmstxt-双语2026-12-02"></a>[P5-⑥ llms.txt 双语（2026-12-02）](../archive/component-site-1.md#p5-llms-bilingual-2026-12-02)
- <a id="p5-patterns-2026-12-03"></a><a id="p5-⑧-模式层2026-12-03"></a>[P5-⑧ 模式层（2026-12-03）](../archive/component-site-1.md#p5-patterns-2026-12-03)
- <a id="p4-input-number-2026-11-24"></a><a id="p4-④-inputnumber2026-11-24"></a>[P4-④ InputNumber（2026-11-24）](../archive/component-site-1.md#p4-input-number-2026-11-24)
- <a id="p4-empty-2026-11-24"></a><a id="p4-⑤-empty-空态2026-11-24"></a>[P4-⑤ Empty 空态（2026-11-24）](../archive/component-site-1.md#p4-empty-2026-11-24)
- <a id="p5-cross-browser-2026-11-24"></a><a id="safari--firefox-p5-与-inputnumber-定向复验2026-11-24"></a>[Safari / Firefox P5 与 InputNumber 定向复验（2026-11-24）](../archive/component-site-1.md#p5-cross-browser-2026-11-24)
- <a id="cross-browser-2026-11-25"></a><a id="跨端与辅助技术证据2026-11-25"></a>[跨端与辅助技术证据（2026-11-25）](../archive/component-site-1.md#cross-browser-2026-11-25)
- <a id="cross-browser-status-upload-2026-11-29"></a><a id="跨端复验组件状态与-upload2026-11-29"></a>[跨端复验：组件状态与 Upload（2026-11-29）](../archive/component-site-1.md#cross-browser-status-upload-2026-11-29)
- <a id="cross-browser-patterns-polish-2026-12-14"></a><a id="跨端复验模式层与复审修订2026-12-14"></a>[跨端复验：模式层与复审修订（2026-12-14）](../archive/component-site-1.md#cross-browser-patterns-polish-2026-12-14)
- <a id="契约与行为2026-11-18"></a>[契约与行为（2026-11-18）](../archive/component-site-1.md#contract-and-behavior-2026-11-18)
- <a id="机器可读契约"></a>[机器可读契约](../archive/component-site-1.md#机器可读契约)
- <a id="行为归属"></a>[行为归属](../archive/component-site-1.md#行为归属)
- <a id="交互行为测试"></a>[交互行为测试](../archive/component-site-1.md#交互行为测试)
- <a id="与外部行为层的关系"></a>[与外部行为层的关系](../archive/component-site-1.md#与外部行为层的关系)
- <a id="acceptance-audit-2026-11-24"></a><a id="组件站-10-验收收口审计2026-11-24"></a>[组件站 1.0 验收收口审计（2026-11-24）](../archive/component-site-1.md#acceptance-audit-2026-11-24)
- <a id="验收口径"></a>[验收口径](../archive/component-site-1.md#验收口径)
- <a id="closeout-2026-11-25"></a><a id="组件站-10-收口2026-11-25"></a>[组件站 1.0 收口（2026-11-25）](../archive/component-site-1.md#closeout-2026-11-25)
- <a id="p4-upload-2026-11-25"></a><a id="p4-⑥-upload-文件附件2026-11-25"></a>[P4-⑥ Upload 文件附件（2026-11-25）](../archive/component-site-1.md#p4-upload-2026-11-25)
- <a id="边界与依赖"></a>[边界与依赖](../archive/component-site-1.md#边界与依赖)
