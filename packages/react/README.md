# @radishintelligence/radish-ui-react

RadishUI 的共享 React 组件与样式。通过受限 GitHub Packages 发行（首版 `26.12.1` 已发布，目标下一版 `26.12.2`），不发布到公共 npm。

## 安装

```bash
npm config set @radishintelligence:registry https://npm.pkg.github.com
npm install @radishintelligence/radish-ui-react
```

需要 React 19；`react` 与 `react-dom` 是 peer dependencies。

## 使用

```tsx
import { Button } from '@radishintelligence/radish-ui-react';
import '@radishintelligence/radish-ui-react/styles.css';
```

`styles.css` 会引入 `@radishintelligence/radish-ui-tokens/tokens.css`，`@radishintelligence/radish-ui-tokens` 随依赖安装。需要单独消费 token 时：

```ts
import '@radishintelligence/radish-ui-tokens/tokens.css';
```

## 支持范围

- React 19.x（peer `^19.0.0`），ESM + 现代 bundler；不承诺 CJS。
- 客户端组件；未验证 SSR / RSC。
- 当前稳定 Chrome / Safari / Firefox（覆盖 70 个目录条目：49 内部稳定 / 21 预览，已完成 Chrome 59/59、Firefox 159.0.1 与 Safari 27.3 跨端复验、真实 200% 整页缩放实测与 Node 24 纯逻辑单测 `test:react` 15/15）；旧版浏览器、实体设备、Windows 真实高对比与真实屏幕阅读器未覆盖。
- 字体由消费者提供 Inter / JetBrains 或回退；组件包不打包字体。
- 组件内置 29 个轻量 UI 图标（SVG）与纯原生 `Intl` 日期时间引擎，不将 `lucide-react` 或外部日期库作为运行时强依赖；业务图标由消费方按需选用。
- 提供 `<ConfigProvider locale={zhCN | enUS}>` 全局中英国际化与默认配置，以及声明式 `<Theme>` 局部主题壳。
- 支持通过根节点属性或 `<Theme>` 切换 4 套官方主题色（`data-rd-accent="jade | slate | cobalt | amber"`，默认 `jade`）与 5 档全局圆角（`data-rd-radius="none | sm | md | lg | full"`，默认 `md` `8px`）。
- 接入站点建议在首屏内联设置 `data-rd-theme` 并同步 `<meta name="theme-color">`（浅 `#F7F9F8` / 深 `#0D1110`），避免暗色首屏闪烁与浏览器栏色漂移；标准范例见展示站 `#/platforms`。

## 构建与打包

```bash
npm run build --workspace @radishintelligence/radish-ui-react
npm pack --dry-run --workspace @radishintelligence/radish-ui-react
```

## 许可与安全

[RadishUI Source-Available License](https://github.com/RadishIntelligence/RadishUI/blob/master/LICENSE)；产品使用、再分发与正式发行需另行授权。安全问题按[安全报告](https://github.com/RadishIntelligence/RadishUI/blob/master/SECURITY.md)处理。
