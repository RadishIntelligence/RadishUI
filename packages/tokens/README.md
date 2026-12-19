# @radishintelligence/radish-ui-tokens

RadishUI 的语义 token：`src/tokens.json` 是机器来源，`dist/tokens.css` 由根脚本生成。当前是 private workspace 内部预览，只计划发布到受限 registry（优先 GitHub Packages），尚未发布到公共 npm。

## 使用

```ts
import '@radishintelligence/radish-ui-tokens/tokens.css';
```

需要原始 JSON 时：

```ts
import tokens from '@radishintelligence/radish-ui-tokens/json' with { type: 'json' };
```

`@radishintelligence/radish-ui-react/styles.css` 已引入 token CSS；单独使用组件包时不需要再导入一次。应用字阶提供 `--rd-font-size-xs / sm / base / body / lg / xl / 2xl / title`，控件高度提供 `--rd-control-height-sm / control-height / control-height-lg`。

## 主题、主题色与圆角预设

- **明暗主题**：`data-rd-theme="light" | "dark"`（默认浅色 `#F7F9F8`，深色 `#0D1110`，支持局部嵌套覆写）。
- **官方主题色**：`data-rd-accent="jade" | "slate" | "cobalt" | "amber"`（默认青玉 `jade`），明暗成对响应并自动兼容嵌套 `[data-rd-theme]`。
- **全局圆角**：`data-rd-radius="none" | "sm" | "md" | "lg" | "full"`（默认 `md`：控件与按钮 `8px`、面板 `14px`、`full` 保留药丸按钮）。

## 生成与校验

在仓库根目录：

```bash
npm run tokens:generate
npm run check:tokens
```

`dist/tokens.css` 是生成物，不手改；发布前 `prepack` 会执行一致性检查。

## 许可与安全

[RadishUI Source-Available License](https://github.com/RadishIntelligence/RadishUI/blob/master/LICENSE)；产品使用、再分发与正式发行需另行授权。安全问题按[安全报告](https://github.com/RadishIntelligence/RadishUI/blob/master/SECURITY.md)处理。
