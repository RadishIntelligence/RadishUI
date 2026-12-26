import type { RefObject } from 'react';
import { Card, Drawer, IconButton, TableOfContents } from '@radishintelligence/radish-ui-react';
import { ListTree } from 'lucide-react';
import type { Locale, Translate } from './model';
import { PageHeader } from './PageHeader';
import { DocCode, ExamplePreview, useDocOutline } from './doc-tools';
import { findComponent } from './component-catalog';
import { findPattern, patternSections, type PatternEntry } from './pattern-catalog';
import { patternExamples } from './pattern-examples';
import { patternHighlightedCode } from './pattern-code.generated';
import './component-site.css';

export function PatternDetailPage({ id, section, scrollRoot, t, locale }: {
  id: string;
  section?: string;
  scrollRoot: RefObject<HTMLElement | null>;
  t: Translate;
  locale: Locale;
}) {
  const entry = findPattern(id);
  const examples = entry ? patternExamples[entry.id] : undefined;
  const sectionIds = patternSections.map(item => item.id);
  const { outlineOpen, setOutlineOpen, activeSection, scrollToSection } = useDocOutline({ sectionIds, section, scrollRoot, id });

  if (!entry || !examples?.length) {
    return <section className="component-doc pattern-doc">
      <PageHeader title={t('模式未找到', 'Pattern not found')} back={{ href: '#/patterns', label: t('模式', 'Patterns') }} />
      <p className="component-doc__summary">{t('这个模式还没有文档页，或链接已过期。', 'This pattern does not have a documentation page yet, or the link is out of date.')}</p>
      <p><a className="text-link" href="#/patterns">{t('返回模式目录', 'Back to the pattern catalog')}</a></p>
    </section>;
  }

  const components = entry.components.map(findComponent).filter((item): item is NonNullable<ReturnType<typeof findComponent>> => Boolean(item));
  const relatedPatterns = entry.related.map(findPattern).filter((item): item is PatternEntry => Boolean(item));
  const outlineItems = patternSections.map(item => ({ id: item.id, text: locale === 'en' ? item.labelEn : item.label }));
  const outline = (inDrawer: boolean) => <TableOfContents label={t('本页内容', 'On this page')} items={outlineItems}
    currentId={activeSection} hrefFor={sectionId => `#/patterns/${entry.id}/${sectionId}`}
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

  return <section className="component-doc pattern-doc" data-pattern={entry.id}>
    <PageHeader title={locale === 'en' ? entry.title.en : entry.title.zh}
      back={{ href: '#/patterns', label: t('模式', 'Patterns') }}
      actions={<div className="component-doc__actions">
        <IconButton className="component-doc__outline-trigger" label={t('本页内容', 'On this page')} title={t('本页内容', 'On this page')}
          aria-haspopup="dialog" aria-expanded={outlineOpen} onClick={() => setOutlineOpen(true)}><ListTree /></IconButton>
      </div>} />
    <div className="component-doc__layout">
      <div className="component-doc__main">
        <p className="component-doc__summary">{locale === 'en' ? entry.summary.en : entry.summary.zh}</p>

        <section className="doc-section" aria-labelledby="doc-overview">
          <h2 id="doc-overview">{t('何时使用', 'When to use')}</h2>
          <ul className="doc-list">{entry.whenToUse.map(item => <li key={item.en}>{locale === 'en' ? item.en : item.zh}</li>)}</ul>
        </section>

        <section className="doc-section" aria-labelledby="doc-composition">
          <h2 id="doc-composition">{t('组成', 'Composition')}</h2>
          <div className="doc-related">{components.map(component => <a className="doc-related__link" href={`#/components/${component.id}`} key={component.id}>
            <span>{component.name}</span><span aria-hidden="true">→</span>
          </a>)}</div>
        </section>

        <section className="doc-section" aria-labelledby="doc-example">
          <h2 id="doc-example">{t('示例', 'Example')}</h2>
          {examples.map(example => {
            const title = locale === 'en' ? example.titleEn : example.title;
            return <article className="doc-example" key={`${entry.id}-${example.id}`} data-example={example.id}>
              <div className="doc-example__head">
                <h3>{title}</h3>
                <p>{locale === 'en' ? example.descriptionEn : example.description}</p>
              </div>
              <div className="doc-example__frame">
                <ExamplePreview title={title} preview={example.preview} t={t} />
                <DocCode code={example.code} html={patternHighlightedCode[`${entry.id}/${example.id}`] ?? ''}
                  label={t(`复制 ${example.title} 代码`, `Copy ${title} code`)} t={t} />
              </div>
            </article>;
          })}
          <p className="component-doc__note">{t('Dialog、Drawer 与 ConfirmDialog 通过 portal 打开，预览主题与密度只作用于示例容器。',
            'Dialogs, drawers, and confirmation overlays render through portals, so the preview theme and density only affect the example container.')}</p>
        </section>

        <section className="doc-section" aria-labelledby="doc-states">
          <h2 id="doc-states">{t('状态', 'States')}</h2>
          <ul className="doc-list">{entry.states.map(item => <li key={item.title.en}>
            <strong>{locale === 'en' ? item.title.en : item.title.zh}</strong>
            <span>{locale === 'en' ? item.text.en : item.text.zh}</span>
          </li>)}</ul>
        </section>

        <section className="doc-section" aria-labelledby="doc-keyboard">
          <h2 id="doc-keyboard">{t('键盘与可访问性', 'Keyboard and accessibility')}</h2>
          <ul className="doc-list">{entry.keyboard.map(item => <li key={item.title.en}>
            <strong>{locale === 'en' ? item.title.en : item.title.zh}</strong>
            <span>{locale === 'en' ? item.text.en : item.text.zh}</span>
          </li>)}</ul>
        </section>

        <section className="doc-section" aria-labelledby="doc-adopted">
          <h2 id="doc-adopted">{t('采用位置', 'Adopted in')}</h2>
          <ul className="doc-list">{entry.adoptedIn.map(item => <li key={item.href}>
            <a className="text-link" href={item.href}>{locale === 'en' ? item.label.en : item.label.zh}</a>
          </li>)}</ul>
        </section>

        <section className="doc-section" aria-labelledby="doc-related">
          <h2 id="doc-related">{t('相关模式与组件', 'Related patterns and components')}</h2>
          {relatedPatterns.length > 0 && <div className="doc-related">{relatedPatterns.map(pattern => <a className="doc-related__link" href={`#/patterns/${pattern.id}`} key={pattern.id}>
            <span>{locale === 'en' ? pattern.title.en : pattern.title.zh}</span><span aria-hidden="true">→</span>
          </a>)}</div>}
          {components.length > 0 && <p className="component-doc__note">{t('组成组件：', 'Composed components: ')}{components.map(component => component.name).join('、')}</p>}
        </section>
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
