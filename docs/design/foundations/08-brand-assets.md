---
maintenance: living
---

# 08 品牌资产与图标

Workbench 默认没有纸纹、山水、云纹或传统边饰；Brand 如需使用，只能放在弱背景和边缘，不能降低正文、按钮、表单、图表或二维码的可读性。温润首先来自比例、色彩与留白。

Logo、Mascot 与视觉素材不是通用组件的默认内容。RadishX 的萝小白设定、下载与传播许可仍由 [RadishX 素材治理](https://github.com/RadishIntelligence/RadishX/blob/c0f57ae/docs/assets/materials.md)管理；本次未搬运相关素材，也未扩大授权。

同一产品使用一致的图标风格，图标与必要文字共同表达动作或状态。历史 Pen 候选使用应用内置 Lucide 图标，仅作为设计预览。

## 图标策略（2026-11-08）

- 2026-11-08 初版统一使用 Lucide。2026-12-19 起，共享组件使用[包内 SVG](../../../packages/react/src/Icons.tsx)，保留 `currentColor` 和统一线宽。`lucide-react` 仅由展示站按需导入，业务图标由消费方选择。依赖与许可见[第三方声明](../../development/third-party-dependencies.md)。
- 可访问名称由按钮 / 链接提供；装饰性图标设置 `aria-hidden`；不用图标替代必要文字。
- 展示站 `#/icons` 提供 Lucide 图标参考（分组、搜索与复制导入；数据源 `apps/docs/src/icon-reference.ts`）。新增或替换展示用图标时同步登记，保持尺寸、`currentColor` 与 `aria-hidden` 口径。
- 品牌 Logo、Mascot、产品标识与插画不属于通用图标，保留独立资产与来源；不复制产品图标或素材。
- Radish 的 Iconify / MDI、RadishInk 的旧 lucide 记为产品侧例外；本轮不在产品仓迁移，后续升级时再按映射表切换。

第三方图片、字体、图标和生成素材逐项记录来源与采用范围。外部 UI 截图只在本地私有库观察，不进入 `.pen`、公开基准、站点资源或实现素材。候选使用合成内容，不含真实账号或私人材料。

概念图、静态设计与实机截图分别标明；临时文字标识不冒充正式产品 Logo。

<a id="站点-favicon"></a>

## 展示站品牌套件与站点图标（2026-12-30 Phase 1）

2026-12-30 经萝卜SAMA 授权，展示站（`apps/docs`）从外部素材库 `RadishIntelligenceAssets` 2026-12-29 定稿的 `09A` / `09B` / `09C` 套件（第 22 组交付）引入 20 份轻量自有品牌素材（合计 `860.2 KB`）。全部素材仅归展示站消费，不进入 `@radishintelligence/radish-ui-react` 与 `@radishintelligence/radish-ui-tokens` 发行包，也不改变语义 token。

- **界面矢量（12 份 SVG，存于 `apps/docs/src/assets/brand/`，由 `BrandMark.tsx` 通过 `<img>` 隔离渲染）**：
  - 侧栏展开态采用 `09A` 浅/深 `compact.svg`（`ea9af178…` / `0e680f30…`），收起态采用 `09C` 瓷白/石墨 `small.svg`（`83f08c0a…` / `58011119…`）。
  - 关于弹窗采用 `09A` 浅/深 `vertical.svg`（`4546d3ef…` / `bab8deac…`）与 `09C` 咔嗒双语/英文署名（`e999f728…` / `00b18791…` / `7c5b4827…` / `7bb8ca2e…`）。
  - 概览页脚采用 `09C` 咔嗒双语/英文署名；`#/foundations` 品牌标本区采用 `09A` 浅/深 `joint.svg`（`155dc451…` / `9d55ad59…`）联合署名，保持与 `--rd-*` 语义色分离。
- **站点图标、PWA 与社交分享（8 份，存于 `apps/docs/public/` 并接入 `apps/docs/index.html`）**：
  - 原先与 RadishX 共用的 `favicon.ico`（SHA-256 `4a189697…`）已替换为 `09B/web/` 产品专属三层叠片套件：`favicon.svg`（`b7cc81c6…`，明暗自适应）、`favicon.ico`（`29eb1d4f…`，含 16–64 五帧）、`apple-touch-icon.png`（`655313e5…`）、`app-192.png`（`0e310496…`）、`app-512.png`（`0c0d2f42…`）、`app-512-maskable.png`（`7d514104…`）与 `site.webmanifest`（`797f227f…`）。
  - 社交分享图接入 `public/social/og-1200x630-light.png`（`b7a94778…`，`219.9 KB`）及 `og:image` / `twitter:card` 元信息。真实浏览器标签页缓存、iOS 添加主屏幕与社交平台抓取待上线后复核。

## 展示站品牌套件补充接入（2027-01-02 Phase 2）

2027-01-02 经萝卜SAMA 授权，展示站（`apps/docs`）从 `RadishIntelligenceAssets` 2027-01-01/02 定稿的 `10A`、`10B`、`10C` 与 `10C-states` 套件增补引入 11 份轻量素材（合计 `453.0 KB`）。全部素材仅归展示站消费，不进入共享发行包，也不改变语义 token 或组件公开 API。

- **`10A` 英文社交分享图（1 份，`apps/docs/public/social/`）**：
  - `og-1200x630-en-light.png`（`106,930 B`，SHA-256 `13c0da81e72c…`），来源 `manuals/i18n/10A/social/radishui-1200x630-en-light.png`。`App.tsx` 随中英文语言切换同步更新 `og:image`、`og:image:alt` 与 `twitter:image`。
- **`10C` / `10C-states` 状态插画（4 份 480w WebP，`apps/docs/src/assets/states/`，合计 `326.9 KB`）**：
  - `empty-480.webp`（`89,712 B`，`07086d9807f5…`）、`no-results-480.webp`（`70,494 B`，`2dbb01271a91…`）、`not-found-480.webp`（`89,718 B`，`153e12b6eeb1…`）、`save-failed-480.webp`（`76,968 B`，`b1a8b0c79e66…`）。
  - 由 `StateIllustration.tsx` 置于独立装饰容器（`aria-hidden="true"`）挂载于 `ResourcesPage` 空态/无匹配/加载失败与 `ArticlePage` 真实 404/本地读取失败页面，严格独立于 `Result` 的 `64×64px` 图标位，确保无图时文字、错误原因与恢复操作仍完整可用。
- **`10B` 家族动效工程件（6 份，`apps/docs/src/assets/motion/`，合计 `19.2 KB`）**：
  - `kada-light.svg`（`2b4d0e85d12a…`）、`kada-dark.svg`（`63eedf64c94b…`）、`visor-128.png`（`984f1409683f…`）、`sisters-light.svg`（`6b0e2edd53e2…`）、`sisters-dark.svg`（`8a1d6efc1f54…`）与 `motion.json`（`09498bc5af56…`）。
  - 由 `BrandMotionSpecimen.tsx` 挂载于 `#/foundations` 01B 品牌标本区，按 `07` / `10B` 规范演示咔嗒 6 态面罩（40 帧 × 80 ms 单次播放、停于代表帧）与姐妹碰叶（960 ms 归位），遵循 `prefers-reduced-motion: reduce` 自动静止；正式组织署名仍固定保持咔嗒「醒来」。
