# RadishX 采用 RadishUI 重构计划（草案）

状态：Phase 0 已在 RadishUI 本仓完成并验证（2026-12-19，萝卜SAMA 已确认 **方案 A + 路径 2A + 3A**）；等待萝卜SAMA 确认包交付方式（含 Vercel 私有包凭据策略）及 RadishX Phase 1 跨仓授权。
主要归属：[E：展示、页面范例与产品采用](../planning/topics.md#examples)（协同 [F：视觉基础](../planning/topics.md#foundations)、[C：跨平台通用组件](../planning/topics.md#components)、[G：工程协作与交付](../planning/topics.md#engineering)）。
两仓分工：本文负责共享包输入、跨仓边界、RadishUI 侧前置增强与分阶段重构路线；RadishX 侧具体页面实施记录与上线验收继续归口 RadishX `docs/features/radishui-pilot.md`，不在两仓重复维护两份执行清单。

## 1. 背景与现状盘点（只读事实）

2026-12-19 对本地 `RadishX` 仓库做只读源码核对，结论如下：

- **技术栈完全对齐**：RadishX 使用 `react@^19.2.7`、`vite@^8.0.16`、`typescript@^6.0.3` 与静态站点交付（17 条正式路由：首页 `/`、14 个产品详情页、`/mascot`、`/about` 及 404），与 RadishUI 支持矩阵（React 19 · ESM · TypeScript · CSS）无版本冲突。
- **当前共享包停留在旧试点**：`package.json` 仍通过 `file:vendor/radish-ui/radish-ui-*-26.11.1.tgz` 固定旧包名 `@radish-ui/react` / `@radish-ui/tokens`，且仅在 `/about` 通过 `RadishUIEntry.tsx` 懒加载 `Button` + `Dialog`。
- **Token 处于双重覆盖态**：`src/main.tsx` 先引入 `@radish-ui/tokens/tokens.css`，紧接着用 184 行的 `src/styles/family-ui-tokens.css`（已过期的 `family-ui v26.7.3` 暖纸 `#f4efe6` + 灰玉 `#5d6c57` 副本）覆写同名 `--rd-*`，再由 `src/styles/tokens.css` 映射为 `--rx-*` 与站点特有变量（`--rx-brand-stage`、`--rx-font-heading`、`--rx-space-page-x`、`--rx-content-max` 等）。
- **页面与控件存在明显重复实现与可访问性缺口**：
  - **三套手写按钮样式**：`global.css` `.button`、`home-v2.css` `.home2-button`、`project-v2.css` `.project2-action` 各自重复定义圆角、高度、过渡与悬停态。
  - **手写主题段控**：`ThemeToggle.tsx` 手写 `role="group"` 与 3 个内联 SVG（而 `lucide-react` 已随共享包安装）。
  - **手写移动导航面板**：`SiteHeader.tsx` 通过 `menuOpen` + `hidden` div + 手动 `Escape` / `pointerdown` 监听实现，缺少焦点陷阱、滚动锁与关闭回焦。
  - **手写精选切换 Tablist**：`HomeHero.tsx` 用约 50 行手写 `role="tablist"`、`ArrowLeft/Right/Home/End` 与焦点管理。
  - **散落状态与标签**：本地 `StatusChip.tsx`（`neutral / brand / success / warning / ink`）与多处页面级 `.about2-repo__status`、`.project2-chips` 并存。
  - **可顺带收口的存量质量项**（见 RadishX `docs/features/site-quality-and-public-content.md`）：**Q01**（`metadata.ts` 硬覆盖浅色 `theme-color`）、**Q03**（`App.tsx` hash 命中后跳过焦点管理）、**Q05**（muted 小字对比度不足 4.5:1）、**Q06**（QQ 联系入口指向无号码参数的 `https://qm.qq.com/`）。

## 2. 边界原则：什么迁入 RadishUI，什么留在 RadishX

遵循 RadishUI [项目边界](../../AGENTS.md#项目与实现边界) 与 [整体规划](../planning/roadmap.md#目标与非目标)，**坚决不把官网品牌视觉或业务语义反向塞入通用组件库**：

| 归属 | 范围 |
| --- | --- |
| **迁移到 RadishUI 消费** | 语义 Token 底座、`Button` / `IconButton`、`Dialog`、`Drawer`、`ToggleGroup`、`Tabs` / `TabsList` / `TabsContent`、`StatusBadge`、`Tag`、`Card`、`DescriptionList`（按需）、`Empty`、`Toast`、`lucide-react` 通用图标 |
| **保留在 RadishX 产品/品牌层** | 官网编辑式版式与品牌展示层（超大 `clamp()` 标题字阶、`1312px` 版心、`--rx-brand-stage` 萝小白深色展台、深墨页脚 `--rx-bg-ink`、衬线展示字体栈 `--rx-font-serif`）；14 个产品的领域展面组件（`ProjectArtwork.tsx`、`ProjectHeroArt.tsx`）；萝小白立绘 / 表情画廊 / 公众号二维码等品牌素材；客户端路由（`routes.ts`、`RouteLink.tsx`）、SEO `metadata.ts` 与项目内容数据（`data/*`） |

## 3. 前置决策（2026-12-19 已由萝卜SAMA 确认：方案 A + 路径 2A + 3A）

以下三项已于 2026-12-19 经萝卜SAMA 确认全部按推荐方案执行：

### 决策 1 · 视觉色板方向（已确认：方案 A）

- **方案 A（推荐 · 家族视觉统一）**：删除 `family-ui-tokens.css` 过期副本，以 RadishUI 青玉 / 雾蓝语义色板（浅底 `#F4F8F6` / 表面 `#FFFFFF` / 品牌 `#3F7A63` / 操作 `#3E6C8E`；暗底 `#181F20` / 表面 `#202A2B` / 品牌 `#93D2B5`）作为全站语义底座；RadishX 仅保留极薄 Brand 展示层（深墨页脚、萝小白深色展台、14 项目领域 tone 色）。
  - 收益：彻底消灭两套 `--rd-*` 分叉，家族官网与 RadishUI 视觉真正统一，并天然解决 Q05 小字对比度问题。
  - 代价：官网气质由「暖宣纸 + 灰玉」转向「清爽青玉 + 现代中性」，需要一轮官网视觉重新确认。
- **方案 B（保守 · 保留暖纸品牌面，仅迁组件与结构 token）**：保留 RadishX 暖纸 `#f4efe6` + 灰玉 `#5d6c57` 视觉基调，将 `family-ui-tokens.css` 精简为只覆写色彩变量的薄 Brand Profile 覆盖层，控件尺度、圆角、阴影、状态、焦点环与交互全部消费 RadishUI。
  - 收益：官网视觉几乎零突变，风险最低。
  - 代价：仍需长期维护一套暖色语义覆盖层并逐项复核明暗对比度。

### 决策 2 · 共享包版本与 RadishUI 侧两项轻量增强（已确认：路径 2A）

只读核对 `packages/react/src/` 发现两处真实消费痛点，且目前 GitHub Packages 已发的 `26.12.1` 尚未包含 F-03 R1–R7 视觉精修：

1. **`Button` 缺少 `asChild`**：RadishX 约 90% 的主/次按钮是 `<RouteLink>` 或 `<a href>` 链接按钮。`Card` 已使用包内 `radix-ui` `Slot.Slot` 支持 `asChild`，而 `Button` 暂不支持（目前连本站 `OverviewPage` 也只能手写 `className="rd-button ..."`）。
2. **`ToggleGroupItem` 缺少独立 `ariaLabel` / `title`**：RadishX 的 `ThemeToggle` 为纯图标三段切换，虽然可通过 `label` 传入 `<span className="sr-only">` 绕行，但补充可选 `ariaLabel` / `title` 会让纯图标段控契约更完整。

对应两条路径二选一：

- **路径 2A（推荐 · 先沉淀后消费）**：Phase 0 先在 RadishUI `dev` 补齐 `Button` `asChild`（不破坏现有 API，并同步 API 生成、文档与交互断言；视需要同步补 `ToggleGroupItem` 可选 `ariaLabel` / `title`），再通过经授权的受控包交付方式让 RadishX 一步吃上 **F-03 精修 + `Button asChild`**。
- **路径 2B（零上游改动 · 直接消费 `26.12.1`）**：不改 RadishUI 源码、不发新版本，RadishX 直接迁到已发布的 `26.12.1`；链接按钮沿用 `rd-button` 类名，图标段控使用 `sr-only` 文案，待后续版本再统一收口。

### 决策 3 · 字体加载策略（已确认：选项 3A）

- **选项 3A（默认推荐 · 保持轻量系统回退）**：沿用 RadishUI `--rd-font-sans` / `--rd-font-mono` 栈但不额外安装 `@fontsource-variable/*` 字体包，保持官网首包轻量、无新增依赖。
- **选项 3B（全栈字体一致）**：在 RadishX 引入 `@fontsource-variable/inter` 与 `@fontsource-variable/jetbrains-mono` 与 RadishUI 展示站保持字体渲染逐像素一致（需评估字体文件体积并单独确认依赖新增）。

## 4. 逐模块与逐页面映射矩阵

| RadishX 现状位置 | 目标 RadishUI 能力 | 迁移与清理动作 |
| --- | --- | --- |
| `package.json` + `vendor/radish-ui/*.tgz` | `@radishintelligence/radish-ui-tokens` + `@radishintelligence/radish-ui-react` | 移除 vendored tarball 与旧 `@radish-ui/*` 包名 |
| `src/styles/family-ui-tokens.css` + `tokens.css` + `theme.ts` + `index.html` | `@radishintelligence/radish-ui-tokens/tokens.css` | 按决策 1 删除或收敛过期 v26.7.3 副本；同步 `theme.ts` / `index.html` 主题底色；修 **Q01**（移除 `metadata.ts` 硬覆盖 `theme-color`） |
| `src/components/ui/ThemeToggle.tsx` | `ToggleGroup`（`type="single"`）+ `lucide-react`（`Monitor` / `Sun` / `Moon`） | 删除 3 个手写内联 SVG 与 `.theme-seg` 样式 |
| `src/components/layout/SiteHeader.tsx`（移动菜单） | `Drawer` + `IconButton` + `lucide-react`（`Menu` / `X`） | 替换手写 `hidden` 面板与外点/Escape 监听，获得 Radix 焦点陷阱、滚动锁与关闭回焦 |
| `.button` / `.home2-button` / `.project2-action` | `Button`（优先 `asChild`，或 `.rd-button` 类） | 合并三套重复按钮样式；仅保留深色展台反白按钮（`HomeMascot`）这一处品牌变体 |
| `src/components/ui/StatusChip.tsx` + 各页状态/标签 | `StatusBadge` + `Tag` | 退役 `StatusChip.tsx`；状态映射为 `neutral / info / success / warning / danger`，特性词统一用 `Tag` |
| `src/components/home/HomeHero.tsx`（精选切换） | `Tabs` + `TabsList` + `TabsContent` | 移除 50 行手写 `role="tablist"` 与方向键/Home/End 焦点管理；保留 `FeaturedArt` 展面 |
| `src/components/home/HomeCollection.tsx` | `Card`（`asChild`）+ `StatusBadge` + `Tag` | 统一卡片表面、圆角与暗色边界；保留 `CollectionArt` 与编辑式跨列栅格 |
| `src/pages/ProjectPage.tsx` | `Button` + `Tag` + `StatusBadge` + `Card`（可选 `DescriptionList`） | 替换动作区、标签、状态与相关项目卡；保留 `ProjectHeroArt` 与四段内容结构；复核并修 **Q03**（hash 焦点） |
| `src/pages/AboutPage.tsx` + `RadishUIEntry.tsx` | `Button` + `Dialog` + `Card` + `StatusBadge` + `Toast` | 升级至正式包并去掉仅面向旧 tarball 的临时降级补丁；仓库列表/域名卡接入 `Card`；顺带修 **Q06**（QQ 联系改复制号码 + `Toast` 反馈） |
| `src/pages/MascotPage.tsx` | `Card` + `StatusBadge` | 替换 `StatusChip` 及形态/画廊/表情/边界卡片外壳；完整保留 `--rx-brand-stage`、图片资产与展示边界文案 |
| `src/pages/NotFoundPage.tsx` | `Empty` + `Button` | 统一 404 空态与返回首页按钮 |

## 5. 分阶段实施路线图

每个阶段均建立在独立提交 / 主题分支上，具备清晰验收门槛，可逐段审阅、随时止损回滚：

| 阶段 | 仓库 | 核心交付 | 阶段出口与验收 |
| --- | --- | --- | --- |
| **Phase 0 · 前置决策与上游准备** | RadishUI | **已完成（2026-12-19）**：确认决策 1–3（方案 A + 路径 2A + 3A）；实现 `Button` `asChild` 与 `ToggleGroupItem` `ariaLabel`/`title`，`OverviewPage` 接入 `<Button asChild>`，补齐 API/高亮/双语 `llms` 产物、单测与第 38 项交互断言 | `npm run build`、`npm run pack:verify`（react 21 文件 / tokens 5 文件）、Playwright 38/38 通过；待确认交付包方式后进入 Phase 1 |
| **Phase 1 · 依赖迁移与 Token 收口** | RadishX | 移除 `vendor/radish-ui/*.tgz`，接入 `@radishintelligence/radish-ui-*`；按决策 1 重构 `main.tsx` / `tokens.css` / `theme.ts` / `index.html`；升级 `RadishUIEntry`；修 **Q01**；核实本地与 Vercel 构建的私有包读取方案 | 干净安装、`npm run build`、`npm run check:local-release` 通过；记录首包/chunk 变化与实测回滚基线；明暗直达与切页 `theme-color` 无竞争 |
| **Phase 2 · 全站壳层与基础控件重构** | RadishX | 重构 `ThemeToggle`（`ToggleGroup` + `lucide-react`）、`SiteHeader` 移动导航（`Drawer` + `IconButton`）、收口三套按钮样式、退役 `StatusChip`、`NotFoundPage` 迁至 `Empty` | 桌面/移动导航、主题切换、Drawer 焦点陷阱与回焦、404 均通过 1440 / 390 / 320 明暗与键盘验证 |
| **Phase 3 · 首页与 14 个项目详情页重构** | RadishX | `HomeHero` 精选接入 `Tabs`；`HomeCollection` 与 `ProjectPage` 接入 `Card` / `Button` / `StatusBadge` / `Tag`；修 **Q03**（跨页/同页 hash 锚点焦点） | 首页 4 精选键盘/指针切换、14 条产品页路由渲染正常、零横向溢出，领域展面 `ProjectArtwork` / `ProjectHeroArt` 视觉无回归 |
| **Phase 4 · About 与 Mascot 页面重构** | RadishX | `AboutPage` 仓库卡/域名卡/入口卡统一并修 **Q06**（QQ 号复制 + `Toast`）；`MascotPage` 卡片与徽标接入 `Card` / `StatusBadge` | About Dialog / Toast / 联系方式可用；Mascot 立绘舞台、10 表情与使用边界完整保留且明暗可读 |
| **Phase 5 · 样式清理、全量验收与签收** | RadishX + RadishUI | 清理废弃 CSS 与死代码；按 **Q05** 复核明暗文字对比度 ≥ 4.5:1；执行 Chrome + Safari + Firefox 跨端与 17 条路由 + 404 验收、实际回滚演练；交萝卜SAMA 视觉与采用收益复审后同步两仓文档 | 技术、视觉、产品采用收益三项分别签收；形成真实迁移耗时、删除本地代码量、首包变化与遗留例外报告 |

## 6. 关键风险与前置约束

1. **受限 GitHub Packages 与 Vercel 部署鉴权（高优先级）**：RadishX 的 `master` 已接入 Vercel 自动生产部署。若由 `vendor/*.tgz` 切换到受限 `@radishintelligence/*` GitHub Packages，**必须在 Phase 1 前确认本地开发环境与 Vercel 项目均已配置具备 `read:packages` 权限的 `.npmrc` / 环境变量**，否则合入后生产构建会出现 401 安装失败。若暂不想在 Vercel 维护私有 token，Phase 1 可先评估「公开只读发行」或「继续采用新版本受控产物方案」再定。
2. **首包体积与 CSS 作用域变化**：当前 `RadishUIEntry` 样式仅在 `/about` 懒加载；全站接入 `Button` / `ToggleGroup` / `Drawer` / `Tabs` 后，`@radishintelligence/radish-ui-react/styles.css` 与对应 Radix 原语将进入主入口。Phase 1 与 Phase 2 必须对比 `master` 基线（96.2 kB gzip）实测增量，防止引入非必要重型组件（如把仅在 `/about` 用的 `Dialog` 仍保持按需使用或确保 tree-shaking 有效）。
3. **全局样式碰撞排查**：RadishX `global.css` 对裸标签 `h1/h2/h3/p/button/a` 与 `:focus-visible` 定义了全局规则；引入 `@radishintelligence/radish-ui-react/styles.css` 时须核对层叠顺序与选择器优先级，避免压坏 `Dialog` / `Drawer` / `Tabs` / `Button` 的焦点环、字号与行高。
4. **分阶段回滚保障**：RadishX 侧在独立分支按 Phase 递进，保留 `master` 稳定基线；Phase 1 仍须按既定规范执行一次干净 worktree 回滚验证。未获萝卜SAMA 明确授权前，不推送、不合并 `master`、不触发线上部署。
