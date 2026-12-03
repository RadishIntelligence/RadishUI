import type { Locale, Translate } from './model';
import { PageHeader } from './PageHeader';
import { findComponent } from './component-catalog';
import { patternCatalog, patternGroups } from './pattern-catalog';
import './component-site.css';

export function PatternsPage({ t, locale }: { t: Translate; locale: Locale }) {
  const groups = patternGroups
    .map(group => ({ ...group, entries: patternCatalog.filter(entry => entry.group === group.id) }))
    .filter(group => group.entries.length > 0);
  return <section className="catalog-page patterns-page">
    <PageHeader title={t('模式', 'Patterns')} back={{ href: '#/overview', label: t('概览', 'Overview') }} />
    <p className="catalog-intro">{t('模式把共享组件组合成真实场景，介于组件文档与完整页面范例之间；每个模式都对应展示站中的实际使用位置。',
      'Patterns compose shared components into real scenarios, sitting between component docs and full-page examples; each pattern links to where it is used in the showcase.')}</p>
    {groups.map(group => <section className="catalog-group" key={group.id}>
      <div className="catalog-group__head"><h2>{locale === 'en' ? group.labelEn : group.label}</h2><span>{group.entries.length}</span></div>
      <div className="catalog-grid">{group.entries.map(entry => <a className="catalog-card" href={`#/patterns/${entry.id}`} key={entry.id}>
        <span className="catalog-card__group">{locale === 'en' ? group.labelEn : group.label}</span>
        <span className="catalog-card__title"><strong className="catalog-card__name">{locale === 'en' ? entry.title.en : entry.title.zh}</strong></span>
        <span className="catalog-card__summary">{locale === 'en' ? entry.summary.en : entry.summary.zh}</span>
        <span className="pattern-card__components">{entry.components.map(id => findComponent(id)?.name).filter(Boolean).join(' · ')}</span>
        <span className="catalog-card__meta">{t('查看模式', 'View pattern')}<span aria-hidden="true">→</span></span>
      </a>)}</div>
    </section>)}
    <p className="catalog-footnote">{t(`${patternCatalog.length} 个模式，示例只使用共享组件与本地状态；完整场景见采用位置。`,
      `${patternCatalog.length} patterns; examples use only shared components and local state, with the full scenario linked under Adopted in.`)}</p>
  </section>;
}
