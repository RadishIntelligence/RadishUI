import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Button, Card, Checkbox, Combobox, Input, Progress, PromptInput, Slider,
  Statistic, StatusBadge, Switch, Tag, Theme, ToggleGroup,
} from '@radishintelligence/radish-ui-react';
import { ArrowRight, ArrowUpRight, Command as CommandIcon, FileText, FolderOpen, Layers, LayoutGrid, Palette, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import type { Locale, Translate } from './model';
import { buildPromptCommands, buildQuickPrompts } from './assistant-engine';
import { componentCatalog, groupLabel } from './component-catalog';
import { accentPresets, type AccentPreset } from './ThemeStudio';
import { copyText } from './CopyButton';
import { BrandArt } from './BrandMark';
import { siteVersion } from './site-version';
import './site-pages.css';

const swatches = [
  ['bg-app', '页面', 'Page'], ['bg-surface', '表面', 'Surface'], ['action-soft', '柔底', 'Soft'],
  ['action-primary', '主轴', 'Accent'], ['text-primary', '文字', 'Text'], ['danger-solid', '危险', 'Danger'],
] as const;

export function OverviewPage({
  t,
  locale = 'zh-CN',
  accent = 'jade',
  onAccentChange,
  onCommand,
  onLaunchAssistant,
}: {
  t: Translate;
  locale?: Locale;
  accent?: AccentPreset;
  onAccentChange?: (next: AccentPreset) => void;
  onCommand?: () => void;
  onLaunchAssistant?: (prompt: string) => void;
}) {
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [assistantDraft, setAssistantDraft] = useState('');
  const [bentoProgress, setBentoProgress] = useState<number[]>([72]);
  const [bentoMode, setBentoMode] = useState('solid');
  const [bentoAuto, setBentoAuto] = useState(true);
  const [bentoInput, setBentoInput] = useState('');
  const [bentoJump, setBentoJump] = useState('');
  const [bentoChecks, setBentoChecks] = useState({ a11y: true, zeroDep: true });
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const previewCount = componentCatalog.filter(item => item.status === 'preview').length;
  const stableCount = componentCatalog.length - previewCount;
  const jumpOptions = useMemo(() => componentCatalog.slice(0, 24).map(item => ({
    value: item.id,
    label: item.name,
    group: groupLabel(item.group, locale),
    keywords: [item.id, item.summary, item.summaryEn],
  })), [locale]);

  const handleCopyToken = async (token: string) => {
    try {
      await copyText(`--rd-${token}`);
      setCopiedToken(token);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopiedToken(null), 1600);
    } catch {
      // Clipboard may be unavailable outside secure contexts.
    }
  };

  const system = [
    {
      href: '#/foundations',
      icon: Palette,
      title: t('视觉基础', 'Foundations'),
      text: t('陶瓷浅色与三层炭黑表面、4 套主题色、5 档圆角与动效节奏。', 'Ceramic light & charcoal dark surfaces, 4 accents, 5 radii, and motion.'),
      meta: t('Tokens · 主题预设', 'Tokens · Presets'),
    },
    {
      href: '#/catalog',
      icon: Layers,
      title: t('组件目录', 'Component catalog'),
      text: t(`${componentCatalog.length} 个共享条目的可视目录、交互示例与双语 API 契约。`, `Visual catalog, interactive examples, and bilingual API for ${componentCatalog.length} entries.`),
      meta: `${stableCount} ${t('稳定', 'stable')} · ${previewCount} ${t('预览', 'preview')}`,
    },
    {
      href: '#/playground',
      icon: LayoutGrid,
      title: t('综合演练场', 'Enterprise playground'),
      text: t('一站式串联数据表格、树形筛选、日期区间、步骤条与多级菜单。', 'End-to-end showcase linking DataTable, tree filters, date ranges, steps, and nav menus.'),
      meta: t('全套组件联动', 'Full-suite live demo'),
    },
    {
      href: '#/platforms',
      icon: Sparkles,
      title: t('平台与接入', 'Platforms'),
      text: t('Tokens、React 19 导出、零冗余依赖与版本采用边界。', 'Tokens, React 19 exports, zero extra runtime deps, and adoption boundaries.'),
      meta: 'React 19 · Tokens',
    },
  ] as const;

  const demo = [
    {
      href: '#/assistant',
      icon: Sparkles,
      title: t('组件助手工作台', 'Component assistant'),
      text: t('AI Agent 对话流、思考折叠、执行计划审批与实时代码画布（本地演示）。', 'AI Agent conversation, reasoning trace, plan approval, and live code canvas (local demo).'),
    },
    {
      href: '#/resources',
      icon: FolderOpen,
      title: t('资源库', 'Resources'),
      text: t('列表筛选、抽屉详情、标签附件与本地持久化操作。', 'Table filters, drawer details, tag attachments, and local persistence.'),
    },
    {
      href: '#/document',
      icon: FileText,
      title: t('文档', 'Documents'),
      text: t('实时大纲、阅读进度、正文编辑与未保存离开拦截。', 'Live outline, reading progress, editing, and dirty-state guards.'),
    },
    {
      href: '#/settings',
      icon: SlidersHorizontal,
      title: t('偏好设置', 'Preferences'),
      text: t('外观模式、界面密度、阅读字号与分页条数联动。', 'Appearance, density, reading scale, and pagination page size.'),
    },
  ] as const;
  const assistantCommands = useMemo(() => buildPromptCommands(locale), [locale]);
  const assistantPresets = useMemo(() => buildQuickPrompts(locale).slice(0, 3), [locale]);
  const launchAssistant = (prompt: string) => {
    setAssistantDraft('');
    if (onLaunchAssistant) onLaunchAssistant(prompt);
    else window.location.hash = '#/assistant';
  };

  return <section className="overview-page">
    <div className="overview-hero">
      <div className="overview-copy">
        <div className="overview-badge"><StatusBadge tone="accent">{t(`工作区最新 / next · 最近发行 v${siteVersion}`, `Workspace latest / next · Latest release v${siteVersion}`)}</StatusBadge></div>
        <h1>{t('共同的设计，', 'Shared design,')}<br /><span>{t('落在每个细节。', 'in every detail.')}</span></h1>
        <p>
          {t(
            'Radish 家族的企业级 React 设计系统。以语义 Token、无障碍原语与物理微交互为底座，零多余运行依赖。',
            'The enterprise React design system for the Radish family. Built on semantic tokens, accessible primitives, and tactile motion with zero extra runtime dependencies.',
          )}
        </p>
        <div className="overview-actions">
          <Button asChild><a href="#/resources">{t('进入演示', 'Open the demo')}<ArrowRight size={16} aria-hidden="true" /></a></Button>
          <Button asChild variant="soft"><a href="#/playground">{t('综合演练场', 'Enterprise playground')}</a></Button>
          <Button asChild variant="secondary"><a href="#/catalog">{t('浏览组件', 'Browse components')}</a></Button>
        </div>
      </div>
      <Card padding="sm" className="overview-palette" aria-label={t('视觉基础颜色', 'Foundation colors')}>
        <div className="overview-palette-head">
          <span>{t('语义色板与主题轴', 'Semantic palette & accent')}</span>
          <a href="#/foundations">{t('查看全部', 'View all')}<ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
        {onAccentChange && <div className="overview-accent-strip" role="radiogroup" aria-label={t('快速切换主题色', 'Quick switch accent')}>
          {accentPresets.map(item => {
            const active = accent === item.value;
            return <button key={item.value} type="button" role="radio" aria-checked={active}
              className={`overview-accent-pill${active ? ' is-active' : ''}`}
              onClick={() => onAccentChange(item.value)}>
              <span className="theme-studio__dot" style={{ background: item.swatch }} aria-hidden="true" />
              <span>{t(item.zh, item.en)}</span>
            </button>;
          })}
        </div>}
        <div className="overview-swatches">{swatches.map(([token, zh, en]) => {
          const copied = copiedToken === token;
          return <button type="button" className={`overview-swatch${copied ? ' is-copied' : ''}`} key={token}
            aria-label={t(`复制 --rd-${token}`, `Copy --rd-${token}`)}
            onClick={() => handleCopyToken(token)}>
            <span className="overview-swatch-color" style={{ background: `var(--rd-${token})` }} aria-hidden="true" />
            <strong>{t(zh, en)}</strong>
            <code>{copied ? t('已复制', 'Copied') : `--rd-${token}`}</code>
          </button>;
        })}</div>
      </Card>
    </div>

    <div className="overview-assistant-dock" data-overview-assistant>
      <div className="overview-assistant-dock__head">
        <div className="overview-assistant-dock__title">
          <strong>{t('AI Agent 交互原语体验', 'Try AI Agent UI primitives')}</strong>
          <StatusBadge tone="neutral">{t('本地指令演示', 'Local demo')}</StatusBadge>
        </div>
        <a className="overview-link" href="#/assistant">{t('进入助手工作台', 'Open assistant')}<ArrowRight size={15} aria-hidden="true" /></a>
      </div>
      <PromptInput
        variant="pill"
        value={assistantDraft}
        onValueChange={setAssistantDraft}
        onSubmit={launchAssistant}
        commands={assistantCommands}
        badge={<><Sparkles size={13} aria-hidden="true" /><span>{t('组件助手', 'Assistant')}</span></>}
        label={t('首页组件助手快捷指令输入', 'Home component assistant quick command')}
        placeholder={t('输入组件关键词或 / 命令（如 /theme dark cobalt），回车直达工作台…', 'Search a component or type / (e.g. /theme dark cobalt) to launch…')}
        submitLabel={t('运行指令', 'Run command')}
      />
      <div className="overview-assistant-dock__presets">
        {assistantPresets.map(preset => <button
          key={preset}
          type="button"
          className="overview-assistant-chip"
          onClick={() => launchAssistant(preset)}>
          {preset}
        </button>)}
      </div>
    </div>

    <div className="overview-section-head">
      <h2>{t('实时交互舞台', 'Interactive Bento stage')}</h2>
      <span>{t('全部由共享组件直接渲染，可即时操作', 'Rendered directly with shared components — try interacting')}</span>
    </div>
    <div className="bento-grid" data-bento-stage>
      <Card className="bento-card bento-card--wide" padding="md">
        <div className="bento-card__head">
          <div>
            <h3>{t('触感控件与物理滑块', 'Tactile controls & sliding indicator')}</h3>
            <p>{t('七档按钮层级、分段物理滑块与滑块联动进度。', 'Seven button variants, sliding segmented thumb, and slider-driven progress.')}</p>
          </div>
          <StatusBadge tone="accent">{bentoProgress[0]}%</StatusBadge>
        </div>
        <div className="bento-controls-row">
          <Button size="sm" variant={bentoMode === 'solid' ? 'primary' : 'soft'} onClick={() => setBentoProgress([Math.min(100, bentoProgress[0] + 10)])}>{t('提升进度', 'Boost')}</Button>
          <Button size="sm" variant="secondary" onClick={() => setBentoProgress([36])}>{t('重置', 'Reset')}</Button>
          <Button size="sm" variant="outline">{t('描边', 'Outline')}</Button>
          <Button size="sm" variant="ghost">{t('幽灵', 'Ghost')}</Button>
          <ToggleGroup
            type="single"
            size="sm"
            label={t('按钮强调方式', 'Button emphasis')}
            value={bentoMode}
            onValueChange={value => { if (value) setBentoMode(value); }}
            items={[
              { value: 'solid', label: t('实心', 'Solid') },
              { value: 'soft', label: t('柔底', 'Soft') },
            ]}
          />
          <label className="doc-example-row">
            <Switch checked={bentoAuto} onCheckedChange={setBentoAuto} aria-label={t('同步动效', 'Motion')} />
            <span className="bento-switch-text">{t('同步动效', 'Motion')}</span>
          </label>
        </div>
        <div className="bento-meter">
          <Slider
            label={t('调节演练进度', 'Adjust stage progress')}
            value={bentoProgress}
            onValueChange={setBentoProgress}
            min={0}
            max={100}
          />
          <Progress value={bentoAuto ? bentoProgress[0] : null} tone="accent" label={t('演练进度条', 'Stage progress')} />
        </div>
      </Card>

      <Card className="bento-card" padding="md">
        <div className="bento-card__head">
          <div>
            <h3>{t('表单与快速检索', 'Forms & instant lookup')}</h3>
            <p>{t('3px 焦点光环、一键清除与分组组合框。', '3px focus halo, one-click clear, and grouped combobox.')}</p>
          </div>
        </div>
        <div className="bento-form-stack">
          <Input
            aria-label={t('示例搜索输入', 'Sample search input')}
            prefix={<Search size={15} />}
            clearable
            clearLabel={t('清空输入', 'Clear input')}
            value={bentoInput}
            onChange={event => setBentoInput(event.target.value)}
            onClear={() => setBentoInput('')}
            placeholder={t('输入关键词体验聚焦光环…', 'Type to try focus halo…')}
          />
          <Combobox
            label={t('快速直达组件文档', 'Jump to component doc')}
            placeholder={t('挑选组件直达文档页…', 'Pick a component to jump…')}
            searchPlaceholder={t('筛选组件…', 'Filter components…')}
            emptyText={t('无匹配组件', 'No matches')}
            options={jumpOptions}
            value={bentoJump}
            onValueChange={next => {
              setBentoJump(next);
              window.location.hash = `#/components/${next}`;
            }}
          />
          <div className="bento-check-row">
            <Checkbox checked={bentoChecks.a11y} onChange={event => setBentoChecks(prev => ({ ...prev, a11y: event.target.checked }))}>{t('WCAG 对比度', 'WCAG contrast')}</Checkbox>
            <Checkbox checked={bentoChecks.zeroDep} onChange={event => setBentoChecks(prev => ({ ...prev, zeroDep: event.target.checked }))}>{t('零多余依赖', 'Zero extra deps')}</Checkbox>
          </div>
        </div>
      </Card>

      <Card className="bento-card" padding="md">
        <div className="bento-card__head">
          <div>
            <h3>{t('双极表面材质对照', 'Dual-surface parity')}</h3>
            <p>{t('同一套语义 Token 在微冷陶瓷浅色与三层炭黑下自动映射。', 'One semantic token graph mapped cleanly across ceramic light and charcoal dark.')}</p>
          </div>
        </div>
        <div className="bento-theme-pair">
          <Theme theme="light" className="bento-theme-tile">
            <span className="bento-theme-tile__tag">Light</span>
            <strong>{t('陶瓷浅色', 'Ceramic')}</strong>
            <div className="bento-theme-tile__bar"><span className="bento-pill-primary" /><span className="bento-pill-soft" /></div>
          </Theme>
          <Theme theme="dark" className="bento-theme-tile">
            <span className="bento-theme-tile__tag">Dark</span>
            <strong>{t('三层炭黑', 'Charcoal')}</strong>
            <div className="bento-theme-tile__bar"><span className="bento-pill-primary" /><span className="bento-pill-soft" /></div>
          </Theme>
        </div>
      </Card>

      <Card className="bento-card bento-card--wide" padding="md">
        <div className="bento-card__head">
          <div>
            <h3>{t('企业级体系与诚实双轨', 'Enterprise breadth & honest status')}</h3>
            <p>{t('已覆盖数据引擎、日期时间、多级导航、树形选择与灯箱排版，按真实页面采用诚实标注状态。', 'Covers DataTable, date/time pickers, NavMenu, TreeSelect, and lightbox media with honest adoption status.')}</p>
          </div>
          <div className="bento-quick-actions">
            {onCommand && <Button size="sm" variant="secondary" onClick={onCommand}><CommandIcon size={14} aria-hidden="true" />⌘K</Button>}
            <Button size="sm" asChild><a href="#/playground">{t('打开演练场', 'Open playground')}<ArrowRight size={14} aria-hidden="true" /></a></Button>
          </div>
        </div>
        <div className="bento-metrics">
          <div className="bento-metric">
            <Statistic
              title={t('共享组件条目', 'Catalog entries')}
              value={componentCatalog.length}
            />
          </div>
          <div className="bento-metric">
            <Statistic
              title={t('稳定 / 预览双轨', 'Stable / preview')}
              value={`${stableCount} / ${previewCount}`}
            />
          </div>
          <div className="bento-metric">
            <Statistic
              title={t('外部日期/图标强依赖', 'Extra runtime deps')}
              value={0}
            />
          </div>
        </div>
        <div className="bento-tags">
          <Tag>DataTable</Tag>
          <Tag>DateRangePicker</Tag>
          <Tag>TreeSelect</Tag>
          <Tag>Cascader</Tag>
          <Tag>NavMenu</Tag>
          <Tag>Steps</Tag>
          <Tag>Image Lightbox</Tag>
          <Tag>Theme Studio</Tag>
        </div>
      </Card>
    </div>

    <div className="overview-section-head"><h2>{t('设计系统', 'Design system')}</h2><a className="overview-link" href="#/catalog">{t('全部组件', 'All components')}<ArrowRight size={16} aria-hidden="true" /></a></div>
    <div className="overview-card-grid overview-card-grid--four">{system.map(({ href, icon: Icon, title, text, meta }) => <Card asChild key={href} padding="sm"><a className="overview-card" href={href}>
      <div className="overview-card-icon"><Icon size={20} aria-hidden="true" /></div><div><h3>{title}</h3><p>{text}</p><code>{meta}</code></div><ArrowUpRight className="overview-card-arrow" size={18} aria-hidden="true" />
    </a></Card>)}</div>

    <div className="overview-section-head"><h2>{t('Workbench 演示工作台', 'Workbench demo')}</h2><span>{t('真实业务承载范例 · 本地合成数据', 'Real-page adoption showcase · Local synthetic data')}</span></div>
    <div className="overview-demo-grid">{demo.map(({ href, icon: Icon, title, text }) => <Card asChild key={href} padding="sm"><a className="overview-demo" href={href}>
      <div className="overview-card-icon"><Icon size={18} aria-hidden="true" /></div><div><h3>{title}</h3><p>{text}</p></div><ArrowUpRight className="overview-card-arrow" size={16} aria-hidden="true" />
    </a></Card>)}</div>
    <div className="overview-footer-spacer" aria-hidden="true" />
    <footer className="overview-footer">
      <BrandArt
        variant={locale === 'en' ? 'sig-english' : 'sig-bilingual'}
        className="overview-footer-signature"
        alt={t('萝卜智能', 'Radish Intelligence')}
      />
      <div className="overview-footer-meta">
        <span>{t(`工作区最新 / next · v${siteVersion}`, `Workspace latest / next · v${siteVersion}`)}</span>
        <span>{t('React 19 · 语义 Token · 零冗余依赖', 'React 19 · Semantic tokens · Zero extra deps')}</span>
        <a href="https://github.com/RadishIntelligence/RadishUI">{t('项目文档', 'Project docs')} ↗</a>
      </div>
    </footer>
  </section>;
}
