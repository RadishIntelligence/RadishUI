---
maintenance: living
---

# C-03 组件质量与生命周期

归属 [C 通用组件](../planning/topics.md#components)。本页维护站内采用的判定方式，以及交互、可访问性和失败恢复的验收方法。[C-02](react-workbench-components.md)维护 React 接口与行为合同，[E-03](component-site-1.md)负责示例、展示和生成链路。产品按固定版本采用与升级归 [E-04](product-adoption.md)。

## 目录状态如何判定

[组件目录](../../apps/docs/src/component-catalog.ts)的 `status` 只回答一个问题，即该条目是否在本站真实页面承担实际任务。目录页、详情页、概览统计和变更记录读取同一份状态。当前分布直接查目录，历史批次见[启用记录](component-site-1.md#p5-status-2026-11-29)。

| 状态 | 判定与变更 | 实例 |
| --- | --- | --- |
| `preview` 预览 | 尚无真实页面采用。独立文档、组件示例、Props Playground 和综合演练场可以演示该能力 | [综合演练场](../../apps/docs/src/PlaygroundPage.tsx)的 Image 可打开灯箱，仍是预览 |
| `stable` 内部稳定 | 工作台、文档编辑、应用外壳等真实页面已使用组件完成任务 | [设置页](../../apps/docs/src/SettingsPage.tsx)使用 Popconfirm 确认恢复默认，取消时保留草稿并回焦 |

两类条目都维护双语契约、示例与适用的交互检查。目录状态不承诺接口冻结、视觉批准、全平台支持、产品采用或包发行。当前目录没有弃用状态。[中文](../../apps/docs/public/llms.txt)和[英文](../../apps/docs/public/llms-en.txt)机器说明逐项列出目录状态。调整采用范围后运行 `npm run llms:generate` 与 `npm run test:catalog`。

[目录检查](../../scripts/component-catalog.test.mjs)对照预览 ID 列表，扫描 `apps/docs/src/` 顶层 TSX 的共享包具名导入，排除组件示例、详情模板、演练场和模式相关文件。匹配名包含目录名称及生成 API 行标出的关联组件名。模式目录和模式示例另有检查，只组合内部稳定的条目。

这是静态导入检查。它不递归解析子目录、转导出或运行时分支，也不能证明导入的组件能被用户实际操作。遇到误判时，先按真实路径核对导入、渲染与测试覆盖，再定位实现、状态或扫描范围的偏差。

## 采用变化与回归处理

- **首次采用。** 真实页面需要该能力时，检查页面能否完成任务，确认键盘与失败路径，再将状态调整为 `stable`。同步预览 ID 预期及受影响的统计、徽标与交互断言。单独补示例、修改外观或增加测试不会触发晋级。
- **撤出最后一处采用。** 核实其余页面和关联组件的使用情况。只剩演示时退回 `preview`，同步检查[模式目录](../../apps/docs/src/pattern-catalog.ts)及示例是否仍有有效的稳定组件组合。状态回退不移除既有导出。
- **行为回归。** 若真实页面仍在使用，保留采用事实。对照合同修复实现并补复现断言，不能通过改成预览、加入无效导入或放宽断言绕过失败。若文档过期，改正源声明并按 E-03 重新生成受影响的产物。
- **使用反馈。** 建议从实际版本、调用组合、输入方式和失败步骤复现。共性缺陷在共享层修订，页面状态或业务规则由调用方处理。用原失败步骤复验，再检查相邻状态与恢复后的焦点。

[12 月 25 日的站内采用](../devlogs/2026-W52.md#高频预览组件真实采用深化变更时间轴升级与受触及文件体量治理)与[次日的预览组件打磨](../devlogs/2026-W52.md#21-项预览组件体验与无障碍审计打磨及-props-playground-扩展22--32)分别示范了状态变化和保持原状态的情形。

## 交互与反馈验收

[行为声明](../../apps/docs/src/component-behavior.ts)分别注明浏览器原生、Radix 与 RadishUI 的职责，按键盘、焦点、ARIA 与已知限制描述。按组件实际职责选取下列路径，纯展示组件可注明无键盘交互。

| 路径 | 可观察的结果 | 回归入口 |
| --- | --- | --- |
| 按钮、选择、浮层 | loading 保持焦点并拦截重复激活。按合同核对方向键、禁用项、初始焦点、Tab 顺序及 Escape 关闭后回焦。菜单项卸载后仍能回到触发器 | [基础交互](../../tests/interaction.spec.mjs)与[设计系统契约](../development/design-system.md#同类控件的尺寸与复用) |
| 校验、取消与错误 | 失败保留输入，字段错误与控件关联，提交时聚焦首个错误字段。取消不覆盖草稿，读取失败能找到重试或恢复入口。必要错误不能仅用短暂提示 | [表单规则](../design/patterns/forms.md)与[站内采用测试](../../tests/adoption.spec.mjs) |
| 复合组件与视觉状态 | 检查选中和焦点是否可区分、失效输入修正后能否恢复，以及窄屏下操作是否可达。按适用范围核对长内容、明暗、粗指针、强制颜色和减少动态效果 | [复合组件测试](../../tests/f05-components.spec.mjs)与[设计条例](../design/design-rules.md#dr-16) |

## 检查与证据边界

按[仓库治理](../development/repository-governance.md#验证入口与-ci)选择回归范围。开发时可定向运行，晋级时按[当前规划](../planning/current.md#当前停止线)核对完整交付要求。

| 命令 | 能确认的范围 |
| --- | --- |
| `npm run test:react` | Node 24 下的[纯逻辑](../../scripts/react-logic.test.mjs)与 Token WCAG 对比度校验。实际 DOM 焦点另测 |
| `npm run test:ssr` | Node 24 无 DOM 环境下 70 项组件的 `renderToString` 烟雾渲染与按模块 `'use client'` 边界校验 |
| `npm run test:catalog`、`npm run test:workbench` | 目录状态、API 与行为声明、双语生成物及工作台逻辑 |
| `npm run test:interaction` | [Playwright](../../playwright.config.mjs) 使用已安装的 Chrome 检查构建后的页面、代表性交互及模拟偏好 |
| `npm run build`、`npm run release:check`、`npm run pack:verify` | `build` 执行 `check` 并构建站点，`release:check` 与 `pack:verify` 额外构建包、执行 SSR 烟雾与打包清单核对 |

macOS 无参运行依次验证五组用例。按[交互测试运行与排查](../development/repository-governance.md#interaction-runs)核对完整清单，区分启动受限、运行中断和组件断言失败。定向复跑只确认所选路径。

按[验收与证据](../development/design-system.md#验收与证据)记录候选、环境、输入、实测结果及未覆盖面。首跑失败和修复或重跑结果分别保留。视觉变化核对桌面、窄屏、明暗、缩放和焦点。模拟强制颜色、检查 ARIA 属性或缩小视口，不能据此签收 Windows 真实高对比、屏幕阅读器或浏览器原生整页缩放。

当前维护范围为 React 19 客户端。Safari、Firefox 与设备验证按实际候选和覆盖路径引用。VoiceOver / NVDA、实体移动设备、React 18、SSR / RSC 与 Flutter 的证据边界见[架构](../architecture/overview.md#平台边界)。后续验证由[实际使用反馈](../planning/current.md#接下来的事项)触发。
