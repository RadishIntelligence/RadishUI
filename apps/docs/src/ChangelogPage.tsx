import { useRef, useState } from 'react';
import {
  Card, Pagination, StatusBadge, Tag, Timeline, TypographyParagraph,
  type BadgeTone, type TimelineItem,
} from '@radishintelligence/radish-ui-react';
import type { Translate } from './model';
import { PageHeader } from './PageHeader';
import { changelog, changelogKindLabels, type ChangelogKind } from './changelog';
import { latestReleaseTag, latestReleaseUrl, siteVersion } from './site-version';
import { componentCatalog } from './component-catalog';
import './changelog.css';

const kindTone: Record<ChangelogKind, BadgeTone> = {
  components: 'accent',
  site: 'info',
  engineering: 'success',
  verification: 'warning',
};

const PAGE_SIZE_OPTIONS = [5, 10, 20] as const;

export function ChangelogPage({ t }: { t: Translate }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(5);
  const timelineAnchorRef = useRef<HTMLDivElement>(null);

  const primitiveCount = componentCatalog.filter(entry => entry.group === 'primitives').length;
  const componentCount = componentCatalog.length - primitiveCount;
  const previewCount = componentCatalog.filter(entry => entry.status === 'preview').length;
  const stableCount = componentCatalog.length - previewCount;

  const totalPages = Math.max(1, Math.ceil(changelog.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;
  const visibleEntries = changelog.slice(start, start + pageSize);

  const scrollTimelineIntoView = () => {
    const anchor = timelineAnchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    if (rect.top < 0) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      anchor.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    scrollTimelineIntoView();
  };

  const handlePageSizeChange = (nextSize: number) => {
    setPageSize(nextSize);
    setPage(1);
    scrollTimelineIntoView();
  };

  const timelineItems: TimelineItem[] = visibleEntries.map(entry => ({
    tone: kindTone[entry.kind],
    time: <div className="changelog-entry-head">
      <time dateTime={entry.date}>{entry.date}</time>
      <Tag>{t(changelogKindLabels[entry.kind].zh, changelogKindLabels[entry.kind].en)}</Tag>
    </div>,
    title: <span className="sr-only">{t(entry.title.zh, entry.title.en)}</span>,
    description: <Card padding="md" className="changelog-entry">
      <div className="changelog-entry-meta">
        <time className="sr-only" dateTime={entry.date}>{entry.date}</time>
        <h2>{t(entry.title.zh, entry.title.en)}</h2>
      </div>
      <ul className="changelog-items">
        {entry.items.map(item => <li key={item.zh}>
          {item.href
            ? <a className="text-link" href={item.href}>{t(item.zh, item.en)}</a>
            : t(item.zh, item.en)}
        </li>)}
      </ul>
    </Card>,
  }));

  return <section className="changelog-page">
    <PageHeader title={t('变更记录', 'Changelog')} back={{ href: '#/overview', label: t('概览', 'Overview') }} />
    <Card tone="muted" padding="sm" className="changelog-version">
      <div className="changelog-version-head">
        <span>{t('当前站点', 'Current site')}</span>
        <strong>{t('工作区最新 / next', 'Workspace latest / next')}</strong>
        <StatusBadge tone="info">
          {t(`最近发行 · v${siteVersion}`, `Latest release · v${siteVersion}`)}
        </StatusBadge>
      </div>
      <p>
        {t(
          '展示站直接渲染当前工作区源码（工作区最新 / next，可能领先于最近稳定包）；'
          + `目录 ${componentCatalog.length} 个条目（${componentCount} 个组件与 ${primitiveCount} 个页面原语）：`
          + `${stableCount} 个内部稳定，${previewCount} 个预览（仅有组件页示例）。`
          + `React 19 组件包与 tokens 已通过受限 GitHub Packages 发布 ${siteVersion}（latest），稳定发行说明见 `,
          'This showcase renders the current workspace source (Workspace latest / next, which may be ahead of '
          + `the latest stable package). The catalog has ${componentCatalog.length} entries `
          + `(${componentCount} components and ${primitiveCount} page primitives): ${stableCount} internally stable `
          + `and ${previewCount} preview (component-page examples only). The React 19 and tokens packages are `
          + `published as ${siteVersion} (latest) on restricted GitHub Packages; see `,
        )}
        <a className="text-link" href={latestReleaseUrl}>{latestReleaseTag} ↗</a>
        {t('。', '.')}
      </p>
    </Card>
    <div className="changelog-timeline-wrap" ref={timelineAnchorRef}>
      <Timeline
        className="changelog-timeline"
        label={t('变更时间轴', 'Changelog timeline')}
        items={timelineItems}
      />
    </div>
    <Card padding="none" className="changelog-pagination">
      <Pagination
        page={currentPage}
        pageCount={totalPages}
        pageSize={pageSize}
        totalItems={changelog.length}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        labels={{
          nav: t('变更记录分页', 'Changelog pagination'),
          summary: total => t(`共 ${total} 条记录`, `${total} entries`),
          pageSize: t('每页条数', 'Entries per page'),
          pageSizeOption: value => t(`${value} 条/页`, `${value} / page`),
          previous: t('上一页', 'Previous page'),
          next: t('下一页', 'Next page'),
          page: value => t(`第 ${value} 页`, `Page ${value}`),
          position: (value, total) => t(`第 ${value} 页，共 ${total} 页`, `Page ${value} of ${total}`),
          jump: t('前往', 'Go to'),
          jumpUnit: t('页', ''),
          jumpAction: t('跳转', 'Go'),
          jumpError: total => t(`请输入 1–${total} 之间的整数。`, `Enter a whole number from 1 to ${total}.`),
        }}
      />
    </Card>
    <TypographyParagraph tone="secondary" className="changelog-note">
      {t(
        `版本格式遵循家族日历版本 vYY.M.RELEASE。当前展示站对应工作区最新（next）；`
        + `最近正式发行版本为 ${siteVersion}（受限 GitHub Packages，`,
        `Versions follow the family calendar format vYY.M.RELEASE. This showcase reflects the workspace latest `
        + `(next); the latest formal release is ${siteVersion} (restricted GitHub Packages, `,
      )}
      <a className="text-link" href={latestReleaseUrl}>{latestReleaseTag} ↗</a>
      {t('），兼容性承诺仍按设计系统契约记录。', '), and compatibility promises still follow the design system contract.')}
    </TypographyParagraph>
  </section>;
}
