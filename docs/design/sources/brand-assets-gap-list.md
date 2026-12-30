---
maintenance: living
status: open
---

# 家族品牌素材库接入缺口清单

本清单基于 2026-12-29 对外部素材库 `RadishIntelligenceAssets` 的只读审计，并于 2026-12-30 按新定稿的 `09A` / `09B` / `09C` 套件（第 22 组交付，共 113 份工程资产）复核更新。面向 RadishUI 展示站 Phase 1 的全部 P0 与核心 P1 缺口已闭环，其余缺口按范围保留供后续迭代参考。

本清单仅记录「素材库现存不足与待补充规格」，不代替视觉创作或设计决策，也不自动授权向本仓复制任何外部文件。本仓品牌与通用组件的边界见[08 品牌资产与图标](../foundations/08-brand-assets.md)与[设计系统契约](../../development/design-system.md)。

## 缺口总览

| 编号 | 优先级 | 缺口主题 | RadishUI 试点（09 套件） | 家族其余 14 项 / 全域现状 |
| --- | --- | --- | --- | --- |
| `GAP-01` | P0 | 第五轮图标与 04 组合标 / 卡片断代 | **已闭环（09A 20 份）** | 其余 14 项待试点后推广 |
| `GAP-02` | P0 | 产品级 Web Favicon / PWA / OG 分享图套件 | **已闭环（09B 38 份）** | 其余 14 项待推广；缺英文 OG |
| `GAP-03` | P0 | 单文件明暗自适应 `favicon.svg` | **已闭环（09B 产品 + 组织双份）** | 根目录旧 `web/` 仍为拆文件 |
| `GAP-04` | P1 | 核心矢量 SVG 内部全局 `id` 碰撞 | **已闭环（09 全部 70 份 0 碰撞 + `inline.js`）** | 其余 14 项源稿待批量派生 |
| `GAP-05` | P1 | 状态栏 SVG 混色与纯 `currentColor` 单色版 | **已闭环（09C 3 份状态栏 + 14 份单色）** | 其余 6 项 12 份状态栏仍混色 |
| `GAP-06` | P1 | 英文标语 / 分享图与 SVG 无障碍语义头 | **语义头已清（0 后缀 + 双语 `alt`）；余英文 OG / 标语** | 根目录旧 SVG 与英文传播件待补 |
| `GAP-07` | P2 | `07` 家族动效前端可控播放格式 | 未补（属 Phase 2 范围） | `kada/visor` 仍为 GIF/PNG，姐妹仍静态 |
| `GAP-08` | P2 | 8 张状态插画与立绘 Web 轻量派生规格 | 未补（属 Phase 3 范围） | 原图单张 `1.36–2.22 MB`，未做 WebP 派生 |

---

## P0 · 规范一致性与站点直接接入

### GAP-01 · 第五轮应用图标缺少成品组合标与更新卡片

- **现状实测**：`products/<项目名>/marks/` 下的 `horizontal-*`、`compact-*`、`stacked-*`、`endorsed-*` 以及 `products/<项目名>/cards/` 仍内嵌旧版 `04A` 图形（全部 15 个项目均如此）。目前接入第五轮图标（如 RadishUI「三层叠片」）时，前端只能手工将 `icons/{porcelain\|graphite}/icon.svg` 与 `marks/{light\|dark}/type-accent.svg` 拼装，间距、垂直基线与留白容易在各产品间漂移。
- **需补充素材**：
  - 优先为 `RadishUI`（并视需要推广至其余 14 个项目）补充基于第五轮图标的成品矢量组合标：
    - 横排完整标（浅底瓷白 + 深底石墨）
    - 横排紧凑标（用于 224 px 侧栏与窄顶栏）
    - 上下居中标（用于「关于」窗口与启动屏）
    - 联合署名标（产品 + 竖线 + 咔嗒「醒来」组织署名，对应 `06B` 场景 01）
  - 对应更新 `products/RadishUI/cards/` 独立卡片中的图标为第五轮图形。
- **验收核对**：成品 SVG 外框与留白与 `06B-试排依据.json` 的 `frames`（`normal` / `compact` / `vertical` / `joint`）一致，文字全部转曲、无外部字体依赖。

### GAP-02 · 缺少产品级 Web Favicon / PWA / OG 分享图套件

- **现状实测**：
  - `web/` 目录仅提供**组织级（咔嗒）**的全套 Web 图标（`light/` 与 `dark/` 各含 `favicon.ico`、`favicon.svg`、`favicon-16..64.png`、`apple-touch-icon.png` 180×180、`app-192.png`、`app-512.png`）。
  - `products/RadishUI/icons/` 虽有 `16`–`1024` 像素 PNG，但缺少 `.ico`、180×180 `apple-touch-icon.png`、192×192 PWA 图标及带安全区留白的 `maskable` 图标。
  - `social/card-1200x630-{light,dark}.png` 只有「萝卜智能」组织通用分享卡（约 700 KB），缺少 `RadishUI`（`ui.radishx.com`）及各产品专属的 `1200×630` OG 分享图；现有 `social/card-1200x630-*.svg` 因内嵌位图达 `3.08 MB`，不适合直接作为静态网页资源。
