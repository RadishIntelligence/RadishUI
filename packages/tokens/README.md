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

## 生成与校验

在仓库根目录：

```bash
npm run tokens:generate
npm run check:tokens
```

`dist/tokens.css` 是生成物，不手改；发布前 `prepack` 会执行一致性检查。

## 许可与安全

[RadishUI Source-Available License](https://github.com/RadishIntelligence/RadishUI/blob/master/LICENSE)；产品使用、再分发与正式发行需另行授权。安全问题按[安全报告](https://github.com/RadishIntelligence/RadishUI/blob/master/SECURITY.md)处理。
