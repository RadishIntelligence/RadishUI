import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Button, Empty, Input, StatusBadge, ToggleGroup } from '@radishintelligence/radish-ui-react';
import type { Locale, Translate } from './model';
import { PageHeader } from './PageHeader';
import { componentCatalog, componentGroups, filterComponents, groupLabel, type ComponentEntry, type ComponentGroupId } from './component-catalog';
import { CatalogThumbnail } from './CatalogThumbnails';
import './component-site.css';

function ComponentCard({ entry, t, locale }: { entry: ComponentEntry; t: Translate; locale: Locale }) {
  const href = entry.detail ? `#/components/${entry.id}` : '#/components';
  return <a className="catalog-card" href={href}>
    <CatalogThumbnail id={entry.id} group={entry.group} />
    <span className="catalog-card__body">
      <span className="catalog-card__title">
        <strong className="catalog-card__name">{entry.name}</strong>
        {entry.status === 'preview' && <StatusBadge className="catalog-card__status">{t('预览', 'Preview')}</StatusBadge>}
      </span>
      <span className="catalog-card__summary">{locale === 'en' ? entry.summaryEn : entry.summary}</span>
      <span className="catalog-card__meta">
        {entry.detail ? t('独立文档页', 'Dedicated page') : t('在组件用法中查看', 'In the component reference')}
        <span aria-hidden="true">→</span>
      </span>
    </span>
  </a>;
}

export function CatalogPage({ t, locale }: { t: Translate; locale: Locale }) {
  const [query, setQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState<'all' | ComponentGroupId>('all');
  const primitiveCount = componentCatalog.filter(component => component.group === 'primitives').length;
  const componentCount = componentCatalog.length - primitiveCount;
  const previewCount = componentCatalog.filter(component => component.status === 'preview').length;
  const stableCount = componentCatalog.length - previewCount;
  const groupItems = useMemo(() => [
    { value: 'all', label: t('全部', 'All') },
    ...componentGroups.map(group => ({ value: group.id, label: groupLabel(group.id, locale) })),
  ], [locale, t]);
  const entries = useMemo(() => {
    const matched = filterComponents(query);
    return activeGroup === 'all' ? matched : matched.filter(entry => entry.group === activeGroup);
  }, [query, activeGroup]);
  const groups = useMemo(() => componentGroups
    .map(group => ({ ...group, entries: entries.filter(entry => entry.group === group.id) }))
    .filter(group => group.entries.length > 0), [entries]);
  const hasFilter = Boolean(query) || activeGroup !== 'all';
  const clearFilters = () => { setQuery(''); setActiveGroup('all'); };

  return <section className="catalog-page">
    <PageHeader title={t('组件目录', 'Component catalog')} back={{ href: '#/overview', label: t('概览', 'Overview') }} />
    <div className="catalog-toolbar">
      <div className="catalog-search">
        <Input
          aria-label={t('搜索组件', 'Search components')}
          prefix={<Search size={16} />}
          clearable
          clearLabel={t('清空输入', 'Clear input')}
          value={query}
          onChange={event => setQuery(event.target.value)}
          onClear={() => setQuery('')}
          placeholder={t('搜索名称、说明或分组', 'Search name, summary, or group')}
        />
      </div>
      <span className="catalog-count" role="status">{t(`${entries.length} 个组件`, `${entries.length} components`)}</span>
      {hasFilter && <Button variant="ghost" size="sm" onClick={clearFilters}>{t('清除', 'Clear')}</Button>}
    </div>
    <div className="catalog-group-filter">
      <ToggleGroup type="single" size="sm" label={t('按分组筛选组件', 'Filter components by group')}
        value={activeGroup} onValueChange={value => { if (value) setActiveGroup(value as 'all' | ComponentGroupId); }}
        items={groupItems} />
    </div>
    {groups.length === 0 && <Empty align="start" title={t('没有匹配的组件。', 'No components match.')}
      action={<Button variant="secondary" size="sm" onClick={clearFilters}>{t('清除搜索', 'Clear search')}</Button>} />}
    {groups.map(group => <section className="catalog-group" key={group.id}>
      <div className="catalog-group__head">
        <h2>{groupLabel(group.id, locale)}</h2>
        <span>{group.entries.length}</span>
      </div>
      <div className="catalog-grid">
        {group.entries.map(entry => <ComponentCard key={entry.id} entry={entry} t={t} locale={locale} />)}
      </div>
    </section>)}
    <p className="catalog-footnote">
      {t(`目录共 ${componentCatalog.length} 个条目：${componentCount} 个组件与 ${primitiveCount} 个页面原语；${stableCount} 个条目已由站内真实页面采用（内部稳定），${previewCount} 个条目仅有组件页示例（预览）。发行状态另见版本策略。`,
        `${componentCatalog.length} entries: ${componentCount} components and ${primitiveCount} page primitives; ${stableCount} entries are adopted by real site pages (internally stable), and ${previewCount} exist only in component-page examples (preview). Release status is covered by the version policy.`)}
    </p>
  </section>;
}
