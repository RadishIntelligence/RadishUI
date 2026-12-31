import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Card, Combobox, FormField, Input, Popover, Section, Slider, StatusBadge, Tag, Theme, ToggleGroup } from '@radishintelligence/radish-ui-react';
import { Check, Copy, FileText, Palette, Search, ShieldCheck, SlidersHorizontal, SunMoon } from 'lucide-react';
import type { Translate } from './model';
import { componentCatalog, groupLabel } from './component-catalog';
import { PageHeader } from './PageHeader';
import { copyText } from './CopyButton';
import { BrandPalette } from './BrandPalette';
import './foundations.css';

const colorTokens = [
  'brand-primary', 'action-primary', 'action-soft', 'bg-app', 'bg-surface', 'bg-elevated',
  'bg-muted', 'bg-selected', 'text-primary', 'text-secondary', 'text-action', 'border-soft',
  'border-control', 'state-success', 'state-warning', 'state-danger', 'danger-solid', 'state-info',
] as const;
const accentOptions = [
  { value: 'jade', zh: '青玉', en: 'Jade' },
  { value: 'slate', zh: '深墨', en: 'Slate' },
  { value: 'cobalt', zh: '钴蓝', en: 'Cobalt' },
  { value: 'amber', zh: '琥珀', en: 'Amber' },
] as const;
const radiusOptions = [
  { value: 'none', label: '0' },
  { value: 'sm', label: 'sm' },
  { value: 'md', label: 'md' },
  { value: 'lg', label: 'lg' },
  { value: 'full', label: 'pill' },
] as const;
const icons = [
  { Icon: Palette, label: 'Palette' }, { Icon: SunMoon, label: 'SunMoon' }, { Icon: SlidersHorizontal, label: 'Sliders' },
  { Icon: Search, label: 'Search' }, { Icon: FileText, label: 'FileText' }, { Icon: ShieldCheck, label: 'ShieldCheck' },
] as const;
const spaces = ['space-1', 'space-2', 'space-3', 'space-4', 'space-6'] as const;
const fontScale = [
  { token: 'font-size-xs', px: '12px' },
  { token: 'font-size-sm', px: '13px' },
  { token: 'font-size-base', px: '14px' },
  { token: 'font-size-body', px: '16px' },
  { token: 'font-size-lg', px: '18px' },
  { token: 'font-size-xl', px: '20px' },
  { token: 'font-size-2xl', px: '24px' },
  { token: 'font-size-title', px: '28px' },
] as const;
const radii = ['radius-xs', 'radius-small', 'radius-control', 'radius-button', 'radius-panel', 'radius-shell', 'radius-pill'] as const;

