# 展示站部署

主要归属：[G：工程协作与交付](../planning/topics.md#engineering)，子专题 G-02，协同 E-01 / E-02 展示范例。Vercel 工程预览部署已完成；当前配置和日期化验收来源在本文，不代表本地未推送实现与文档已上线，也不代表组件包正式发布。

2026-11-04：三代表页与共享 React 组件已在本地 `f1c2eef` 保存，见 [E-02](../features/workbench-preview.md)。本日没有推送、远端 PR / 合并、生产部署、域名或托管变更；下文保留此前部署快照。未来获准晋级 `master` 时仍需核对实际 CI / 预览、生产站点及 `dev` 回流，主线合并会触发既有自动部署。

## 配置

- 仓库：`RadishIntelligence/RadishUI`，公开。
- 托管：现有 Hobby 空间 [DaBaiLuoBo / radish](https://vercel.com/dabailuobo/radish)。
- 首选公开地址 / canonical：`https://ui.radishx.com/`。
- Git 仓库根目录：`./`，保持根 workspace 可见。
- 框架：Vite。
- Node.js：24.x。
- 安装：`npm ci`；构建：`npm run build`；输出：`apps/docs/dist`。
- 生产分支：`master`；`dev` 留作日常开发与预览。
- 配置来源：根 `vercel.json` 与 `package.json`，当前没有运行时环境变量或后端需求。

## 2026-11-02 自定义域名与名称同步

所有者已将 Vercel scope slug 改为 `dabailuobo`、显示名改为 `DaBaiLuoBo`，项目名改为 `radish`，并绑定 `ui.radishx.com`。本批同步 README、当前规划与 HTML canonical / Open Graph URL；不重建项目，不修改 GitHub 仓库、分支、托管配置或 DNS。

真实 Chrome 已在新域名显示 RadishUI 页面；本机命令行请求返回 Cloudflare 403。默认地址 `https://radishui.vercel.app/` 独立请求仍为 200，可保留用于辅助核查；本批不假定旧地址已自动跳转。当前域名与最初的默认域名分别记录，不改写下方历史快照。

## 首次部署状态

2026-11-02：所有者安装 GitHub 组织 Vercel App 并完成账户二次验证后，首次生产部署成功。

| 项目 | 首次验收快照 |
| --- | --- |
| Vercel 归属 | `laugh0608's projects`，Hobby |
| 项目 | `radishui` |
| 生产分支 | `master` |
| 首次源码提交 | `d85832cbbe13c273fe7ce603adb2f89135142532` |
| 状态 / 首次耗时 | Ready / 9 秒 |
| 公开地址 | [radishui.vercel.app](https://radishui.vercel.app/) |
| 首次部署记录 | [Vercel deployment](https://vercel.com/laugh0608s-projects/radishui/2xQgxMYkdcq2ZYmnWGQAAspa87Nu) |

GitHub 对该源码提交的 Vercel 状态为 `success`。独立 HTTP 检查页面、JS 与 CSS 均为 200，浏览器确认实际渲染与本地预览一致。

本次结果证明这个公开组织仓库在当前账户的部署路径可用，不概括其他仓库、用途或未来套餐资格。首次验收记录固定指向上述提交，不将其冒充所有未来提交的验证。

不修改 RadishX 原项目、套餐或 DNS；未计划购买 Pro 或启用试用。首次验证使用 Vercel 提供的默认域名。

## GitHub Pages 备选

仅当 Vercel 条件不满足时启用。已有 `github-pages` 构建模式用于项目子路径：

```bash
npm run check
npm run build --workspace @radishintelligence/radish-ui-docs -- --mode github-pages
```

该模式使用 `/RadishUI/` 作为资源基路径。自定义域名时应改用根路径。当前未配置 Pages 发布工作流，也未启用 Pages 服务；备选说明不代表已部署。

## 2026-11-03 治理主线部署

治理 [PR #3](https://github.com/RadishIntelligence/RadishUI/pull/3) 正常 merge commit 合入 `master`，合并提交为 `9b43c70ec891545a8e56bc80e59b7715b6f0a156`，随后已快进回流并推送 `dev`。GitHub 的 Vercel 状态为 success / Deployment has completed，[生产部署记录](https://vercel.com/dabailuobo/radish/2YrQ65x2inhZwGiiCTTmA89EGL4N)。

这是该提交的部署快照，不替代未来提交验证；本批未更改组件视觉、页面内容、运行依赖、域名、DNS 或托管侧配置，也没有新做一轮视觉批准。

## 2026-11-08 单一 Web 入口晋级

所有者将 [PR #6](https://github.com/RadishIntelligence/RadishUI/pull/6) 合入 `master`，生产源码提交为 `030ffdf7e09a0069eb8aaf7d986f27f548e246d8`，随后快进回流 `dev`。Vercel 自动部署成功，Workbench `26.11.1` 替换旧官网 `0.1.0`。[Vercel 部署记录](https://vercel.com/dabailuobo/radish/FfHVFDgACuMj6yceP2V3MiExBSdj)

公开域名的 HTML、入口 JS 和 CSS 请求均返回 200。HTML canonical 为 `https://ui.radishx.com/`，入口 JS 包含 `v26.11.1`、F-02.4 第二版标记和视觉基础、平台与接入路由。此处记录生产资源核验，交互证据见 [E-02](../features/workbench-preview.md)。组件包仍为内部版本。

## 2026-11-17 线上产物核对

对 `https://ui.radishx.com` 做产物比对：入口 CSS 包含 2026-11-15 才引入的青玉 / 雾蓝 token 值（浅色 `#3B6B8C`、深色 `#A9C9E3`），而 `809be89` 的 `packages/tokens/src/tokens.json` 中不存在这些值，说明线上内容晚于 PR #7、至少包含 PR #8 合并提交 `898aef3`。本次没有取得可引用的 Vercel 部署记录链接，准确部署提交与时间待所有者核对后补充；11-16 的 Batch E/F 与 11-17 强制颜色修订未上线。

该比对只说明线上样式产物包含该提交引入的取值，不替代部署记录、视觉复审或产品采用验收。
