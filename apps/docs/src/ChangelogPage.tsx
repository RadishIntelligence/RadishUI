import { Card, StatusBadge, Tag } from '@radishintelligence/radish-ui-react';
import type { Translate } from './model';
import { PageHeader } from './PageHeader';
import { changelog, changelogKindLabels } from './changelog';
import { siteVersion } from './site-version';
import { componentCatalog } from './component-catalog';
import './changelog.css';

export function ChangelogPage({ t }: { t: Translate }) {
  const primitiveCount = componentCatalog.filter(entry => entry.group === 'primitives').length;
  const componentCount = componentCatalog.length - primitiveCount;
  const previewCount = componentCatalog.filter(entry => entry.status === 'preview').length;
  const stableCount = componentCatalog.length - previewCount;
  return <section className="changelog-page">
    <PageHeader title={t('变更记录', 'Changelog')} back={{ href: '#/overview', label: t('概览', 'Overview') }} />
    <p className="changelog-intro">{t('共享组件与展示站的可追溯变更。条目来自开发记录；正式版本以 Git tag 与 GitHub Release 为准。',
      'Traceable changes for shared components and the showcase. Entries come from the development records; Git tags and GitHub Releases are authoritative for released versions.')}</p>
    <Card tone="muted" padding="sm" className="changelog-version">
      <div className="changelog-version-head">
        <span>{t('当前版本', 'Current version')}</span>
        <strong>v{siteVersion}</strong>
        <StatusBadge tone="success">{t('已发布 · latest', 'Released · latest')}</StatusBadge>
      </div>
      <p>{t(`目录 ${componentCatalog.length} 个条目（${componentCount} 个组件与 ${primitiveCount} 个页面原语）：${stableCount} 个内部稳定，${previewCount} 个预览（仅有组件页示例）；React 19 组件包已通过受限 GitHub Packages 发布 ${siteVersion}（latest）。`,
        `The catalog has ${componentCatalog.length} entries (${componentCount} components and ${primitiveCount} page primitives): ${stableCount} internally stable and ${previewCount} preview (component-page examples only); the React 19 package is published as ${siteVersion} (latest) on restricted GitHub Packages.`)}</p>
    </Card>
    <ol className="changelog-list">
      {changelog.map(entry => <li key={`${entry.date}-${entry.title.en}`}>
        <Card padding="md" className="changelog-entry">
          <div className="changelog-entry-head">
            <time dateTime={entry.date}>{entry.date}</time>
            <Tag>{t(changelogKindLabels[entry.kind].zh, changelogKindLabels[entry.kind].en)}</Tag>
          </div>
          <h2>{t(entry.title.zh, entry.title.en)}</h2>
          <ul className="changelog-items">
            {entry.items.map(item => <li key={item.zh}>{item.href ? <a className="text-link" href={item.href}>{t(item.zh, item.en)}</a> : t(item.zh, item.en)}</li>)}
          </ul>
        </Card>
      </li>)}
    </ol>
    <p className="changelog-note">{t(`版本格式遵循家族日历版本 vYY.M.RELEASE。当前 ${siteVersion} 已通过受限 GitHub Packages 发布，Git tag 为 v${siteVersion}-release；兼容性承诺仍按设计系统契约记录。`,
      `Versions follow the family calendar format vYY.M.RELEASE. The current ${siteVersion} is published on restricted GitHub Packages, tagged v${siteVersion}-release; compatibility promises still follow the design system contract.`)}</p>
  </section>;
}
