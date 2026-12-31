---
maintenance: living
---

<a id="c-02workbench-首批-react-组件"></a>

# C-02 React 共享组件

归属 [C 跨平台通用组件](../planning/topics.md#components)。从首批 Workbench 控件扩展到通用组件，当前接口以 [React 导出](../../packages/react/src/index.ts)和对应 Props 类型为准。目录按[组件质量与生命周期](component-quality.md)标明采用范围，历史验收仅适用于原批次。

## 范围与依赖

- 面向 React 19 客户端和 ESM。安装、peer 要求与样式导入见[消费说明](../../packages/react/README.md)。[样式入口](../../packages/react/src/styles.css)引入 tokens CSS，使用 [F-01](token-foundation.md) 语义变量。消费者选择字体和业务图标。
- 组件使用原生行为、Radix 或本仓逻辑。内置 SVG 与展示站 Lucide 的分工见[依赖说明](../development/third-party-dependencies.md)。`ConfigProvider` 提供区域配置，`Theme` 控制局部主题，页面选择组件参数，业务访问、权限与路由留在产品。

## 组件合同

1. 以真实场景定义值、事件、受控边界、默认值和可访问名称。先核对现有原语及组合，避免为单页派生公开 API。涉及共享契约变化先确认。
2. 同步源码和类型导出、语义样式、[目录](../../apps/docs/src/component-catalog.ts)与[行为来源](../../apps/docs/src/component-behavior.ts)。双语说明、可运行组合、代码及生成核对由 [E-03](component-site-1.md) 承接。
3. 由调用方负责异步结果。保存失败保留输入并显示原因。区分加载、禁用、只读与错误。组合检验 Dialog 内浮层、Tab 顺序、Escape 与回焦，核对长文本、明暗、窄屏、粗指针与减少动效。

## 视觉与失败路径

按[设计条例](../design/design-rules.md)区分焦点与选中、控件尺度与触控命中。依次复现组件用例、[工作台](workbench-preview.md)组合和实际消费的差异。定位到共享逻辑后补回归。消费方遇不兼容按 [E-04](product-adoption.md) 回到原有固定版本。

## 实施与验收

定向执行 `npm run test:react`、`npm run test:catalog` 和 `npm run type-check`。公开交付前按[质量要求](component-quality.md)复核交互和环境，按[发行手册](release.md)验证产物。站内示例、其他产品和其他平台分别验收。

## 历史章节索引

[打开首批组件合同与历次验收](../archive/react-workbench-components.md)。以下链接保留早期章节地址，按当时的范围解读。

- <a id="组件用法页与本轮收敛"></a>[组件用法页与本轮收敛](../archive/react-workbench-components.md#组件用法页与本轮收敛)
- <a id="顶部通知与倒计时2026-11-07"></a>[顶部通知与倒计时（2026-11-07）](../archive/react-workbench-components.md#顶部通知与倒计时2026-11-07)
- <a id="对话框关闭尺寸与-chrome2026-11-07"></a>[对话框关闭尺寸与 chrome（2026-11-07）](../archive/react-workbench-components.md#对话框关闭尺寸与-chrome2026-11-07)
- <a id="表单可用性吸纳2026-11-08"></a>[表单可用性吸纳（2026-11-08）](../archive/react-workbench-components.md#表单可用性吸纳2026-11-08)
- <a id="radiogroup-与设置页单选2026-11-08"></a>[RadioGroup 与设置页单选（2026-11-08）](../archive/react-workbench-components.md#radiogroup-与设置页单选2026-11-08)
- <a id="avatar-与-tag2026-11-08"></a>[Avatar 与 Tag（2026-11-08）](../archive/react-workbench-components.md#avatar-与-tag2026-11-08)
- <a id="skeleton2026-11-08"></a>[Skeleton（2026-11-08）](../archive/react-workbench-components.md#skeleton2026-11-08)
- <a id="inputotp2026-11-08"></a>[InputOTP（2026-11-08）](../archive/react-workbench-components.md#inputotp2026-11-08)
- <a id="confirmdialog2026-11-08"></a>[ConfirmDialog（2026-11-08）](../archive/react-workbench-components.md#confirmdialog2026-11-08)
- <a id="togglegroup2026-11-08"></a>[ToggleGroup（2026-11-08）](../archive/react-workbench-components.md#togglegroup2026-11-08)
- <a id="accordion2026-11-08"></a>[Accordion（2026-11-08）](../archive/react-workbench-components.md#accordion2026-11-08)
- <a id="单一入口组件补验2026-11-09"></a>[单一入口组件补验（2026-11-09）](../archive/react-workbench-components.md#单一入口组件补验2026-11-09)
- <a id="taginput2026-11-09"></a>[TagInput（2026-11-09）](../archive/react-workbench-components.md#taginput2026-11-09)
- <a id="浮层入场试点2026-11-14"></a>[浮层入场试点（2026-11-14）](../archive/react-workbench-components.md#浮层入场试点2026-11-14)
- <a id="pagination-与-tableofcontents2026-11-14"></a>[Pagination 与 TableOfContents（2026-11-14）](../archive/react-workbench-components.md#pagination-与-tableofcontents2026-11-14)
- <a id="card-表面原语2026-11-14"></a>[Card 表面原语（2026-11-14）](../archive/react-workbench-components.md#card-表面原语2026-11-14)
- <a id="section-区块原语2026-11-14"></a>[Section 区块原语（2026-11-14）](../archive/react-workbench-components.md#section-区块原语2026-11-14)
- <a id="table-表格原语2026-11-14"></a>[Table 表格原语（2026-11-14）](../archive/react-workbench-components.md#table-表格原语2026-11-14)
- <a id="组件页参考模板2026-11-14"></a>[组件页参考模板（2026-11-14）](../archive/react-workbench-components.md#组件页参考模板2026-11-14)
- <a id="分段控件行高修正2026-11-14"></a>[分段控件行高修正（2026-11-14）](../archive/react-workbench-components.md#分段控件行高修正2026-11-14)
- <a id="分段控件焦点环一致性2026-11-14"></a>[分段控件焦点环一致性（2026-11-14）](../archive/react-workbench-components.md#分段控件焦点环一致性2026-11-14)
- <a id="触屏下的分段控件视觉高度2026-11-14"></a>[触屏下的分段控件视觉高度（2026-11-14）](../archive/react-workbench-components.md#触屏下的分段控件视觉高度2026-11-14)
- <a id="触屏按钮与移动目录表面2026-11-14"></a>[触屏按钮与移动目录表面（2026-11-14）](../archive/react-workbench-components.md#触屏按钮与移动目录表面2026-11-14)
- <a id="全局-34px-尺度与-1px-焦点环2026-11-14"></a>[全局 34px 尺度与 1px 焦点环（2026-11-14）](../archive/react-workbench-components.md#全局-34px-尺度与-1px-焦点环2026-11-14)
- <a id="移动端-38--42--46-与触控命中2026-11-14"></a>[移动端 38 / 42 / 46 与触控命中（2026-11-14）](../archive/react-workbench-components.md#移动端-38--42--46-与触控命中2026-11-14)
- <a id="跨环境复验与-pagination-尺寸修正2026-11-15"></a>[跨环境复验与 Pagination 尺寸修正（2026-11-15）](../archive/react-workbench-components.md#跨环境复验与-pagination-尺寸修正2026-11-15)
- <a id="dialog--drawer-与-accordion-入场2026-11-15"></a>[Dialog / Drawer 与 Accordion 入场（2026-11-15）](../archive/react-workbench-components.md#dialog--drawer-与-accordion-入场2026-11-15)
- <a id="select-触发器与候选项字号2026-11-15"></a>[Select 触发器与候选项字号（2026-11-15）](../archive/react-workbench-components.md#select-触发器与候选项字号2026-11-15)
- <a id="组件状态--键盘审计与-batch-a2026-11-15"></a>[组件状态 / 键盘审计与 Batch A（2026-11-15）](../archive/react-workbench-components.md#组件状态--键盘审计与-batch-a2026-11-15)
- <a id="组件状态--键盘-batch-b2026-11-16"></a>[组件状态 / 键盘 Batch B（2026-11-16）](../archive/react-workbench-components.md#组件状态--键盘-batch-b2026-11-16)
- <a id="组件状态--键盘-batch-c2026-11-16"></a>[组件状态 / 键盘 Batch C（2026-11-16）](../archive/react-workbench-components.md#组件状态--键盘-batch-c2026-11-16)
- <a id="组件状态--键盘-batch-d2026-11-16"></a>[组件状态 / 键盘 Batch D（2026-11-16）](../archive/react-workbench-components.md#组件状态--键盘-batch-d2026-11-16)
- <a id="强制颜色与减少动效补验2026-11-17"></a>[强制颜色与减少动效补验（2026-11-17）](../archive/react-workbench-components.md#强制颜色与减少动效补验2026-11-17)
- <a id="跨环境焦点缺陷修订2026-11-17"></a>[跨环境焦点缺陷修订（2026-11-17）](../archive/react-workbench-components.md#跨环境焦点缺陷修订2026-11-17)
- <a id="form-与字段校验2026-11-22"></a>[Form 与字段校验（2026-11-22）](../archive/react-workbench-components.md#form-与字段校验2026-11-22)
- <a id="drawer-底部编排2026-11-22"></a>[Drawer 底部编排（2026-11-22）](../archive/react-workbench-components.md#drawer-底部编排2026-11-22)
- <a id="descriptionlist-描述列表2026-11-23"></a>[DescriptionList 描述列表（2026-11-23）](../archive/react-workbench-components.md#descriptionlist-描述列表2026-11-23)
- <a id="inputnumber-数字输入2026-11-24"></a>[InputNumber 数字输入（2026-11-24）](../archive/react-workbench-components.md#inputnumber-数字输入2026-11-24)
- <a id="empty-空态2026-11-24"></a>[Empty 空态（2026-11-24）](../archive/react-workbench-components.md#empty-空态2026-11-24)
- <a id="upload-文件附件2026-11-25"></a>[Upload 文件附件（2026-11-25）](../archive/react-workbench-components.md#upload-文件附件2026-11-25)
- <a id="2026-12-19-实战反哺与-f-04-m1--m2-合同补充"></a>[2026-12-19 实战反哺与 F-04 M1 / M2 合同补充](../archive/react-workbench-components.md#2026-12-19-实战反哺与-f-04-m1--m2-合同补充)