export function FoundationsPage({
  t,
  accent: controlledAccent,
  radius: controlledRadius,
  onAccentChange,
  onRadiusChange,
}: {
  t: Translate;
  accent?: string;
  radius?: string;
  onAccentChange?: (next: 'jade' | 'slate' | 'cobalt' | 'amber') => void;
  onRadiusChange?: (next: 'none' | 'sm' | 'md' | 'lg' | 'full') => void;
}) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [localAccent, setLocalAccent] = useState<string>(() => (typeof document !== 'undefined' ? document.documentElement.dataset.rdAccent || 'jade' : 'jade'));
  const [localRadius, setLocalRadius] = useState<string>(() => (typeof document !== 'undefined' ? document.documentElement.dataset.rdRadius || 'md' : 'md'));
  const accent = controlledAccent ?? localAccent;
  const radius = controlledRadius ?? localRadius;
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleAccentChange = (next: string) => {
    if (onAccentChange) {
      onAccentChange(next as 'jade' | 'slate' | 'cobalt' | 'amber');
      return;
    }
    setLocalAccent(next);
    if (next === 'jade') delete document.documentElement.dataset.rdAccent;
    else document.documentElement.dataset.rdAccent = next;
  };

  const handleRadiusChange = (next: string) => {
    if (onRadiusChange) {
      onRadiusChange(next as 'none' | 'sm' | 'md' | 'lg' | 'full');
      return;
    }
    setLocalRadius(next);
    if (next === 'md') delete document.documentElement.dataset.rdRadius;
    else document.documentElement.dataset.rdRadius = next;
  };

  const handleCopyToken = async (key: string, token: string) => {
    try {
      await copyText(`--rd-${token}`);
      setCopiedKey(key);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Clipboard may be unavailable outside secure contexts.
    }
  };

  const [copiedPreset, setCopiedPreset] = useState(false);
  const [bodyPreviewPx, setBodyPreviewPx] = useState<number[]>([16]);
  const [quickComponent, setQuickComponent] = useState('');
  const componentOptions = useMemo(() => componentCatalog.map(item => ({
    value: item.id,
    label: item.name,
    group: groupLabel(item.group),
    keywords: [item.id, item.summary, item.summaryEn],
  })), []);
  const presetSnippet = `<Theme${accent !== 'jade' ? ` accent="${accent}"` : ''}${radius !== 'md' ? ` radius="${radius}"` : ''}>`;

  return <section className="foundations-page">
    <PageHeader
      title={t('视觉基础', 'Foundations')}
      breadcrumb={[
        { label: t('概览', 'Overview'), href: '#/overview' },
        { label: t('视觉基础', 'Foundations') },
      ]}
      breadcrumbLabel={t('面包屑导航', 'Breadcrumb')}
      actions={<>
        <Button variant="ghost" size="sm" onClick={() => {
          const palette = document.getElementById('brand-palette');
          palette?.scrollIntoView({ block: 'start' });
          palette?.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]')?.focus({ preventScroll: true });
        }}>
          <Palette size={15} aria-hidden="true" />{t('品牌色板', 'Brand palette')}
        </Button>
        <Popover
          align="end"
          arrow
          ariaLabel={t('当前主题预设', 'Current theme preset')}
          trigger={<Button variant="secondary" size="sm"><SlidersHorizontal size={15} />{t('当前预设', 'Active preset')}</Button>}>
          <div className="foundation-preset-popover">
            <strong>{t('当前运行时预设', 'Active runtime preset')}</strong>
            <code className="foundation-preset-code">{presetSnippet}</code>
            <div className="foundation-preset-actions">
              <Button size="sm" variant="secondary" onClick={async () => {
                try {
                  await copyText(presetSnippet);
                  setCopiedPreset(true);
                  window.setTimeout(() => setCopiedPreset(false), 1600);
                } catch {
                  // Clipboard may be unavailable outside secure contexts.
                }
              }}>{copiedPreset ? <Check size={14} /> : <Copy size={14} />}{copiedPreset ? t('已复制', 'Copied') : t('复制标签', 'Copy tag')}</Button>
              {(accent !== 'jade' || radius !== 'md') && <Button size="sm" variant="ghost" onClick={() => { handleAccentChange('jade'); handleRadiusChange('md'); }}>
                {t('恢复默认', 'Reset')}
              </Button>}
            </div>
          </div>
        </Popover>
      </>}
    />

    <Section eyebrow="01 / Color" title={t('语义颜色', 'Semantic color')}
      description={t('浅色 / 深色使用同一组角色名；默认青玉主轴统一品牌与核心操作，支持 4 套官方主题色预设，状态色与品牌色严格解耦。', 'Light and dark share the same role names. Jade unifies brand and primary actions by default, with 4 official accent presets strictly separated from semantic states.')}>
      <div className="foundation-preset-bar">
        <span className="foundation-preset-label">{t('主题色预设', 'Accent preset')}<code>data-rd-accent</code></span>
        <ToggleGroup
          label={t('切换全站主题色预设', 'Switch accent preset')}
          size="sm"
          value={accent}
          onValueChange={handleAccentChange}
          items={accentOptions.map(item => ({ value: item.value, label: t(item.zh, item.en) }))}
        />
      </div>
      <div className="foundation-theme-grid">
        {(['light', 'dark'] as const).map(theme => <Theme asChild theme={theme} key={theme}>
          <Card tone="app" className="foundation-theme-card">
            <div className="foundation-theme-head"><strong>{theme === 'light' ? t('浅色', 'Light') : t('深色', 'Dark')}</strong><code>data-rd-theme=&quot;{theme}&quot;</code></div>
            <div className="foundation-swatches">{colorTokens.map(token => {
              const key = `${theme}:${token}`;
              const copied = copiedKey === key;
              return <button type="button" className={`foundation-swatch${copied ? ' is-copied' : ''}`} key={token}
                aria-label={t(`复制 --rd-${token}`, `Copy --rd-${token}`)}
                onClick={() => handleCopyToken(key, token)}>
                <span className="foundation-swatch-color" style={{ background: `var(--rd-${token})` }} aria-hidden="true" />
                <span className="foundation-swatch-meta">
                  <strong>{token}</strong>
                  <code>{copied ? t('已复制', 'Copied') : `--rd-${token}`}</code>
                </span>
                {copied && <Check className="foundation-swatch-check" size={14} aria-hidden="true" />}
              </button>;
            })}</div>
          </Card>
        </Theme>)}
      </div>
    </Section>

    <BrandPalette t={t} />

    <Section eyebrow="02 / Type" title={t('字体与字阶', 'Type & scale')}
      description={t('Inter Variable 负责界面与正文，系统 CJK 回退；JetBrains Mono Variable 负责代码、路径与数值。', 'Inter Variable handles UI and body, with system CJK fallback. JetBrains Mono Variable handles code, paths, and figures.')}>
      <div className="foundation-type-grid">
        <Card className="foundation-type-card"><span className="foundation-meta">Display / title</span><p className="foundation-type-title">{t('让界面回到内容本身', 'Let the interface return to content')}</p><code>--rd-font-size-title</code></Card>
        <Card className="foundation-type-card">
          <div className="foundation-type-head">
            <span className="foundation-meta">Body</span>
            <span className="foundation-type-px">{bodyPreviewPx[0]} px</span>
          </div>
          <p className="foundation-type-body" style={{ fontSize: `${bodyPreviewPx[0]}px` }}>{t('中文与 English 自然并排，正文随可用宽度编排，保留清楚的阅读节奏。', 'Chinese and English sit together naturally; body text follows the available width and keeps a clear reading rhythm.')}</p>
          <div className="foundation-type-slider">
            <Slider value={bodyPreviewPx} onValueChange={setBodyPreviewPx} min={14} max={22} step={1} label={t('调节正文预览字号', 'Adjust body preview size')} />
            <code>--rd-font-size-body</code>
          </div>
        </Card>
        <Card className="foundation-type-card"><span className="foundation-meta">UI / small</span><p className="foundation-type-ui">{t('按钮、标签、表格和设置字段使用稳定的界面字号。', 'Buttons, labels, tables, and settings use a stable UI size.')}</p><code>--rd-font-size-sm</code></Card>
        <Card className="foundation-type-card"><span className="foundation-meta">Mono</span><p className="foundation-type-mono">v26.12.1 · #/foundations · 16 / 18 / 20</p><code>--rd-font-mono</code></Card>
      </div>
      <div className="foundation-scale-strip" aria-label={t('字阶变量', 'Type scale tokens')}>
        {fontScale.map(item => <div className="foundation-scale-item" key={item.token}>
          <code>--rd-{item.token}</code>
          <span>{item.px}</span>
        </div>)}
      </div>
      <div className="foundation-font-stack"><div><strong>Sans</strong><code>Inter Variable, Inter, system CJK</code></div><div><strong>Mono</strong><code>JetBrains Mono Variable, system mono</code></div></div>
    </Section>

    <Section
      eyebrow="03 / Icons"
      title={t('图标', 'Icons')}
      description={t(
        '组件包内置 11 个极轻基础 UI 图标（无 lucide-react 强依赖）；产品业务图标推荐按需选用 lucide-react（16 / 18 / 20，stroke 2，currentColor）。',
        'The React package bundles 11 minimal built-in UI icons with no lucide-react runtime dependency; products can optionally use lucide-react (16 / 18 / 20, stroke 2, currentColor) for app icons.',
      )}>
      <div className="foundation-icon-grid">{icons.map(({ Icon, label }) => <div className="foundation-icon" key={label}><Icon size={18} aria-hidden="true" /><span>{label}</span></div>)}</div>
      <div className="foundation-icon-sizes"><span><Check size={16} aria-hidden="true" />16</span><span><Check size={18} aria-hidden="true" />18</span><span><Check size={20} aria-hidden="true" />20</span></div>
    </Section>

    <Section eyebrow="04 / Space & shape" title={t('空间、圆角与层级', 'Space, radius & elevation')}
      description={t('4px 基础网格；圆角按控件、按钮、面板与外壳分层并支持 5 档全局切换；阴影只用来表达浮层与抬升。', 'A 4px base grid; radii separate controls, buttons, panels, and shells with 5 global presets; shadows express layers and elevation.')}>
      <div className="foundation-preset-bar">
        <span className="foundation-preset-label">{t('全局圆角档位', 'Radius preset')}<code>data-rd-radius</code></span>
        <ToggleGroup
          label={t('切换全局圆角档位', 'Switch global radius preset')}
          size="sm"
          shape="rounded"
          value={radius}
          onValueChange={handleRadiusChange}
          items={radiusOptions.map(item => ({ value: item.value, label: item.label }))}
        />
      </div>
      <div className="foundation-shape-grid">
        <Card className="foundation-shape-card"><span className="foundation-meta">{t('间距', 'Spacing')}</span>{spaces.map(space => <div className="foundation-space-row" key={space}><code>{space}</code><span className="foundation-space-bar" style={{ width: `var(--rd-${space})` }} aria-hidden="true" /></div>)}</Card>
        <Card className="foundation-shape-card"><span className="foundation-meta">{t('圆角', 'Radius')}</span><div className="foundation-radius-grid">{radii.map(radius => <div className="foundation-radius" key={radius} style={{ borderRadius: `var(--rd-${radius})` }}><code>{radius}</code></div>)}</div></Card>
        <Card className="foundation-shape-card">
          <span className="foundation-meta">{t('层级', 'Elevation')}</span>
          <div className="foundation-shadow-grid">
            <div className="foundation-shadow" style={{ boxShadow: 'var(--rd-shadow-raised)' }}>
              <code>shadow-raised</code>
            </div>
            <div className="foundation-shadow" style={{ boxShadow: 'var(--rd-shadow-popup)' }}>
              <code>shadow-popup</code>
            </div>
          </div>
        </Card>
      </div>
    </Section>

    <Section eyebrow="05 / States" title={t('组件状态', 'Component states')}
      description={t('状态不只靠颜色：动作、文字、边框和焦点共同说明当前可做什么。', 'State is not color alone: action, text, border, and focus together explain what can be done.')}>
      <div className="foundation-state-grid">
        <Card className="foundation-state-card">
          <span className="foundation-meta">{t('按钮', 'Buttons')}</span>
          <div className="foundation-state-row">
            <Button>{t('主要', 'Primary')}</Button>
            <Button variant="soft">{t('柔底', 'Soft')}</Button>
            <Button variant="secondary">{t('次要', 'Secondary')}</Button>
            <Button variant="outline">{t('描边', 'Outline')}</Button>
            <Button variant="ghost">{t('幽灵', 'Ghost')}</Button>
            <Button variant="danger">{t('危险', 'Danger')}</Button>
            <Button variant="danger-soft">{t('柔危', 'Danger Soft')}</Button>
            <Button loading>{t('处理中', 'Loading')}</Button>
            <Button disabled>{t('不可用', 'Disabled')}</Button>
          </div>
        </Card>
        <Card className="foundation-state-card"><FormField label={t('错误字段', 'Invalid field')} error={t('请补充适用范围。', 'Add the applicable scope.')}><Input readOnly value={t('保留输入，说明原因', 'Input stays, explain why')} /></FormField></Card>
        <Card className="foundation-state-card">
          <span className="foundation-meta">{t('标签与状态', 'Tags & status')}</span>
          <div className="foundation-state-row">
            <Tag>排版</Tag>
            <Tag>English tag</Tag>
            <StatusBadge tone="accent">{t('主轴', 'Accent')}</StatusBadge>
            <StatusBadge tone="info">{t('信息', 'Info')}</StatusBadge>
            <StatusBadge tone="success">{t('已就绪', 'Ready')}</StatusBadge>
            <StatusBadge tone="warning">{t('草稿', 'Draft')}</StatusBadge>
            <StatusBadge tone="danger">{t('失败', 'Failed')}</StatusBadge>
          </div>
        </Card>
        <Card className="foundation-state-card">
          <FormField label={t('快速定位组件', 'Jump to component')}>
            <Combobox
              value={quickComponent}
              onValueChange={next => { setQuickComponent(next); window.location.hash = `#/components/${next}`; }}
              options={componentOptions}
              placeholder={t('搜索并打开组件文档…', 'Search and open a component…')}
              searchPlaceholder={t('按名称或关键词筛选…', 'Filter by name or keyword…')}
              emptyText={t('没有匹配的组件', 'No matching components')}
            />
          </FormField>
        </Card>
      </div>
    </Section>
  </section>;
}
