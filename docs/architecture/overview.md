---
maintenance: normative
---

# 工程结构与边界

## 技术结构

采用 npm workspaces 管理 React 展示站与共享包。首批使用 React 19、TypeScript、Vite；版本参考家族现有 RadishX 工程固定，Vite 根据本轮依赖审计选择同一主版本的修复版，安装结果由根 `package-lock.json` 锁定。

`apps/docs` 使用 workspace 源码及样式。React 和 tokens 通过受限 GitHub Packages 交付，版本与发行证据见[版本策略](../development/versioning.md)。部署站点、发布包和升级产品分别验收。

## 架构与依赖方向

```mermaid
flowchart LR
  TokensJSON["packages/tokens/src/tokens.json\n明暗语义 · 4 主题色 · 5 圆角"]
  GenTokens["scripts/generate-tokens.mjs\n224 组 WCAG 2.1 对比度门禁"]
  TokensDist["packages/tokens/dist/\ntokens.css · tailwind.css @theme\ntokens.dtcg.json · JS/TS 常量"]
  ReactPkg["packages/react（70 条目）\n@layer radish · 按模块 ESM + use client\nNode SSR 70/70 烟雾 · 29 内置 SVG\nIntl 日期内核 · ConfigProvider"]
  DocsApp["apps/docs 旗舰展示站\nBento 首页 + Theme Studio + 品牌 Phase 1\n70 项目录 + 38 项 Playground + AI 上下文复制\n分包懒加载 + 企业演练场 + Workbench"]
  Products["Radish 家族产品\n（如 RadishX · 显式版本接入）"]
  FlutterPkg["Flutter 适配\n暂缓（规划见 docs/planning/flutter-boundary.md）"]

  TokensJSON --> GenTokens --> TokensDist
  TokensDist --> ReactPkg
  TokensDist --> DocsApp
  ReactPkg --> DocsApp
  TokensDist -.-> Products
  ReactPkg -.-> Products
  TokensJSON -. 未来适配 .-> FlutterPkg
```

通用组件只依赖 UI 运行时和设计基础，不依赖产品 HTTP 客户端、登录、业务状态或路由。应用布局和示例文案属于展示站；真实通用交互属于组件包。

共享变更、状态验收、资产来源和版本化产品接入遵循[设计系统契约](../development/design-system.md)；仓库与远端门禁遵循[仓库治理](../development/repository-governance.md)，不把特定产品的业务约束加入通用底层。

## 设计基础

`packages/tokens/src/tokens.json` 是 token 的唯一机器来源，包含共享尺度（`shared`）、5 档圆角预设（`radii`）、亮暗语义（`light` / `dark`）与 4 套官方主题色预设（`accents`）。`scripts/generate-tokens.mjs` 自动校验明暗对称、预设完整性与 224 组 WCAG 2.1 对比度，同步生成 `dist/tokens.css`、Tailwind CSS v4 `@theme`（`dist/tailwind.css`）、W3C DTCG JSON（`dist/tokens.dtcg.json`）与带类型声明的 JS/TS 常量（`dist/index.js` / `dist/index.d.ts`），产物全部精确纳入 Git。

2026-12-19 起采用 [F-04 M1 方案 A](../features/v2-framework-evolution.md) 作为正式运行时视觉底座：以矿石青玉为主轴统一品牌与核心操作（2026-11-15 青玉/雾蓝组合保留作历史对照），配微冷陶瓷浅色与深炭黑三层暗色表面、语义解耦状态色及 `data-rd-accent` / `data-rd-radius` 预设，详见 [F-01](../features/token-foundation.md) 与 [02 色彩](../design/foundations/02-color.md)。Pen 变量不直接参与运行时生成，机器来源仍只有 token JSON。本仓研究资料在 [docs/design](../design/README.md)，原生候选在 `designs/`，原创导出在 `assets/design-baselines/candidates/`。受限参考副本仍在仓库外私有库，历史 token 不参与构建。

