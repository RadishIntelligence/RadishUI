---
maintenance: normative
---

# 版本策略

状态：已确认（2026-11-08，所有者决定）
适用于根 workspace、共享包、展示站与 Git tag / Release。家族产品独立维护版本。

## 规则

- 采用家族日历版本 `vYY.M.RELEASE`，与 family、RadishFlow、RadishInk 一致。
- `YY` 为两位年份，`M` 为月份 `1–12` 不补零，`RELEASE` 为当月发版序号，从 `1` 起、不补零、跨月重置。
- 首个内部版本为 `v26.11.1`。正式发行事实按下方发行记录追溯。
- `package.json` 的版本号不带 `v`，如 `26.12.3`。文档、tag 与 Release 使用带 `v` 的标识。
- 所有 workspace 包固定同一版本：根、`@radishintelligence/radish-ui-react`、`@radishintelligence/radish-ui-tokens`、`@radishintelligence/radish-ui-docs`。
- Git tag 使用 `v26.12.3-dev` / `-test` / `-release`；构建扩展 `v26.12.3.DDXX` 只用于 tag / 构建标识，不写入 npm version。
- 根 workspace 和展示站保持 `private: true`。React 与 tokens 双包通过受限 GitHub Packages 发行。工作区版本、文档通道、registry 的 dist-tag 与已发布 Release 分别核实。
- 版本号用于识别发布，不替代 API / token 的兼容性承诺；破坏性变更仍按[设计系统契约](design-system.md)记录迁移。
- family `v26.7.3` 是设计来源版本，不是 RadishUI 的包版本。

## 格式映射

| 场景 | 格式 | 示例 |
| --- | --- | --- |
| 文档 / Release / Git tag | `vYY.M.RELEASE` | `v26.12.1` |
| npm `version` | `YY.M.RELEASE` | `26.12.1` |
| 预发布 tag | `vYY.M.RELEASE-dev` 或 `-test` | `v26.12.1-dev` |
| 构建扩展 tag | `vYY.M.RELEASE.DDXX` 加轨道后缀 | `v26.12.1.2001-release` |

仓库只接受三段纯数字 npm 版本。四段扩展只用于 tag 或构建标识，`-release` 为 tag 轨道。npm 预发布语义由发行任务单独确认。

## 升级与校验

- 修改版本时同步根 `package.json`、各包 `package.json` 与 `package-lock.json`。
- `npm run check:repo` 校验版本符合日历格式、各包一致、lockfile 同步；任一不一致即失败。
- 展示站和双语机器说明反映工作区最新内容。双语说明将根清单的工作区版本与[最近确认发行](../../apps/docs/src/site-version.ts)分列。候选提版时保留上一次确认的版本、tag 与 Release 链接。双包和 GitHub Release 验收后按[发行手册](../features/release.md#消费验收与发行记录)更新并复验。文档历史快照的启动条件与评估结果统一见[版本化文档决议](../features/versioned-docs.md)。
- [站点变更记录](../../apps/docs/src/changelog.ts)按日期登记组件与展示站的变化。版本同步、构建和站点上线均不能单独证明包已发行。
- 不为普通开发提交创建 tag；tag / Release 只在发行任务中创建，并另行授权。
- `dev` → `master` 的晋级只在发版或所有者主动要求时执行；日常开发不频繁合并主线，发版任务中再确认推送、PR 检查与部署的范围。
- 正式发行须按[根 LICENSE](../../LICENSE)取得相应授权，并完成构建与类型导出、支持矩阵、回滚和发布门禁。首版 `26.12.1` 于 2026-12-02 发布（`v26.12.1-release`），第二版 `26.12.2` 于 2026-12-26 发布（`v26.12.2-release`），当前版本 `26.12.3` 于 2026-12-31 发布（`v26.12.3-release`）。发布工作流 `.github/workflows/release.yml` 由手动触发，`npm-release` Environment 由所有者审批，发布使用 `GITHUB_TOKEN` 的 `packages: write`。后续调度、包发布、tag 和 Release 仍需所有者授权。[发行手册](../features/release.md) · [26.12.3 发行说明](https://github.com/RadishIntelligence/RadishUI/releases/tag/v26.12.3-release)
