import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Button, CommandDialog, ConfigProvider, ConfirmDialog, Dialog, InlineAlert,
  Spin, Toaster, enUS, toast, zhCN, type CommandItem,
} from '@radishintelligence/radish-ui-react';
import { Shell } from './Shell';
import { BrandArt } from './BrandMark';
import { SettingsPage } from './SettingsPage';
import { ResourcesPage } from './ResourcesPage';
import { ArticlePage } from './ArticlePage';
const CatalogPage = lazy(() => import('./CatalogPage').then(module => ({ default: module.CatalogPage })));
const ComponentDetailPage = lazy(() => import('./ComponentDetailPage').then(module => ({ default: module.ComponentDetailPage })));
const PatternsPage = lazy(() => import('./PatternsPage').then(module => ({ default: module.PatternsPage })));
const PatternDetailPage = lazy(() => import('./PatternDetailPage').then(module => ({ default: module.PatternDetailPage })));
const ChangelogPage = lazy(() => import('./ChangelogPage').then(module => ({ default: module.ChangelogPage })));
const SearchPage = lazy(() => import('./SearchPage').then(module => ({ default: module.SearchPage })));
const IconsPage = lazy(() => import('./IconsPage').then(module => ({ default: module.IconsPage })));
const PlaygroundPage = lazy(() => import('./PlaygroundPage').then(module => ({ default: module.PlaygroundPage })));
const AssistantPage = lazy(() => import('./AssistantPage').then(module => ({ default: module.AssistantPage })));
import { FoundationsPage } from './FoundationsPage';
import { OverviewPage } from './OverviewPage';
import { PlatformsPage } from './PlatformsPage';
import { ThemeStudio, type AccentPreset, type RadiusPreset } from './ThemeStudio';
import { defaultPreferences, isResources, parseRoute, type Preferences, type Resource } from './model';
import { componentCatalog, findComponent, groupLabel } from './component-catalog';
import { patternCatalog } from './pattern-catalog';
import { findPatternTitle } from './pattern-titles';
import { readPreferences, readStored, storageKeys, writeStored } from './storage';

