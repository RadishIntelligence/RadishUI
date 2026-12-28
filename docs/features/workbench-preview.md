---
maintenance: living
---

<a id="e-02workbench-三代表页运行范例"></a>

# E-02 工作台代表页

归属 [E 展示与采用](../planning/topics.md#examples)。[工作台](../../apps/docs/src/App.tsx)消费 [F-01](token-foundation.md) 和 [C-02](react-workbench-components.md)。[视觉批准](visual-baseline-proposal.md)与[产品采用](product-adoption.md)分别记录。

## 目标与输入输出

从 `#/overview` 进入三组演示。[路由与模型](../../apps/docs/src/model.ts)解释地址、合成数据和本机修改。设计系统目录和组件独立页归 [E-03](component-site-1.md)。范例不提供真实账号、权限、云端保存或协作。

## 代表页与真实行为

| 页面 | 操作与输出 | 边界 |
| --- | --- | --- |
| [资源库](../../apps/docs/src/ResourcesPage.tsx) `#/resources` | 搜索、组合筛选、分页、查看、新建、删除、恢复 | 默认每页 20 项，页内切换只对本页生效，默认值在偏好页保存。只读项禁止编辑、删除。删除不级联已存正文 |
| [偏好](../../apps/docs/src/SettingsPage.tsx) `#/settings` | 外观、语言、密度、阅读与通知，保存或恢复默认 | 页面布局与共享控件尺寸分别按宽度和输入方式核验 |
| [文档](../../apps/docs/src/ArticlePage.tsx) `#/document/<id>/<section-id>` | 文档根页可省略 ID，按标题定位、编辑纯文本、保存和复制链接 | 目录使用二、三级标题。空态与只读分开。链接不附本机正文，复制失败提示手动处理 |

## 本地数据、失败与恢复

- [存储](../../apps/docs/src/storage.ts)使用三个 `radishui.*.v1` 键。资源和文档的信封为 v1，偏好写入 v3。读取旧偏好按结构迁移密度并补页大小。按模型检查枚举、长度、日期、资源 ID 唯一性和页大小 5–50。
- 缺失数据使用合成初值，空数组是有效空库。损坏、未知格式或存储不可用时显示失败。恢复资源和初始化文档分开确认，后者会清除本地正文修改。
- 写入成功后才更新已保存状态。偏好与文档支持未保存离开确认。新建资源保存失败时仅在当前弹窗保留输入，取消后重新打开会清空。其他标签页更新后提示重载并阻止覆盖，不自动合并。
- 资源、已修改文档各至多 500 条。名称和标题最长 120 字符，资源摘要最长 1000，正文最长 50000。附件通过 FileReader 本地读取，仅保存 ID、文件名、大小与类型，读取失败可重选文件。

### 新建资源的标签

[TagInput](react-workbench-components.md#taginput2026-11-09) 收集可选标签。验证逗号分隔、去重、数量与长度上限，失败保留草稿。成功后在详情和搜索中复核。

执行 `npm run test:workbench` 和 `npm run build`，另以浏览器核验上述组合、存储失败和恢复。覆盖明暗、宽窄、键盘与焦点，注明设备与缩放方法。

在已具备依赖的环境运行 `npm run dev` 后访问 `http://127.0.0.1:4510`，结束时停止预览进程。浏览器存储按来源隔离，复验时注明环境与初值。

## 历史章节索引

[打开工作台三代表页实施与验收](../archive/workbench-preview.md)。以下链接保留早期章节地址，按当时的范围解读。

- <a id="实施与验收"></a>[实施与验收](../archive/workbench-preview.md#实施与验收)
- <a id="本地体验"></a>[本地体验](../archive/workbench-preview.md#本地体验)
- <a id="窄桌面窗口的信息密度复评"></a>[窄桌面窗口的信息密度复评](../archive/workbench-preview.md#窄桌面窗口的信息密度复评)
- <a id="2026-11-05-a-档去装饰与分页渐进披露"></a>[2026-11-05 A 档去装饰与分页渐进披露](../archive/workbench-preview.md#2026-11-05-a-档去装饰与分页渐进披露)
- <a id="2026-11-05-b1-平面外壳字阶与内容密度"></a>[2026-11-05 B1 平面外壳、字阶与内容密度](../archive/workbench-preview.md#2026-11-05-b1-平面外壳字阶与内容密度)
- <a id="2026-11-05-固定单屏与移动细节"></a>[2026-11-05 固定单屏与移动细节](../archive/workbench-preview.md#2026-11-05-固定单屏与移动细节)
- <a id="2026-11-07-极端字号详情列与长标签"></a>[2026-11-07 极端字号、详情列与长标签](../archive/workbench-preview.md#2026-11-07-极端字号详情列与长标签)
- <a id="2026-11-07-顶部通知紧凑分页与冲突弹窗"></a>[2026-11-07 顶部通知、紧凑分页与冲突弹窗](../archive/workbench-preview.md#2026-11-07-顶部通知紧凑分页与冲突弹窗)
- <a id="2026-11-07-界面-chrome-统一尺度"></a>[2026-11-07 界面 chrome 统一尺度](../archive/workbench-preview.md#2026-11-07-界面-chrome-统一尺度)
- <a id="2026-11-07-设置页与弹窗收口"></a>[2026-11-07 设置页与弹窗收口](../archive/workbench-preview.md#2026-11-07-设置页与弹窗收口)
- <a id="2026-11-07-密度尺度重命名"></a>[2026-11-07 密度尺度重命名](../archive/workbench-preview.md#2026-11-07-密度尺度重命名)
- <a id="2026-11-07-跨环境补验"></a>[2026-11-07 跨环境补验](../archive/workbench-preview.md#2026-11-07-跨环境补验)
- <a id="e-025-补验检查项"></a>[E-02.5 补验检查项](../archive/workbench-preview.md#e-025-补验检查项)
- <a id="iphone-safari-模拟器抽查"></a>[iPhone Safari 模拟器抽查](../archive/workbench-preview.md#iphone-safari-模拟器抽查)
- <a id="p1--safari--firefox-扩展抽查"></a>[P1 · Safari / Firefox 扩展抽查](../archive/workbench-preview.md#p1--safari--firefox-扩展抽查)
- <a id="p2--对比度与减少动效"></a>[P2 · 对比度与减少动效](../archive/workbench-preview.md#p2--对比度与减少动效)
- <a id="单一入口补验2026-11-09"></a>[单一入口补验（2026-11-09）](../archive/workbench-preview.md#单一入口补验2026-11-09)
- <a id="2026-11-13-设置页说明文字收口"></a>[2026-11-13 设置页说明文字收口](../archive/workbench-preview.md#2026-11-13-设置页说明文字收口)
- <a id="2026-11-14-导航原语接入"></a>[2026-11-14 导航原语接入](../archive/workbench-preview.md#2026-11-14-导航原语接入)
- <a id="2026-11-14-尺度统一"></a>[2026-11-14 尺度统一](../archive/workbench-preview.md#2026-11-14-尺度统一)
- <a id="2026-11-15-跨环境复验"></a>[2026-11-15 跨环境复验](../archive/workbench-preview.md#2026-11-15-跨环境复验)
- <a id="2026-11-15-移动目录右侧抽屉与站点图标"></a>[2026-11-15 移动目录右侧抽屉与站点图标](../archive/workbench-preview.md#2026-11-15-移动目录右侧抽屉与站点图标)
- <a id="2026-11-15-页面级尺寸例外收口"></a>[2026-11-15 页面级尺寸例外收口](../archive/workbench-preview.md#2026-11-15-页面级尺寸例外收口)
- <a id="2026-11-15-青玉--雾蓝配色"></a>[2026-11-15 青玉 / 雾蓝配色](../archive/workbench-preview.md#2026-11-15-青玉--雾蓝配色)
- <a id="2026-11-16-资源空结果播报与移动选中态"></a>[2026-11-16 资源空结果播报与移动选中态](../archive/workbench-preview.md#2026-11-16-资源空结果播报与移动选中态)
- <a id="2026-11-16-页面级视觉复审收口batch-e"></a>[2026-11-16 页面级视觉复审收口（Batch E）](../archive/workbench-preview.md#2026-11-16-页面级视觉复审收口batch-e)
- <a id="2026-11-16-页面级视觉复审-p2-收口batch-f"></a>[2026-11-16 页面级视觉复审 P2 收口（Batch F）](../archive/workbench-preview.md#2026-11-16-页面级视觉复审-p2-收口batch-f)
- <a id="2026-11-17-强制颜色页面复核"></a>[2026-11-17 强制颜色页面复核](../archive/workbench-preview.md#2026-11-17-强制颜色页面复核)
- <a id="2026-11-17-窄屏通知与保存焦点"></a>[2026-11-17 窄屏通知与保存焦点](../archive/workbench-preview.md#2026-11-17-窄屏通知与保存焦点)
- <a id="2026-11-22-共享-form-提交编排与-drawer-底部编排"></a>[2026-11-22 共享 Form 提交编排与 Drawer 底部编排](../archive/workbench-preview.md#2026-11-22-共享-form-提交编排与-drawer-底部编排)
- <a id="2026-11-23-资源详情与文档属性改用共享-descriptionlist"></a>[2026-11-23 资源详情与文档属性改用共享 DescriptionList](../archive/workbench-preview.md#2026-11-23-资源详情与文档属性改用共享-descriptionlist)