共享控件采用原生元素与 Radix Primitives 行为基础，视觉、容器查询（`@container`）与对称进出场动效由本仓语义 token 与 `packages/react/src/styles.css`（汇总 `packages/react/src/styles/` 下 7 个按组件域拆分的子样式表，打包时由 `copy-assets.mjs` 内联并收敛进 `@layer radish` 输出单一 `dist/styles.css`）维护；组件包以 Vite `preserveModules` 按模块输出 ESM，客户端模块自动附加 `'use client'` 指令、纯展示与逻辑模块保持服务端安全，并由 `npm run test:ssr` 在无 DOM 的 Node 24 环境下验证全部 70 项组件的 `renderToString` 零报错渲染；分段物理滑块由内部 Hook `useSlidingIndicator.ts` 承载；日期时间体系采用纯原生 `Intl.DateTimeFormat` 内核（`dateUtils.ts`），树形、色彩、数据表、级联、动态列表与穿梭框的核心算法拆分为无 React 依赖的内部纯逻辑 `.ts` 模块并由 Node 24 原生 `npm run test:react` 直接门禁，全局国际化与配置由 `ConfigProvider` 提供；`packages/react` 内置 29 个轻量 UI SVG 图标（`Icons.tsx`），不强依赖 `lucide-react` 或外部日期库（展示站 `apps/docs` 保留 `lucide-react` 用于 `#/icons` 图标参考与演示页）。第三方依赖、版本和声明见[依赖说明](../development/third-party-dependencies.md)，不引入 antd、产品接口或网络字体。Web 范例使用 hash 地址与本地合成数据；存储、恢复和页面导航留在 `apps/docs`。

## 平台边界

- React 19 客户端提供按模块 ESM（带模块级 `'use client'` 边界）、类型声明和 `@layer radish` 样式。Node 24 `renderToString` 烟雾门禁（`npm run test:ssr`）覆盖全部 70 项组件条目；目录的内部稳定状态由[站内页面导入检查](../../scripts/component-catalog.test.mjs)约束，详情页和演练场可以承载预览能力。React 18 及完整框架级 SSR / RSC 水合流式渲染尚未验证。
- 2026-12-23 [全量复验](../features/antd-parity-roadmap.md#2026-12-23-f-05-全量里程碑三端复验chrome--safari--firefox)与 12 月 26 日 [Firefox / Safari 定向增量复验](../devlogs/2026-W52.md#26122-发版前置整理版本化文档决策与-safari--firefox-定向增量复验)分别对应当时的候选。
- [12 月 25 日的 44 项检查](../devlogs/2026-W52.md#2026-12-25-增量跨端复验与真实-200-整页缩放实测)覆盖高像素密度、等效小视口重排和操作可达性；[2027-01-02 原生 200% 整页缩放实测](../devlogs/2027-W01.md#phase-2-正式交互回归接入与-chrome-原生-200-整页缩放实测修补)在 Chrome 159 通过原生默认缩放（`chrome.settingsPrivate.setDefaultZoom(2.0)`）实测 `1920×1080`、`1440×900`、`1280×720` 三档窗口（66 组明暗页面 + 15 项浮层可达性全绿），并修补无箭头 `.rd-popover`、`.rd-menu` 与选择器浮层在 200% 矮视口下的底缘裁切。实体移动设备、真实屏幕阅读器（VoiceOver / NVDA）与 Windows 真实高对比仍缺直接证据（暂缓）。
- [RadishX 全站重构](../features/radishx-refactor-plan.md)仅验证受控产物 `da7d505` 的具体采用组合。后续版本、全目录与其他消费环境各自需要证据。
- Flutter：按所有者决定暂缓启动，仅在[边界规划](../planning/flutter-boundary.md)记录范围，不提前创建空壳代码目录，也未安装 SDK、创建 pub 包或宣称组件可用。
- egui、Root 与 Godot：根据真实采用需求提供适配，不进入当前运行依赖。