export function App() {
  const [initialPreferences] = useState(() => readPreferences());
  const [preferences, setPreferences] = useState(initialPreferences.value ?? defaultPreferences);
  const [preferenceError, setPreferenceError] = useState(initialPreferences.error);
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  const [collapsed, setCollapsed] = useState(false);
  const [resources, setResources] = useState<Resource[] | undefined>();
  const [resourceError, setResourceError] = useState<string>();
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [externalChange, setExternalChange] = useState(false);
  const [conflictOpen, setConflictOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [assistantPrompt, setAssistantPrompt] = useState<string | undefined>();
  const [accent, setAccent] = useState<AccentPreset>(() => (typeof document !== 'undefined' ? (document.documentElement.dataset.rdAccent as AccentPreset | undefined) ?? 'jade' : 'jade'));
  const [radius, setRadius] = useState<RadiusPreset>(() => (typeof document !== 'undefined' ? (document.documentElement.dataset.rdRadius as RadiusPreset | undefined) ?? 'md' : 'md'));
  const [dirty, setDirty] = useState(false);
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;
  const updateDirty = useCallback((value: boolean) => { dirtyRef.current = value; setDirty(value); }, []);
  const currentHash = useRef(window.location.hash);
  const [pendingNavigation, setPendingNavigation] = useState<string>();
  const main = useRef<HTMLElement>(null);
  const t = useCallback((zh: string, en: string) => preferences.locale === 'en' ? en : zh, [preferences.locale]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      document.documentElement.dataset.rdTheme = preferences.theme === 'system' ? media.matches ? 'dark' : 'light' : preferences.theme;
      document.documentElement.dataset.density = preferences.density;
      document.documentElement.lang = preferences.locale === 'en' ? 'en' : 'zh-CN';
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [preferences]);

  useEffect(() => {
    const en = preferences.locale === 'en';
    const image = en
      ? 'https://ui.radishx.com/social/og-1200x630-en-light.png'
      : 'https://ui.radishx.com/social/og-1200x630-light.png';
    const alt = en
      ? 'RadishUI shared design system. Start with a button.'
      : 'RadishUI 共享设计系统。从一个按钮开始。';
    document.querySelector('meta[property="og:image"]')?.setAttribute('content', image);
    document.querySelector('meta[property="og:image:alt"]')?.setAttribute('content', alt);
    document.querySelector('meta[name="twitter:image"]')?.setAttribute('content', image);
  }, [preferences.locale]);

  useEffect(() => {
    if (accent === 'jade') delete document.documentElement.dataset.rdAccent;
    else document.documentElement.dataset.rdAccent = accent;
  }, [accent]);

  useEffect(() => {
    if (radius === 'md') delete document.documentElement.dataset.rdRadius;
    else document.documentElement.dataset.rdRadius = radius;
  }, [radius]);

  useEffect(() => {
    let active = true;
    setResourceError(undefined);
    import('./seed').then(({ initialResources }) => {
      if (!active) return;
      const stored = readStored(storageKeys.resources, isResources);
      setResourceError(stored.error);
      setResources(stored.error ? undefined : stored.value ?? initialResources);
    }).catch(error => {
      if (active) setResourceError(error instanceof Error ? error.message : String(error));
    });
    return () => { active = false; };
  }, [loadAttempt]);

  useEffect(() => {
    const onHashChange = () => {
      const nextHash = window.location.hash;
      const next = parseRoute(nextHash);
      const previous = parseRoute(currentHash.current);
      if (dirtyRef.current && (next.page !== previous.page || next.resourceId !== previous.resourceId || next.componentId !== previous.componentId || next.patternId !== previous.patternId || next.catalog !== previous.catalog)) {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${currentHash.current}`);
        setPendingNavigation(nextHash);
        return;
      }
      currentHash.current = nextHash;
      setRoute(next);
    };
    const onBeforeUnload = (event: BeforeUnloadEvent) => { if (dirtyRef.current) { event.preventDefault(); event.returnValue = ''; } };
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || Object.values(storageKeys).includes(event.key as typeof storageKeys[keyof typeof storageKeys])) {
        setExternalChange(true); setConflictOpen(true);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('beforeunload', onBeforeUnload);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  useEffect(() => { main.current?.scrollTo({ top: 0 }); main.current?.focus({ preventScroll: true }); }, [route.page, route.resourceId ?? 'welcome', route.componentId, route.patternId, route.catalog]);
  // The legacy single-page reference was retired after every entry gained a dedicated
  // page; keep its old links working and canonicalise the hash to the catalog route.
  useEffect(() => {
    if (!route.catalog || !/^#\/components\/?$/.test(window.location.hash)) return;
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#/catalog`);
  }, [route.catalog]);
  useEffect(() => {
    const pattern = route.patternId ? findPatternTitle(route.patternId) : undefined;
    const title = route.catalog ? t('组件目录', 'Component catalog')
      : route.componentId ? findComponent(route.componentId)?.name ?? t('组件用法', 'Components')
        : pattern ? (preferences.locale === 'en' ? pattern.en : pattern.zh)
          : {
            resources: t('资源库', 'Resources'),
            settings: t('外观与偏好', 'Preferences'),
            document: t('文档', 'Document'),
            overview: t('概览', 'Overview'),
            components: t('组件用法', 'Components'),
            patterns: t('模式', 'Patterns'),
            foundations: t('视觉基础', 'Foundations'),
            platforms: t('平台与接入', 'Platforms'),
            changelog: t('变更记录', 'Changelog'),
            icons: t('图标参考', 'Icon reference'),
            search: t('搜索', 'Search'),
            playground: t('综合演练场', 'Enterprise playground'),
            assistant: t('组件助手工作台', 'Component assistant'),
          }[route.page];
    document.title = `${title} · RadishUI`;
  }, [route.page, route.catalog, route.componentId, route.patternId, preferences.locale, t]);

  function notify(message: string, enabled = preferences.notifications) {
    if (!enabled) return;
    toast.success(message);
  }
  function savePreferences(next: Preferences, silent = false) {
    if (externalChange) return t('其他标签页已更新，请重新载入后再保存。', 'Another tab made changes. Reload before saving.');
    const error = writeStored(storageKeys.preferences, next, 3);
    if (!error) {
      setPreferences(next);
      setPreferenceError(undefined);
      if (!silent) notify(next.locale === 'en' ? 'Preferences saved in this browser' : '偏好已保存到当前浏览器', next.notifications);
    }
    return error;
  }
  function saveResources(next: Resource[]) {
    if (externalChange) return t('其他标签页已更新，请重新载入后再保存。', 'Another tab made changes. Reload before saving.');
    const error = writeStored(storageKeys.resources, next);
    if (!error) { setResources(next); setResourceError(undefined); }
    return error;
  }

  function updateQuickPreference<K extends keyof Preferences>(key: K, value: Preferences[K], silent = false) {
    if (dirty) { setPreferenceError(t('请先保存或取消当前更改，再切换快捷外观。', 'Save or cancel your edits before using the appearance shortcut.')); return; }
    const error = savePreferences({ ...preferences, [key]: value }, silent);
    if (error) setPreferenceError(error);
  }

  function resetStudio() {
    setAccent('jade');
    setRadius('md');
    if (!dirty && (preferences.theme !== 'system' || preferences.density !== 'standard')) {
      const error = savePreferences({ ...preferences, theme: 'system', density: 'standard' }, true);
      if (error) setPreferenceError(error);
    }
  }

  function toggleTheme() {
    const next = document.documentElement.dataset.rdTheme === 'dark' ? 'light' : 'dark';
    updateQuickPreference('theme', next);
  }

  const commandItems = useMemo<readonly CommandItem[]>(() => {
    const navigate = (hash: string) => () => { window.location.hash = hash; };
    const actionGroup = t('快捷操作', 'Quick actions');
    const pageGroup = t('页面', 'Pages');
    const patternGroup = t('模式', 'Patterns');
    const componentGroup = t('组件', 'Components');
    return [
      { id: 'action:theme', group: actionGroup, label: t('切换明暗外观', 'Toggle light / dark theme'), keywords: ['theme', 'dark', 'light', '主题', '暗色', '浅色'], onSelect: toggleTheme },
      { id: 'action:search', group: actionGroup, label: t('前往完整站点搜索', 'Open full site search'), keywords: ['search', '搜索'], onSelect: navigate('#/search') },
      { id: 'page:overview', group: pageGroup, label: t('概览', 'Overview'), keywords: ['home', '首页'], onSelect: navigate('#/overview') },
      { id: 'page:foundations', group: pageGroup, label: t('视觉基础', 'Foundations'), keywords: ['tokens', 'color', '颜色', '组织标识', '品牌色板', 'brand palette'], onSelect: navigate('#/foundations') },
      { id: 'page:catalog', group: pageGroup, label: t('组件目录', 'Component catalog'), keywords: ['components', '目录'], onSelect: navigate('#/catalog') },
      { id: 'page:playground', group: pageGroup, label: t('综合演练场', 'Enterprise playground'), keywords: ['playground', 'demo', '演练场', '企业级'], onSelect: navigate('#/playground') },
      { id: 'page:assistant', group: pageGroup, label: t('组件助手工作台', 'Component assistant'), keywords: ['assistant', 'agent', 'ai', '助手', '对话', '指令'], onSelect: navigate('#/assistant') },
      { id: 'page:patterns', group: pageGroup, label: t('模式', 'Patterns'), keywords: ['recipes', '组合'], onSelect: navigate('#/patterns') },
      { id: 'page:icons', group: pageGroup, label: t('图标参考', 'Icon reference'), keywords: ['icons', 'lucide'], onSelect: navigate('#/icons') },
      { id: 'page:changelog', group: pageGroup, label: t('变更记录', 'Changelog'), keywords: ['releases', '版本'], onSelect: navigate('#/changelog') },
      { id: 'page:platforms', group: pageGroup, label: t('平台与接入', 'Platforms'), keywords: ['packages', '接入'], onSelect: navigate('#/platforms') },
      { id: 'page:resources', group: pageGroup, label: t('资源库', 'Resources'), keywords: ['workbench', '演示'], onSelect: navigate('#/resources') },
      { id: 'page:document', group: pageGroup, label: t('文档', 'Documents'), keywords: ['article', '阅读'], onSelect: navigate('#/document') },
      { id: 'page:settings', group: pageGroup, label: t('偏好设置', 'Preferences'), keywords: ['settings', '偏好'], onSelect: navigate('#/settings') },
      ...patternCatalog.map(pattern => ({
        id: `pattern:${pattern.id}`,
        group: patternGroup,
        label: preferences.locale === 'en' ? pattern.title.en : pattern.title.zh,
        description: preferences.locale === 'en' ? pattern.summary.en : pattern.summary.zh,
        keywords: [pattern.id, pattern.title.zh, pattern.title.en],
        onSelect: navigate(`#/patterns/${pattern.id}`),
      })),
      ...componentCatalog.map(component => ({
        id: `component:${component.id}`,
        group: componentGroup,
        label: component.name,
        description: groupLabel(component.group, preferences.locale),
        keywords: [component.id, component.summary, component.summaryEn],
        onSelect: navigate(`#/components/${component.id}`),
      })),
    ];
  }, [preferences, dirty, t]);

  const themeStudio = <ThemeStudio
    theme={preferences.theme}
    accent={accent}
    radius={radius}
    density={preferences.density}
    locale={preferences.locale}
    onThemeChange={next => updateQuickPreference('theme', next, true)}
    onAccentChange={setAccent}
    onRadiusChange={setRadius}
    onDensityChange={next => updateQuickPreference('density', next, true)}
    onLocaleChange={next => updateQuickPreference('locale', next, true)}
    onReset={resetStudio}
    t={t}
  />;

  return <ConfigProvider locale={preferences.locale === 'en' ? enUS : zhCN}>
    <Shell page={route.page} collapsed={collapsed} onCollapse={() => setCollapsed(!collapsed)} onHelp={() => setHelpOpen(true)} onCommand={() => setCommandOpen(true)} t={t}
    notice={<Toaster position="bottom-right" label={t('通知', 'Notification')} closeLabel={t('关闭通知', 'Dismiss notification')} />}
    themeStudio={themeStudio}
    onTheme={toggleTheme}>
    <main className={`workspace-main ${route.page === 'resources' ? 'is-fixed-page' : ''}`} id="main" tabIndex={-1} ref={main}>
      {preferenceError && <InlineAlert tone="danger" title={t('偏好未能读取或保存', 'Preferences could not be read or saved')}>{preferenceError} <Button variant="secondary" size="sm" onClick={() => {
        const error = savePreferences(preferences); if (error) setPreferenceError(error);
      }}>{t('重新保存当前偏好', 'Save current preferences again')}</Button></InlineAlert>}
      {route.page === 'overview' && <OverviewPage
        t={t}
        locale={preferences.locale}
        accent={accent}
        onAccentChange={setAccent}
        onCommand={() => setCommandOpen(true)}
        onLaunchAssistant={prompt => {
          setAssistantPrompt(prompt);
          window.location.hash = '#/assistant';
        }}
      />}
      <Suspense fallback={<div className="page-loading"><Spin size="sm" tip={t('正在加载组件文档…', 'Loading component docs…')} /></div>}>
        {route.catalog && <CatalogPage t={t} locale={preferences.locale} />}
        {route.page === 'components' && route.componentId && <ComponentDetailPage id={route.componentId} section={route.componentSection} scrollRoot={main} t={t} locale={preferences.locale} />}
        {route.page === 'patterns' && !route.patternId && <PatternsPage t={t} locale={preferences.locale} />}
        {route.page === 'patterns' && route.patternId && <PatternDetailPage id={route.patternId} section={route.patternSection} scrollRoot={main} t={t} locale={preferences.locale} />}
        {route.page === 'playground' && <PlaygroundPage t={t} locale={preferences.locale} />}
        {route.page === 'assistant' && <AssistantPage
          t={t}
          locale={preferences.locale}
          initialPrompt={assistantPrompt}
          onInitialPromptConsumed={() => setAssistantPrompt(undefined)}
          onApplyAppearance={(nextTheme, nextAccent) => {
            updateQuickPreference('theme', nextTheme, true);
            setAccent(nextAccent);
          }}
        />}
      </Suspense>
      {route.page === 'foundations' && <FoundationsPage t={t} accent={accent} radius={radius} onAccentChange={setAccent} onRadiusChange={setRadius} />}
      {route.page === 'platforms' && <PlatformsPage t={t} locale={preferences.locale} />}
      <Suspense fallback={<div className="page-loading"><Spin size="sm" tip={t('正在加载页面…', 'Loading page…')} /></div>}>
        {route.page === 'changelog' && <ChangelogPage t={t} />}
        {route.page === 'icons' && <IconsPage t={t} locale={preferences.locale} />}
        {route.page === 'search' && <SearchPage t={t} locale={preferences.locale} />}
      </Suspense>
      {route.page === 'settings' && <SettingsPage preferences={preferences} save={savePreferences} t={t} onDirtyChange={updateDirty} />}
      {route.page === 'resources' && <ResourcesPage resources={resources} error={resourceError} save={saveResources} retry={() => setLoadAttempt(loadAttempt + 1)} t={t} locale={preferences.locale} density={preferences.density} pageSize={preferences.pageSize} notify={notify} />}
      {route.page === 'document' && <ArticlePage key={route.resourceId ?? 'welcome'} resourceId={route.resourceId} resources={resources} resourcesError={resourceError}
        retry={() => setLoadAttempt(loadAttempt + 1)} preferences={preferences} section={route.section} scrollRoot={main} t={t} notify={notify} onDirtyChange={updateDirty} externalChange={externalChange} />}
    </main>
    <Dialog open={conflictOpen && externalChange} onOpenChange={setConflictOpen} title={t('其他标签页已更新本地数据', 'Local data changed in another tab')}
      description={t('重新载入会放弃当前未保存的更改。', 'Reloading discards unsaved changes.')} closeLabel={t('关闭', 'Close')}
      footer={<><Button variant="secondary" onClick={() => setConflictOpen(false)}>{t('稍后处理', 'Later')}</Button>
        <Button onClick={() => window.location.reload()}>{t('重新载入', 'Reload')}</Button></>}>
      <p>{t('当前页面已阻止覆盖写入，避免覆盖另一个标签页保存的内容。重新载入后会使用最新数据。', 'Saving is blocked here so the other tab’s changes are not overwritten. Reload to continue with the latest data.')}</p>
    </Dialog>
    <Dialog open={helpOpen} onOpenChange={setHelpOpen} title={t('关于演示空间', 'About the demo space')} closeLabel={t('关闭', 'Close')}>
      <div className="help-content">
        <div className="help-brand">
          <BrandArt variant="vertical" alt="RadishUI" />
        </div>
        <p>
          {t(
            '这里使用合成资源与示例成员。资源、文档和偏好仅保存在当前浏览器，不会发送到产品服务，也没有真实账号登录。',
            'This space uses synthetic resources and a demo member. Resources, documents and preferences are saved only in this browser. There is no product service or real sign-in.',
          )}
        </p>
        <p>{t('你可以尝试搜索、筛选、新建资源、编辑文档和切换外观。浏览器清除站点数据后，本地修改也会移除。', 'Try searching, filtering, creating resources, editing documents and changing appearance. Clearing site data also removes your local changes.')}</p>
        <div className="help-links">
          <a className="text-link" href="https://github.com/RadishIntelligence/RadishUI">{t('查看 RadishUI 项目', 'View the RadishUI project')} ↗</a>
          <a className="text-link" href={`${import.meta.env.BASE_URL}third-party-notices.txt`}>{t('第三方许可声明', 'Third-party license notices')}</a>
        </div>
        <div className="help-signature">
          <BrandArt
            variant={preferences.locale === 'en' ? 'sig-english' : 'sig-bilingual'}
            alt={t('萝卜智能', 'Radish Intelligence')}
          />
        </div>
      </div>
    </Dialog>
    <ConfirmDialog open={pendingNavigation !== undefined} onOpenChange={open => { if (!open) setPendingNavigation(undefined); }} title={t('放弃未保存的更改？', 'Discard unsaved changes?')}
      description={t('离开此页后，当前未保存的修改会丢失。', 'Your unsaved edits will be lost when you leave this page.')} closeLabel={t('关闭', 'Close')}
      confirmLabel={t('放弃并离开', 'Discard & leave')} cancelLabel={t('继续编辑', 'Keep editing')} tone="danger"
      onConfirm={() => {
        const destination = pendingNavigation; setPendingNavigation(undefined); dirtyRef.current = false; setDirty(false);
        if (destination !== undefined) window.location.hash = destination;
      }}>
      <p>{t('已经保存的内容不会受影响。', 'Saved content is not affected.')}</p>
    </ConfirmDialog>
    <CommandDialog
      open={commandOpen}
      onOpenChange={setCommandOpen}
      title={t('快捷命令面板', 'Command palette')}
      label={t('快捷命令', 'Commands')}
      placeholder={t('搜索页面、组件或快捷操作…', 'Search pages, components, or actions…')}
      emptyText={t('没有匹配的命令', 'No matching commands')}
      items={commandItems}
    />
  </Shell>
  </ConfigProvider>;
}