- **需补充素材**：
  - `products/RadishUI/web/`（后续可复用结构到其他 Web 产品）：
    - `favicon.ico`（包含 16 / 32 / 48 帧）
    - `apple-touch-icon.png`（180×180，满底圆角安全区）
    - `app-192.png`、`app-512.png` 与 `app-512-maskable.png`
  - `products/RadishUI/social/og-1200x630-light.png`（及可选 `dark`），用于 `<meta property="og:image">` 与社交卡片预览，建议压缩至 `≤ 300 KB`。
- **验收核对**：在浅色 / 深色浏览器标签页、iOS 添加到主屏幕和社交链接预览卡片中裁切无遮挡、无发糊。

### GAP-03 · 缺少单文件明暗自适应 `favicon.svg`

- **现状实测**：`web/light/favicon.svg`（1,164 B）与 `web/dark/favicon.svg`（2,157 B）均为静态拆文件，源码中均不含 `@media (prefers-color-scheme: dark)`。
- **需补充素材**：
  - 为组织（`web/favicon.svg`）及产品站点（如 `products/RadishUI/web/favicon.svg`）各补一份单文件自适应 `favicon.svg`，内部通过 `<style>` + `@media (prefers-color-scheme: dark)` 切换浅 / 深图形或描边。
- **验收核对**：单条 `<link rel="icon" type="image/svg+xml" href="/favicon.svg">` 在 Chrome / Firefox / Safari 切换系统浅深色外观时可即时切换。

---

## P1 · 前端工程质量、高对比无障碍与双语

### GAP-04 · 核心 SVG 存在全局 `id` 碰撞，无法安全同页内联

- **现状实测**：
  - 全部 15 个产品的 `icons/porcelain/icon.svg`、`porcelain/small.svg`、`graphite/icon.svg`、`graphite/small.svg` 均共享完全相同的无前缀 ID（以 RadishUI 为例，四份文件均重复使用 `glint`、`seam`、`plate`、`rim`、`tint`、`pearl`、`stack0`、`stack1`、`stack2`、`glare`、`plate-layer`、`symbol` 等 12–18 个 ID）。
  - `brand/kada/{light,dark}.svg`、`brand/sisters/{light,dark}.svg`、`web/{light,dark}/favicon.svg` 也共用 `mark`、`edge`、`bud-left`、`bud-right` 等通用 ID。
  - 在同一 HTML 文档内联多个 SVG（如视觉基础页明暗并排对照）时，浏览器按 DOM 首个匹配解析 `url(#...)`，会导致渐变和滤镜跨图标串色。
- **需补充素材 / 修复规格**：
  - 导出管线为每份 SVG 内的 `id` 和 `url(#...)` / `href="#..."` 增加按文件与变体唯一的短前缀（例如 `rdui-p-icon-*`、`rdui-g-small-*`、`kada-l-*`）。
- **验收核对**：将同一项目浅/深 × 标准/小尺寸 4 份 SVG 直接内联到同一页面，任意组合下无串色或渐变丢失。

### GAP-05 · 状态栏 SVG 混用 `currentColor` 与写死色值，且缺纯 `currentColor` 单色版

- **现状实测**：
  - 全部 15 个产品的 30 份 `icons/status/on-{light,dark}.svg` 中，有 **14 份（涉及 7 个产品：`RadishAxiom`、`RadishForge`、`RadishLink`、`RadishMind`、`RadishNexus`、`RadishRoot`、`RadishUI`）**同时混用了硬编码 hex 与 `currentColor`。
  - 以 `products/RadishUI/icons/status/on-light.svg` 为例：`<g fill="#181922">` 写死了顶层菱形填充色，而下方两条折线使用 `stroke="currentColor"`。一旦宿主通过 CSS `color` 换色，或在 Windows 强制颜色模式（`forced-colors: active`）下覆盖系统前景色，图形会出现上下两截不同色。
  - 咔嗒图形（`brand/kada/{black,white}.svg`）、组织署名（`brand/signatures/{black,white}/*`）与产品标准字（`products/*/marks/{black,white}/type-mono.svg`）均写死 `#000` / `#fff`，缺少 `currentColor` 单色版。
- **需补充素材 / 修复规格**：
  - 修正上述 7 个产品共 14 份 `icons/status/on-{light,dark}.svg`，使填充与描边统一消费 `currentColor`（根节点可保留默认 `color` 回退）；
  - 补充一套纯 `currentColor` 单色矢量稿（至少覆盖 `brand/kada/mono.svg`、常用组织署名 `mono` 与 `RadishUI` 产品标准字 `type-current.svg`），用于强制颜色模式与单色徽标位。
- **验收核对**：在 `forced-colors: active` 和任意自定义 CSS `color` 下，整枚图标/字标颜色统一变化，无局部残留原色。

### GAP-06 · 英文 / 国际化衍生素材与 SVG 无障碍语义头不完整

