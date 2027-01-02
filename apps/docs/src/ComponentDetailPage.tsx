import { useEffect, useRef, useState, type RefObject } from 'react';
import { Button, Card, Drawer, IconButton, Spin, StatusBadge, TableOfContents } from '@radishintelligence/radish-ui-react';
import { Check, Copy, ListTree } from 'lucide-react';
import type { Locale, Translate } from './model';
import { PageHeader } from './PageHeader';
import { copyText } from './CopyButton';
import { buildComponentAiContext } from './component-ai-context';
import { DocCode, ExamplePreview, useDocOutline } from './doc-tools';
import { siteVersion } from './site-version';
import { findComponent, type ComponentEntry } from './component-catalog';
import { pilotDocs } from './component-api.generated';
import { highlightedCode } from './component-code.generated';
import { behaviorSourceLabels, behaviorTopicLabels } from './component-api-types';
import type { PilotExample } from './component-pilot-examples';
import { getCachedExamples, hasComponentExamples, loadComponentExamples } from './example-loader';
import { ComponentPlayground, hasComponentPlayground } from './ComponentPlayground';
import './component-site.css';

const documentationSectionIds = ['doc-import', 'doc-examples', 'doc-api', 'doc-keyboard'] as const;

function RelatedLink({ entry }: { entry: ComponentEntry }) {
  return <a className="doc-related__link" href={entry.detail ? `#/components/${entry.id}` : '#/components'}>
    <span>{entry.name}</span>
    <span aria-hidden="true">→</span>
  </a>;
}

