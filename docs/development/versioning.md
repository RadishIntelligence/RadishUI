# 版本策略

状态：已确认（2026-11-08，所有者决定）
适用范围：RadishUI 根 workspace、`@radishintelligence/radish-ui-*` 包、展示站，以及未来的 Git tag / Release。家族产品各自的版本仍由各产品维护，本页不替代。

## 规则

- 采用家族日历版本 `vYY.M.RELEASE`，与 family、RadishFlow、RadishInk 一致。
- `YY` 为两位年份，`M` 为月份 `1–12` 不补零，`RELEASE` 为当月发版序号，从 `1` 起、不补零、跨月重置。
- RadishUI 首个内部版本：`v26.11.1`（2026 年 11 月第 1 版）；当前发行批次：`v26.12.2`（2026 年 12 月第 2 版）。
- `package.json` 的 `version` 只写 `26.12.2`，不带 `v`；`v26.12.2` 用于文档、Git tag、Release 和展示。
- 所有 workspace 包固定同一版本：根、`@radishintelligence/radish-ui-react`、`@radishintelligence/radish-ui-tokens`、`@radishintelligence/radish-ui-docs`。
- Git tag 使用 `v26.12.2-dev` / `-test` / `-release`；构建扩展 `v26.12.2.DDXX` 只用于 tag / 构建标识，不写入 npm version。
- 根 workspace 和展示站包保留 `private: true`。`@radishintelligence/radish-ui-react` 与 `@radishintelligence/radish-ui-tokens` 已通过受限 GitHub Packages 发布 `26.12.2`，两包的 `latest` 与 `next` 均指向该版本。
- 版本号用于识别发布，不替代 API / token 的兼容性承诺；破坏性变更仍按[设计系统契约](design-system.md)记录迁移。
- family `v26.7.3` 是设计来源版本，不是 RadishUI 的包版本。

## 格式映射

| 场景 | 格式 | 示例 |
| --- | --- | --- |
| 文档 / Release / Git tag | `vYY.M.RELEASE` | `v26.12.1` |
| npm `version` | `YY.M.RELEASE` | `26.12.1` |
| 预发布 tag | `vYY.M.RELEASE-(dev|test)` | `v26.12.1-dev` |
| 构建扩展 tag | `vYY.M.RELEASE.DDXX-(dev|test|release)` | `v26.12.1.2001-release` |

npm 不接受带 `v` 的 `v26.12.1`，也不接受四段的 `26.12.1.0813`；后者只能出现在 tag 或构建标识中。`-release` 作为 tag 轨道，不默认作为 npm 预发布标签；npm 的 prerelease 语义由具体发布任务单独确认。

## 升级与校验

- 修改版本时同步根 `package.json`、各包 `package.json` 与 `package-lock.json`。
- `npm run check:repo` 校验版本符合日历格式、各包一致、lockfile 同步；任一不一致即失败。
- 站点多版本文档（版本选择、按版本区分的 API / 行为 / 示例 / 变更记录、旧版本保留与弃用提示）依赖正式发行版本与 tag；评估见[版本化文档评估](../features/versioned-docs.md)，结论为暂不实施完整版本化，先在第二次正式发行前冻结快照并采用 `next` + `latest stable` 双通道。
- 展示站 `#/changelog` 与 `apps/docs/src/changelog.ts` 维护内部版本与变更记录；`siteVersion` 与根 `package.json` 的一致性由 `test:workbench` 校验。该页只作内部预览展示，不代表已发布；条目与版本仍在发行任务中另行确认。
- 不为普通开发提交创建 tag；tag / Release 只在发行任务中创建，并另行授权。
- `dev` → `master` 的晋级只在发版或所有者主动要求时执行；日常开发不频繁合并主线，发版任务中再确认推送、PR 检查与部署的范围。
- 正式发行须按[根 LICENSE](../../LICENSE)取得相应授权，并完成构建与类型导出、支持矩阵、回滚和发布门禁。首版 `26.12.1` 于 2026-12-02 发布（`v26.12.1-release`），当前版本 `26.12.2` 于 2026-12-26 发布（`v26.12.2-release`）。发布工作流 `.github/workflows/release.yml` 由手动触发，`npm-release` Environment 由所有者审批，发布使用 `GITHUB_TOKEN` 的 `packages: write`。后续调度、包发布、tag 和 Release 仍需所有者授权。[发行手册](../features/release-readiness.md#p4c-release-gates-2026-12-02) · [26.12.2 发行说明](https://github.com/RadishIntelligence/RadishUI/releases/tag/v26.12.2-release)
