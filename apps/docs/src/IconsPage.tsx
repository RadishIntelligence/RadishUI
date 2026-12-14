import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import { Card, Input, ToggleGroup } from '@radishintelligence/radish-ui-react';
import type { Translate } from './model';
import { PageHeader } from './PageHeader';
import { CopyButton, copyText } from './CopyButton';
import { iconReference, iconReferenceGroupLabels, iconReferenceGroups } from './icon-reference';
import './component-site.css';
import './icons.css';

type CopyFormat = 'import' | 'jsx' | 'name';

function formatIconSnippet(name: string, format: CopyFormat) {
  if (format === 'jsx') return `<${name} size={18} aria-hidden="true" />`;
  if (format === 'name') return name;
  return `import { ${name} } from 'lucide-react';`;
}

export function IconsPage({ t }: { t: Translate }) {
  const [query, setQuery] = useState('');
  const [copyFormat, setCopyFormat] = useState<CopyFormat>('import');
  const [copiedName, setCopiedName] = useState<string>();
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => { if (timer.current !== undefined) window.clearTimeout(timer.current); }, []);

  const search = query.trim().toLocaleLowerCase();
  const filtered = iconReference.filter(icon => !search
    || [icon.name, icon.zh, icon.en].some(value => value.toLocaleLowerCase().includes(search)));
  const groups = iconReferenceGroups.map(group => ({ group, label: t(iconReferenceGroupLabels[group].zh, iconReferenceGroupLabels[group].en), icons: filtered.filter(icon => icon.group === group) }))
    .filter(entry => entry.icons.length > 0);

  const usageCode = t(
    `import { Search, RefreshCw } from 'lucide-react';
import { IconButton } from '@radishintelligence/radish-ui-react';

// 随文字使用（纯装饰图标对辅助技术隐藏）
<Search size={16} aria-hidden="true" />

// 纯图标按钮（必须通过 label 提供可访问名称）
<IconButton label="刷新"><RefreshCw size={18} aria-hidden="true" /></IconButton>`,
    `import { Search, RefreshCw } from 'lucide-react';
import { IconButton } from '@radishintelligence/radish-ui-react';

// Beside text (hide decorative icons from assistive tech)
<Search size={16} aria-hidden="true" />

// Icon-only button (always supply an accessible label)
<IconButton label="Refresh"><RefreshCw size={18} aria-hidden="true" /></IconButton>`,
  );

  async function handleCopyIcon(name: string) {
    try {
      await copyText(formatIconSnippet(name, copyFormat));
      setCopiedName(name);
      if (timer.current !== undefined) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopiedName(undefined), 1600);
    } catch {
      setCopiedName(undefined);
    }
  }

  return <section className="icons-page">
    <PageHeader title={t('图标参考', 'Icon reference')} back={{ href: '#/overview', label: t('概览', 'Overview') }} />
    <Card tone="muted" padding="sm" className="icons-usage">
      <div className="icons-usage-head">
        <h2>{t('使用方式', 'Usage')}</h2>
        <span>{t('lucide-react · 尺寸 16 / 18 / 20 · 继承 currentColor', 'lucide-react · Sizes 16 / 18 / 20 · Inherits currentColor')}</span>
      </div>
      <div className="doc-code">
        <CopyButton text={usageCode} label={t('复制图标使用示例', 'Copy icon usage example')} t={t} />
        <pre tabIndex={0}><code>{usageCode}</code></pre>
      </div>
    </Card>
    <div className="icons-toolbar">
      <label className="icons-search" htmlFor="icon-search">
        <span className="sr-only">{t('搜索图标', 'Search icons')}</span>
        <Search size={18} aria-hidden="true" />
        <Input id="icon-search" type="search" value={query} placeholder={t('按名称或用途搜索…', 'Search by name or role…')}
          onChange={event => setQuery(event.target.value)} />
      </label>
      <div className="icons-toolbar-meta">
        <ToggleGroup type="single" size="sm" value={copyFormat}
          onValueChange={value => { if (value) setCopyFormat(value as CopyFormat); }}
          label={t('点击复制格式', 'Click-to-copy format')}
          items={[
            { value: 'import', label: 'Import' },
            { value: 'jsx', label: 'JSX' },
            { value: 'name', label: t('名称', 'Name') },
          ]} />
        <span className="icons-count" role="status">{t(`共 ${filtered.length} 个图标`, `${filtered.length} icons`)}</span>
      </div>
    </div>
    <span className="sr-only" aria-live="polite">
      {copiedName ? t(`已复制 ${copiedName}`, `Copied ${copiedName}`) : ''}
    </span>
    {groups.length === 0 ? <p className="icons-empty" role="status">{t('没有匹配的图标。', 'No icons match.')}</p> : <div className="icons-groups">
      {groups.map(({ group, label, icons }) => <section className="icons-group" key={group} aria-labelledby={`icons-${group}`}>
        <h2 id={`icons-${group}`}>{label}</h2>
        <ul className="icons-grid">
          {icons.map(icon => {
            const copied = copiedName === icon.name;
            return <li className="icon-card" key={icon.name}>
              <button type="button" className={`icon-tile${copied ? ' is-copied' : ''}`}
                onClick={() => handleCopyIcon(icon.name)}
                aria-label={copied ? t(`已复制 ${icon.name}`, `Copied ${icon.name}`) : t(`点击复制 ${icon.name}`, `Copy ${icon.name}`)}>
                <span className="icon-tile-hint" aria-hidden="true">
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                </span>
                <span className="icon-glyph"><icon.Icon size={22} aria-hidden="true" /></span>
                <code className="icon-name">{icon.name}</code>
                <span className="icon-zh">{copied ? t('已复制', 'Copied') : t(icon.zh, icon.en)}</span>
              </button>
            </li>;
          })}
        </ul>
      </section>)}
    </div>}
  </section>;
}
