# @radishintelligence/radish-ui-react

RadishUI 的共享 React 组件与样式。通过受限 GitHub Packages 发行（版本 `26.12.3`），不发布到公共 npm。

## 安装

```bash
npm config set @radishintelligence:registry https://npm.pkg.github.com
npm install @radishintelligence/radish-ui-react@26.12.3
```

需事先具备受限包读取权限和有效的本机认证。需要 React 19，`react` 与 `react-dom` 为 peer dependencies。产品记录固定版本、使用范围与回滚目标。

## 使用

```tsx
import { Button } from '@radishintelligence/radish-ui-react';
import '@radishintelligence/radish-ui-react/styles.css';
```

`styles.css` 会引入 `@radishintelligence/radish-ui-tokens/tokens.css`，并将组件样式统一收敛在 `@layer radish` 内，避免压过消费方的无层自定义样式或 `@layer utilities`；`@radishintelligence/radish-ui-tokens` 随依赖安装。需要单独消费 token 时：

```ts
import '@radishintelligence/radish-ui-tokens/tokens.css';
```

## 支持范围

- React 19.x（peer `^19.0.0`），按模块拆分的 ESM 产物（支持现代 bundler Tree-shaking）；不承诺 CJS。
- 客户端模块按文件输出 `'use client'` 指令，纯展示原语保持服务端安全，已通过全部 71 项组件的无 DOM Node `renderToString` 烟雾门禁（`npm run test:ssr`）；完整框架级 SSR / RSC 水合流式渲染待真实框架项目另行验证。
- 浏览器验证范围为 Chrome、Firefox 和 Safari。2026-12-23 对目录做全量复验，12 月 31 日完成 Firefox 159.0.1 / Safari 27.3 定向跨端复验；2027-01-02 完成 Chrome 159 原生 200% 整页缩放实测（`1920×1080` / `1440×900` / `1280×720`）。实体移动设备、Windows 真实高对比与真实屏幕阅读器仍缺直接证据。内部稳定指展示站真实页面采用。
- 字体由消费者提供 Inter / JetBrains 或回退；组件包不打包字体。
- 组件内置 29 个轻量 UI 图标（SVG）与纯原生 `Intl` 日期时间引擎，不将 `lucide-react` 或外部日期库作为运行时强依赖；业务图标由消费方按需选用。
- 提供 `<ConfigProvider locale={zhCN}>` 全局配置，英文可传 `enUS`。局部主题使用 `<Theme>`。
- 随包提供 `./llms.txt`（`node_modules/@radishintelligence/radish-ui-react/dist/llms.txt`）、`skills/radish-ui/SKILL.md` 与 `radish-ui-audit` CLI，版本与当前依赖严格锁定，不侵入用户全局 Agent 配置。

## 消费方规范接入与几何体检（零全局侵入）

消费项目可在仓库内声明以下轻配置，无需修改用户的全局 Agent 目录即可自动获得与当前包版本对齐的设计铁律与反例检查：

1. **Antigravity 工作区自动发现**（新增 `.agents/skills.json`）：

```json
{
  "entries": [
    { "path": "node_modules/@radishintelligence/radish-ui-react/skills" }
  ]
}
```

2. **跨工具通用**（在项目 `AGENTS.md` 任务路由中增加 1 行）：

```markdown
| 前端页面、组件组合与视觉调整 | `node_modules/@radishintelligence/radish-ui-react/skills/radish-ui/SKILL.md`、`dist/llms.txt` |
```

3. **DOM 几何体检 CLI**（需项目已安装 `@playwright/test` 或 `playwright`）：

```bash
npx radish-ui-audit --url http://127.0.0.1:4500/ --routes /,/about --viewports 1440x900,390x844 --themes light,dark
```
- 支持通过根节点属性或 `<Theme>` 切换 4 套官方主题色（`data-rd-accent="jade | slate | cobalt | amber"`，默认 `jade`）与 5 档全局圆角（`data-rd-radius="none | sm | md | lg | full"`，默认 `md` `8px`）。
- 接入站点建议在首屏内联设置 `data-rd-theme` 并同步 `<meta name="theme-color">`（浅 `#F7F9F8` / 深 `#0D1110`），避免暗色首屏闪烁与浏览器栏色漂移；标准范例见展示站 `#/platforms`。

## 构建与打包

```bash
npm run build --workspace @radishintelligence/radish-ui-react
npm pack --dry-run --workspace @radishintelligence/radish-ui-react
```

## 许可与安全

[RadishUI Source-Available License](https://github.com/RadishIntelligence/RadishUI/blob/master/LICENSE)；产品使用、再分发与正式发行需另行授权。安全问题按[安全报告](https://github.com/RadishIntelligence/RadishUI/blob/master/SECURITY.md)处理。