export function ComponentDetailPage({ id, section, scrollRoot, t, locale }: { id: string; section?: string; scrollRoot: RefObject<HTMLElement | null>; t: Translate; locale: Locale }) {
  const entry = findComponent(id);
  const doc = pilotDocs[id];
  const hasExamples = hasComponentExamples(id);
  const [examples, setExamples] = useState<readonly PilotExample[] | undefined>(() => getCachedExamples(id));
  const [aiCopied, setAiCopied] = useState(false);
  const aiTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => { if (aiTimerRef.current !== undefined) window.clearTimeout(aiTimerRef.current); }, []);
  useEffect(() => { setAiCopied(false); }, [id]);

  useEffect(() => {
    const cached = getCachedExamples(id);
    if (cached) {
      setExamples(cached);
      return;
    }
    setExamples(undefined);
    if (!hasExamples) return;
    let cancelled = false;
    void loadComponentExamples(id).then(loaded => {
      if (!cancelled) setExamples(loaded);
    });
    return () => { cancelled = true; };
  }, [id, hasExamples]);

  const showPlayground = Boolean(entry && hasComponentPlayground(entry.id));
  const related = (doc?.related ?? []).map(relatedId => findComponent(relatedId)).filter((item): item is ComponentEntry => Boolean(item));
  const sectionIds = [
    'doc-import',
    ...(showPlayground ? ['doc-playground'] : []),
    'doc-examples',
    'doc-api',
    'doc-keyboard',
    ...(related.length ? ['doc-related'] : []),
  ];
  const { outlineOpen, setOutlineOpen, activeSection, scrollToSection } = useDocOutline({ sectionIds, section, scrollRoot, id });

  if (!entry || !entry.detail || !doc || !hasExamples) {
    return <section className="component-doc">
      <PageHeader title={t('组件未找到', 'Component not found')} back={{ href: '#/catalog', label: t('组件目录', 'Component catalog') }} />
      <p className="component-doc__summary">{t('这个组件还没有独立文档页，或链接已过期。', 'This component does not have a dedicated page yet, or the link is out of date.')}</p>
      <p><a className="text-link" href="#/catalog">{t('返回组件目录', 'Back to the component catalog')}</a></p>
    </section>;
  }

  const hasComponentColumn = doc.api.some(row => row.component);
  const outlineItems = [
    { id: 'doc-import', text: t('导入', 'Import') },
    ...(showPlayground ? [{ id: 'doc-playground', text: t('属性演练', 'Playground') }] : []),
    { id: 'doc-examples', text: t('示例', 'Examples') },
    { id: 'doc-api', text: t('API', 'API') },
    { id: 'doc-keyboard', text: t('键盘与可访问性', 'Keyboard and accessibility') },
    ...(related.length ? [{ id: 'doc-related', text: t('相关组件', 'Related components') }] : []),
  ];
  const outline = (inDrawer: boolean) => <TableOfContents label={t('本页内容', 'On this page')} items={outlineItems}
    currentId={activeSection} hrefFor={sectionId => `#/components/${entry.id}/${sectionId}`}
    onNavigate={(sectionId, event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (section === sectionId) event.preventDefault();
      if (inDrawer) {
        setOutlineOpen(false);
        // Radix returns focus to the trigger after the drawer exit animation; wait for that, then move focus to the heading.
        window.setTimeout(() => scrollToSection(sectionId, true), 180);
      } else {
        scrollToSection(sectionId);
      }
    }} />;

  async function handleCopyAiContext() {
    if (!entry || !doc) return;
    try {
      const loadedExamples = examples ?? (hasExamples ? await loadComponentExamples(entry.id) : undefined);
      const markdown = buildComponentAiContext(entry, doc, loadedExamples?.[0], locale);
      await copyText(markdown);
      setAiCopied(true);
      if (aiTimerRef.current !== undefined) window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = window.setTimeout(() => setAiCopied(false), 1800);
    } catch {
      setAiCopied(false);
    }
  }

  return <section className="component-doc" data-component={entry.id}>
    <PageHeader title={entry.name}
      breadcrumb={[
        { label: t('组件目录', 'Component catalog'), href: '#/catalog' },
        { label: entry.name },
      ]}
      breadcrumbLabel={t('面包屑导航', 'Breadcrumb')}
      actions={<div className="component-doc__actions">
        <Button
          size="sm"
          variant="secondary"
          data-copy-ai-context=""
          onClick={handleCopyAiContext}>
          <span className="rd-icon-swap" aria-hidden="true">
            <span className="rd-icon-swap__layer" data-active={aiCopied ? 'false' : 'true'}><Copy size={14} aria-hidden="true" /></span>
            <span className="rd-icon-swap__layer" data-active={aiCopied ? 'true' : 'false'}><Check size={14} aria-hidden="true" /></span>
          </span>
          {aiCopied ? t('已复制 AI 上下文', 'Copied AI context') : t('复制 AI 上下文', 'Copy AI context')}
        </Button>
        <IconButton className="component-doc__outline-trigger" label={t('本页内容', 'On this page')} title={t('本页内容', 'On this page')}
          aria-haspopup="dialog" aria-expanded={outlineOpen} onClick={() => setOutlineOpen(true)}><ListTree /></IconButton>
        <StatusBadge className={`component-doc__status${entry.status === 'preview' ? ' is-preview' : ''}`}
          tone={entry.status === 'preview' ? 'neutral' : 'info'}>
          {entry.status === 'preview' ? t('预览', 'Preview') : t('内部稳定', 'Internal stable')}
        </StatusBadge>
      </div>} />
    <div className="component-doc__layout">
      <div className="component-doc__main">
        <p className="component-doc__summary">{locale === 'en' ? entry.summaryEn : entry.summary}</p>
        {entry.status === 'preview' && <p className="component-doc__status-note">
          {t('预览：该组件目前仅有组件页示例，尚无真实页面采用；行为与视觉仍可能调整。',
            'Preview: this component currently exists only in component-page examples and has no real-page adoption yet; behavior and visuals may still change.')}
        </p>}

        <section className="doc-section" aria-labelledby="doc-import">
          <h2 id="doc-import">{t('导入', 'Import')}</h2>
          <DocCode code={doc.importCode} html={highlightedCode[`${entry.id}/import`]} label={t('复制导入代码', 'Copy import code')} t={t} />
          <p className="component-doc__note">{t(`组件包已通过受限 GitHub Packages 发布 ${siteVersion}（latest）；安装前需配置 @radishintelligence registry 与读取凭据。`,
            `The package is published as ${siteVersion} (latest) on restricted GitHub Packages; configure the @radishintelligence registry and read credentials before installing.`)}</p>
        </section>

        {showPlayground && <section className="doc-section" aria-labelledby="doc-playground">
          <h2 id="doc-playground">{t('属性演练', 'Props Playground')}</h2>
          <ComponentPlayground key={entry.id} id={entry.id} t={t} locale={locale} />
        </section>}

        <section className="doc-section" aria-labelledby="doc-examples">
          <h2 id="doc-examples">{t('示例', 'Examples')}</h2>
          {examples ? examples.map(example => {
            const title = locale === 'en' ? example.titleEn : example.title;
            return <article className="doc-example" key={`${entry.id}-${example.id}`} data-example={example.id}>
              <div className="doc-example__head">
                <h3>{title}</h3>
                <p>{locale === 'en' ? example.descriptionEn : example.description}</p>
              </div>
              <div className="doc-example__frame">
                <ExamplePreview title={title} preview={example.preview} t={t} />
                <DocCode code={example.code} html={highlightedCode[`${entry.id}/${example.id}`]} label={t(`复制 ${example.title} 代码`, `Copy ${title} code`)} t={t} />
              </div>
            </article>;
          }) : <div className="page-loading"><Spin size="sm" tip={t('正在加载示例…', 'Loading examples…')} /></div>}
        </section>

        <section className="doc-section" aria-labelledby="doc-api">
          <h2 id="doc-api">{t('API', 'API')}</h2>
          <div className="doc-api-scroll" tabIndex={0} role="region" aria-label={t('API 表，可横向滚动', 'API table, horizontally scrollable')}>
            <table className="doc-api">
              <caption className="sr-only">{t(`${entry.name} 的属性与事件`, `${entry.name} props and events`)}</caption>
              <thead><tr>
                {hasComponentColumn && <th scope="col">{t('组件', 'Component')}</th>}
                <th scope="col">{t('属性', 'Prop')}</th>
                <th scope="col">{t('类型', 'Type')}</th>
                <th scope="col">{t('默认值', 'Default')}</th>
                <th scope="col">{t('必填', 'Required')}</th>
                <th scope="col">{t('说明', 'Description')}</th>
              </tr></thead>
              <tbody>
                {doc.api.map(row => <tr key={`${row.component ?? ''}-${row.name}`}>
                  {hasComponentColumn && <td>{row.component ? <code>{row.component}</code> : '—'}</td>}
                  <th scope="row"><code>{row.name}</code></th>
                  <td><code>{row.type}</code></td>
                  <td>{row.defaultValue ? <code>{row.defaultValue}</code> : '—'}</td>
                  <td>{row.required ? t('是', 'Yes') : t('否', 'No')}</td>
                  <td>{locale === 'en' ? row.descriptionEn : row.description}</td>
                </tr>)}
              </tbody>
            </table>
          </div>
        </section>

        <section className="doc-section" aria-labelledby="doc-keyboard">
          <h2 id="doc-keyboard">{t('键盘与可访问性', 'Keyboard and accessibility')}</h2>
          <div className="doc-behavior-scroll" tabIndex={0} role="region"
            aria-label={t('行为与可访问性声明，可横向滚动', 'Behavior and accessibility declarations, horizontally scrollable')}>
            <table className="doc-behavior">
              <caption className="sr-only">{t(`${entry.name} 的行为来源与可访问性声明`, `${entry.name} behavior sources and accessibility declarations`)}</caption>
              <thead><tr>
                <th scope="col">{t('主题', 'Topic')}</th>
                <th scope="col">{t('来源', 'Source')}</th>
                <th scope="col">{t('说明', 'Description')}</th>
              </tr></thead>
              <tbody>
                {doc.behavior.map((item, index) => <tr key={`${item.topic}-${item.source}-${index}`}>
                  <th scope="row">{t(behaviorTopicLabels[item.topic].zh, behaviorTopicLabels[item.topic].en)}</th>
                  <td>{t(behaviorSourceLabels[item.source].zh, behaviorSourceLabels[item.source].en)}</td>
                  <td>{locale === 'en' ? item.textEn : item.text}</td>
                </tr>)}
              </tbody>
            </table>
          </div>
        </section>

        {related.length > 0 && <section className="doc-section" aria-labelledby="doc-related">
          <h2 id="doc-related">{t('相关组件', 'Related components')}</h2>
          <div className="doc-related">{related.map(item => <RelatedLink key={item.id} entry={item} />)}</div>
        </section>}
      </div>
      <aside className="component-doc__aside">
        <Card tone="muted" padding="sm">
          <div className="component-doc__outline"><span>{t('本页内容', 'On this page')}</span>{outline(false)}</div>
        </Card>
      </aside>
    </div>
    <Drawer className="component-doc__outline-drawer" open={outlineOpen} onOpenChange={setOutlineOpen}
      title={t('本页内容', 'On this page')} closeLabel={t('关闭', 'Close')}>{outline(true)}</Drawer>
  </section>;
}