- **现状实测**：
  - `brand/signatures/*/slogan.svg` 与 `tagline.svg` 仅有中文标语「把好奇心，做成作品。」，缺少英文标语版本（现有 `english.svg` 不含标语）；`social/card-1200x630-*`、`banners/` 与 `brand/introductions/` 均无英文版。
  - 多份定稿 SVG 内嵌了带内部命名后缀的中文 `<title>` 与 `aria-label`（例如 `RadishUI-标准字-浅底-词尾分色`、`萝卜智能 · 横排英文 · 浅底`）。当英文界面直接内联或以无覆盖方式引用时，读屏器会播报中文和内部文件分类后缀。
- **需补充素材 / 修复规格**：
  - 若组织确定官方英文标语，补充 `brand/signatures/{light,dark}/slogan-en.svg`（及对应 `tagline-en.svg`）；
  - 清理 SVG 内部 `<title>` / `aria-label` 中的内部规格后缀（如 `-浅底-词尾分色`），或提供不含内嵌 `<title>` 的纯图形交付版本，由消费页面按当前语言通过外层 `alt` / `aria-label` 提供可访问名称。
- **验收核对**：英文版 `english.svg` 与英文模式页面在读屏器中不出现中文后缀或重复播报。

---

## P2 · 动效工程化与 Web 轻量插画（面向 Phase 2–3）

### GAP-07 · `07` 家族动效缺少前端可控播放的工程格式

- **现状实测**：
  - `characters/kada/visor/` 下 6 种表情（`01-打盹`、`02-醒来`、`03-找找`、`04-眨眼`、`05-完成`、`06-喜欢`）共 48 份文件全部为低分辨率位图 `.gif` 与单帧 `.png`（`64×32`、`128×64`）。
  - `07` 动效规范明确要求“一次互动播放一段、结束停在代表帧、开启减少动态效果时直接显示代表帧”，但 GIF 无法由前端脚本可靠控制单次播放与精准停帧，在高分屏上放大也易锯齿或模糊。
  - `brand/sisters/{light,dark}.svg` 仅为碰叶后的静态最终形态，缺少按「左叶 / 右叶 / 白萝卜 / 胡萝卜」独立分组且标注旋转锚点的动效分层原件。
- **需补充素材**：
  - 咔嗒 6 态面罩表情：提供以下任一工程可控格式（按前端友好度排序）：
    1. 矢量 SVG 帧集 + 帧时长 JSON，或
    2. 水平 PNG/SVG Sprite Sheet + 帧元数据 JSON（帧数、帧率、代表帧索引），或
    3. Lottie JSON（附 6 态静态代表帧 SVG 用于 `prefers-reduced-motion`）；
  - 姐妹碰叶欢迎动效：提供带语义分组 ID 与变换原点的分层 SVG（或单次播放 Lottie JSON + 静态最终帧 SVG）。
- **验收核对**：组件可在任意交互时机触发单次播放并停在指定代表帧；开启 `prefers-reduced-motion: reduce` 时零动画直接呈现代表帧。

### GAP-08 · 8 张状态插画与角色立绘缺少 Web 轻量派生包

- **现状实测**：
  - `characters/sisters/states/` 下 8 张页面级功能插画（欢迎、暂无内容、404、操作成功、加载中、搜索无结果、网络断开、系统维护）分辨率均为 `1122×1402` 或 `1402×1122`，单张 `1.36–2.11 MB`，合计 `13.9 MB`；
  - `characters/sisters/portraits/` 中双人立绘单张 `1.60–2.22 MB`。
  - 直接原样入仓会显著拖慢页面首屏与仓库拉取；若由各产品仓自行裁切压缩，则容易出现透明边距不一、缩放比例失调和画质参差。
- **需补充素材**：
  - 在素材库新增 Web 轻量派生目录（例如 `characters/sisters/states/web/` 与 `portraits/web/`），统一透明安全边距与基线对齐，提供两档宽度（如 `480w` 与 `720w`）的 `WebP`（及压缩 `PNG` 回退），目标单张体积控制在 `40–120 KB`。
- **验收核对**：8 张状态插画在同一 `Empty` 容器中高度视觉对齐、无裁边、无明显色带与锯齿，8 张 WebP 总计控制在 `1 MB` 以内。

---

## 建议补充顺序

1. **第一批（最直接服务站点上线与全系规范）**：先补 `GAP-02`（至少 `RadishUI` 的 Web Favicon + OG 分享图）、`GAP-03`（自适应 `favicon.svg`）与 `GAP-01`（先补 `RadishUI` 第五轮成品组合标）。
2. **第二批（服务内联组件与高对比/双语打磨）**：统一通过导出脚本批量修齐 `GAP-04`（唯一 ID 前缀）、`GAP-05`（14 份 `status/*.svg` 与 `currentColor` 单色版）和 `GAP-06`（清理 SVG 内部中文后缀、按需补英文标语）。
3. **第三批（启动 Phase 2–3 前补齐）**：在需要接入动效或状态插画前，按需补齐 `GAP-07` 与 `GAP-08`。
