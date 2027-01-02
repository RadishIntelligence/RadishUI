import { useState } from 'react';
import {
  Button, Card, DescriptionList, Input, Separator, Sparkline, Statistic,
  StatusBadge, Tag, ToggleGroup,
} from '@radishintelligence/radish-ui-react';
import type { Locale, Translate } from './model';
import { PageHeader } from './PageHeader';
import { findComponent } from './component-catalog';
import { patternCatalog, patternGroups } from './pattern-catalog';
import { PatternThumbnail } from './PatternThumbnails';
import './component-site.css';

const MAX_VISIBLE_CHIPS = 5;
const refactorSeries = [18, 22, 19, 25, 29, 27, 34, 38, 35, 42, 46, 44];

function RefactorComparison({ t, locale }: { t: Translate; locale: Locale }) {
  const [view, setView] = useState<'compare' | 'before' | 'after'>('compare');
  const [beforeFilter, setBeforeFilter] = useState('all');
  const [afterFilter, setAfterFilter] = useState('all');
  const showBefore = view === 'compare' || view === 'before';
  const showAfter = view === 'compare' || view === 'after';

  const filterItems = [
    { value: 'all', label: t('全部', 'All') },
    { value: 'ready', label: t('已就绪', 'Ready') },
  ];

  return <section className="pattern-refactor" aria-labelledby="pattern-refactor-heading">
    <div className="pattern-refactor__head">
      <div>
        <h2 id="pattern-refactor-heading">{t('反模式改造对照', 'Before → After refactoring')}</h2>
      </div>
      <ToggleGroup
        type="single"
        size="md"
        shape="rounded"
        label={t('切换对照视图', 'Switch comparison view')}
        value={view}
        onValueChange={next => { if (next) setView(next as 'compare' | 'before' | 'after'); }}
        items={[
          { value: 'compare', label: t('并排对照', 'Side by side') },
          { value: 'before', label: t('改造前', 'Before') },
          { value: 'after', label: t('改造后', 'After') },
        ]}
      />
    </div>

    <div className={`pattern-refactor__grid ${view !== 'compare' ? 'is-single' : ''}`.trim()}>
      {showBefore && (
        <div className="pattern-refactor__panel pattern-refactor__panel--before" data-refactor-panel="before" data-rd-audit-ignore>
          <div className="pattern-refactor__panel-head">
            <strong>{t('改造前 · 常见 AI 拼装问题', 'Before · Common AI-generated clutter')}</strong>
            <StatusBadge tone="danger">{t('4 项检出', '4 issues')}</StatusBadge>
          </div>
          <div className="pattern-refactor__canvas">
            <div className="pattern-refactor__mock-head">
              <h3>{t('交付总览', 'Delivery overview')}</h3>
              <p>{t('在此查看并管理您的所有交付指标与批次状态，系统将自动保存修改。', 'Manage and inspect all delivery metrics here; changes are saved automatically.')}</p>
            </div>
            <div className="pattern-refactor__toolbar">
              <ToggleGroup
                type="single"
                size="sm"
                label={t('改造前筛选', 'Before filter')}
                value={beforeFilter}
                onValueChange={next => { if (next) setBeforeFilter(next); }}
                items={filterItems}
              />
              <Input aria-label={t('改造前搜索', 'Before search')} placeholder={t('搜索批次…', 'Search batches…')} />
              <Button variant="primary">{t('导出', 'Export')}</Button>
              <Button variant="primary">{t('新建批次', 'New batch')}</Button>
            </div>
            <Card padding="md">
              <Card padding="sm">
                <div className="pattern-refactor__inverted-stack">
                  <Tag>{t('月度交付', 'MONTHLY')}</Tag>
                  <h4>{t('批次完成量', 'Completed batches')}</h4>
                  <Statistic title={t('总计', 'Total')} value={1284} trend="up" trendValue="+6.4%" />
                </div>
              </Card>
            </Card>
          </div>
          <div className="pattern-refactor__findings" aria-label={t('体检检出项', 'Audit findings')}>
            <code>DR-17/toolbar-height-mismatch</code>
            <code>DR-02/multiple-primary-actions</code>
            <code>DR-06/nested-card</code>
            <code>DR-12/card-inverted-hierarchy</code>
          </div>
        </div>
      )}

      {showAfter && (
        <div className="pattern-refactor__panel pattern-refactor__panel--after" data-refactor-panel="after">
          <div className="pattern-refactor__panel-head">
            <strong>{t('改造后 · 按 DR 条例与 RadishUI 重构', 'After · Refactored with RadishUI & DR rules')}</strong>
            <StatusBadge tone="success">{t('0 项告警', '0 issues')}</StatusBadge>
          </div>
          <div className="pattern-refactor__canvas">
            <div className="pattern-refactor__mock-head">
              <h3>{t('交付总览', 'Delivery overview')}</h3>
            </div>
            <div className="pattern-refactor__toolbar">
              <ToggleGroup
                type="single"
                size="md"
                shape="rounded"
                label={t('改造后筛选', 'After filter')}
                value={afterFilter}
                onValueChange={next => { if (next) setAfterFilter(next); }}
                items={filterItems}
              />
              <Input surface="filled" aria-label={t('改造后搜索', 'After search')} placeholder={t('搜索批次…', 'Search batches…')} />
              <Button variant="ghost">{t('导出', 'Export')}</Button>
              <Button variant="primary">{t('新建批次', 'New batch')}</Button>
            </div>
            <Card padding="md">
              <div className="pattern-refactor__card-top">
                <h4>{t('批次完成量', 'Completed batches')}</h4>
                <StatusBadge tone="success">{t('正常推进', 'On track')}</StatusBadge>
              </div>
              <Statistic
                title={t('本月累计', 'This month')}
                value={1284}
                size="lg"
                trend="up"
                trendValue="+6.4%"
                trendVariant="subtle"
                caption={t('较上月同期 · 按自然日统计', 'vs last month · calendar days')}
                footer={<Sparkline
                  data={refactorSeries}
                  variant="tick"
                  tone="accent"
                  highlightRange={[7, 11]}
                  caption={t('近 12 天日趋势（近 5 天聚焦）', 'Last 12 days (recent 5 focused)')}
                  label={t('近 12 天批次交付趋势', '12-day delivery trend')}
                />}
              />
              <Separator />
              <DescriptionList items={[
                { label: t('数据契约', 'Data contract'), value: t('保留全部原值 1,284 / +6.4%', 'Preserves exact 1,284 / +6.4%') },
                { label: t('体检结果', 'Audit result'), value: 'radish-ui-audit · PASS' },
              ]} />
            </Card>
          </div>
          <DescriptionList
            className="pattern-refactor__why"
            items={[
              {
                label: 'DR-17 · DR-02',
                value: locale === 'en'
                  ? 'Align ToggleGroup md (34px) with filled Input, demote Export to ghost, keep one primary action.'
                  : 'ToggleGroup 切回 md（34px）与 filled Input 齐平，导出降为 ghost，仅保留 1 个主按钮。',
              },
              {
                label: 'DR-06 · DR-12',
                value: locale === 'en'
                  ? 'Remove nested Card, lead with heading + right StatusBadge, and flatten metadata with DescriptionList.'
                  : '拆除嵌套 Card，改为「标题居左 + 状态居右」，元信息用 Separator 与 DescriptionList 平铺。',
              },
              {
                label: 'DR-01 · DR-14',
                value: locale === 'en'
                  ? 'Cut redundant subtitle copy and pair lg Statistic with subtle delta, period caption, and focused Sparkline.'
                  : '删掉复述型副标题，用 lg 大数字 + subtle 趋势胶囊 + 周期标注与聚焦 Sparkline 建立层次。',
              },
            ]}
          />
        </div>
      )}
    </div>
  </section>;
}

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
    <RefactorComparison t={t} locale={locale} />
    <p className="catalog-footnote">{t(`${patternCatalog.length} 个模式，示例只使用共享组件与本地状态；完整场景见采用位置。`,
      `${patternCatalog.length} patterns; examples use only shared components and local state, with the full scenario linked under Adopted in.`)}</p>
  </section>;
}
