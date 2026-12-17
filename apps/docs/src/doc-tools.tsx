import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Select } from '@radishintelligence/radish-ui-react';
import type { Translate } from './model';
import { CopyButton } from './CopyButton';

type PreviewTheme = 'system' | 'light' | 'dark';
type PreviewDensity = 'system' | 'compact' | 'standard' | 'spacious';

const previewThemeOptions: readonly { value: PreviewTheme; zh: string; en: string }[] = [
  { value: 'system', zh: '跟随站点', en: 'Site default' },
  { value: 'light', zh: '明', en: 'Light' },
  { value: 'dark', zh: '暗', en: 'Dark' },
];
const previewDensityOptions: readonly { value: PreviewDensity; zh: string; en: string }[] = [
  { value: 'system', zh: '跟随站点', en: 'Site default' },
  { value: 'compact', zh: '紧凑', en: 'Compact' },
  { value: 'standard', zh: '标准', en: 'Standard' },
  { value: 'spacious', zh: '宽松', en: 'Spacious' },
];

// The component and pattern pages share the workspace scroll container; keep the same
// offset math as the document reader so a section heading lands below the container padding.
export function sectionScrollTop(root: HTMLElement, target: HTMLElement) {
  const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
  const offset = root.scrollTop + target.getBoundingClientRect().top - root.getBoundingClientRect().top - padding;
  return Math.max(0, Math.min(offset, root.scrollHeight - root.clientHeight));
}

export function ExamplePreview({ title, preview, t }: { title: string; preview: ReactNode; t: Translate }) {
  const [theme, setTheme] = useState<PreviewTheme>('system');
  const [density, setDensity] = useState<PreviewDensity>('system');
  const themeOptions = previewThemeOptions.map(option => ({ value: option.value, label: t(option.zh, option.en) }));
  const densityOptions = previewDensityOptions.map(option => ({ value: option.value, label: t(option.zh, option.en) }));
  return <div className="doc-preview-shell">
    <div className="doc-preview-toolbar">
      <span className="doc-preview-toolbar__hint">{t('预览', 'Preview')}</span>
      <div className="doc-preview-controls">
        <div className="doc-preview-control">
          <span aria-hidden="true">{t('主题', 'Theme')}</span>
          <Select size="sm" surface="filled" className="doc-preview-select" value={theme} options={themeOptions}
            label={t(`预览主题：${title}`, `Preview theme: ${title}`)}
            onValueChange={value => setTheme(value as PreviewTheme)} />
        </div>
        <div className="doc-preview-control">
          <span aria-hidden="true">{t('密度', 'Density')}</span>
          <Select size="sm" surface="filled" className="doc-preview-select" value={density} options={densityOptions}
            label={t(`预览密度：${title}`, `Preview density: ${title}`)}
            onValueChange={value => setDensity(value as PreviewDensity)} />
        </div>
      </div>
    </div>
    <div className="doc-preview" data-rd-theme={theme === 'system' ? undefined : theme}
      data-preview-density={density === 'system' ? undefined : density}>
      {preview}
    </div>
  </div>;
}

export function DocCode({ code, html, label, t }: { code: string; html: string; label: string; t: Translate }) {
  return <div className="doc-code">
    <CopyButton text={code} label={label} t={t} />
    <pre tabIndex={0}><code dangerouslySetInnerHTML={{ __html: html }} /></pre>
  </div>;
}

/** Shared scroll-spy and deep-link controller for component and pattern documentation pages. */
export function useDocOutline({ sectionIds, section, scrollRoot, id }: {
  sectionIds: readonly string[];
  section?: string;
  scrollRoot: RefObject<HTMLElement | null>;
  id: string;
}) {
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>(sectionIds[0]);
  const requestedScroll = useRef<{ target: HTMLElement; start: number; top: number; phase: 'pending' | 'scrolling' | 'settled' } | undefined>(undefined);
  const sectionKey = sectionIds.join('|');

  const scrollToSection = useCallback((sectionId: string, focusHeading = false) => {
    const root = scrollRoot.current;
    const target = document.getElementById(sectionId);
    if (!root || !target || !root.contains(target)) return;
    const top = sectionScrollTop(root, target);
    const smooth = 'onscrollend' in root && Math.abs(root.scrollTop - top) > 1
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestedScroll.current = { target, start: root.scrollTop, top, phase: smooth ? 'pending' : 'settled' };
    setActiveSection(sectionId);
    root.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' });
    if (focusHeading) { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); }
  }, [scrollRoot]);

  useEffect(() => {
    const root = scrollRoot.current;
    if (!root) return;
    const ids = sectionKey.split('|');
    const updateActiveSection = () => {
      const requested = requestedScroll.current;
      if (requested?.phase === 'pending' && Math.abs(root.scrollTop - requested.start) > 1) requested.phase = 'scrolling';
      // Keep the clicked section while its scroll is in flight or already at the target;
      // a section near the page end cannot always reach the reading line, so the target
      // scroll is also compared with the current offset.
      if (requested && (requested.phase !== 'settled' || Math.abs(root.scrollTop - requested.top) <= 1
        || Math.abs(root.scrollTop - sectionScrollTop(root, requested.target)) <= 1)) return;
      requestedScroll.current = undefined;
      // The last section cannot always cross the reading line on short pages; at the
      // page end the outline follows the last section instead of the previous one.
      const atEnd = root.scrollTop + root.clientHeight >= root.scrollHeight - 2;
      const readingLine = root.getBoundingClientRect().top + 96;
      let current = ids[0];
      for (const sectionId of ids) {
        const target = document.getElementById(sectionId);
        if (target && target.getBoundingClientRect().top <= readingLine) current = sectionId;
      }
      if (atEnd) current = ids[ids.length - 1];
      setActiveSection(current);
    };
    const finishSectionScroll = () => {
      // An earlier scroll can end just before the new navigation starts moving.
      if (requestedScroll.current?.phase !== 'scrolling') return;
      requestedScroll.current.phase = 'settled';
      updateActiveSection();
    };
    requestedScroll.current = undefined;
    setActiveSection(ids[0]);
    updateActiveSection();
    root.addEventListener('scroll', updateActiveSection, { passive: true });
    root.addEventListener('scrollend', finishSectionScroll);
    return () => {
      root.removeEventListener('scroll', updateActiveSection);
      root.removeEventListener('scrollend', finishSectionScroll);
    };
  }, [scrollRoot, id, sectionKey]);

  useEffect(() => {
    if (!section) return;
    const frame = requestAnimationFrame(() => scrollToSection(section));
    return () => cancelAnimationFrame(frame);
  }, [section, id, scrollToSection]);

  return { outlineOpen, setOutlineOpen, activeSection, scrollToSection };
}
