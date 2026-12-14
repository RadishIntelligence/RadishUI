/** 最近正式发行的组件包版本；与根 package.json 的 version 一致，由 `test:workbench` 校验。 */
export const siteVersion = '26.12.1';

/** 最近正式发行对应的 Git tag 与 GitHub Release 链接。 */
export const latestReleaseTag = `v${siteVersion}-release`;
export const latestReleaseUrl = `https://github.com/RadishIntelligence/RadishUI/releases/tag/${latestReleaseTag}`;
