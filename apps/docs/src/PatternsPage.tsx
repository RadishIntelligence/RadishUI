import type { Locale, Translate } from './model';
import { PageHeader } from './PageHeader';
import { findComponent } from './component-catalog';
import { patternCatalog, patternGroups } from './pattern-catalog';
import { PatternThumbnail } from './PatternThumbnails';
import './component-site.css';

const MAX_VISIBLE_CHIPS = 5;

export function PatternsPage({ t, locale }: { t: Translate; locale: Locale }) {
  const groups = patternGroups
    .map(group => ({ ...group, entries: patternCatalog.filter(entry => entry.group === group.id) }))
    .filter(group => group.entries.length > 0);
  return <section className="catalog-page patterns-page">
    <PageHeader title={t('模式', 'Patterns')} back={{ href: '#/overview', label: t('概览', 'Overview') }} />
    {groups.map(group => <section className="catalog-group" key={group.id}>
      <div className="catalog-group__head">
        <h2>{locale === 'en' ? group.labelEn : group.label}</h2>
        <span>{group.entries.length}</span>
      </div>
      <div className="patterns-grid">{group.entries.map(entry => {
        const names = entry.components.map(id => findComponent(id)?.name).filter((name): name is string => Boolean(name));
        const visible = names.slice(0, MAX_VISIBLE_CHIPS);
        const overflow = names.length - visible.length;
        return <a className="catalog-card pattern-card" href={`#/patterns/${entry.id}`} key={entry.id}>
          <PatternThumbnail id={entry.id} />
          <span className="catalog-card__body">
            <span className="catalog-card__title">
              <strong className="catalog-card__name">{locale === 'en' ? entry.title.en : entry.title.zh}</strong>
            </span>
            <span className="catalog-card__summary">{locale === 'en' ? entry.summary.en : entry.summary.zh}</span>
            <span className="pattern-card__components" aria-label={t('组成组件', 'Composed components')}>
              {visible.map(name => <span className="pattern-card__chip" key={name}>{name}</span>)}
              {overflow > 0 && <span className="pattern-card__chip pattern-card__chip--more">+{overflow}</span>}
            </span>
            <span className="catalog-card__meta">{t('查看模式', 'View pattern')}<span aria-hidden="true">→</span></span>
          </span>
        </a>;
      })}</div>
    </section>)}
    <p className="catalog-footnote">{t(`${patternCatalog.length} 个模式，示例只使用共享组件与本地状态；完整场景见采用位置。`,
      `${patternCatalog.length} patterns; examples use only shared components and local state, with the full scenario linked under Adopted in.`)}</p>
  </section>;
}
