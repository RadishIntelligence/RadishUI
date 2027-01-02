import type { ReactNode } from 'react';
import { Avatar, Badge, IconButton, Kbd, Menu, ScrollArea, Tooltip } from '@radishintelligence/radish-ui-react';
import {
  BookOpen, Boxes, Check, ChevronDown, Compass, FileText, FolderOpen, History, Layers,
  LayoutGrid, LifeBuoy, Package, Palette, PanelLeftClose, PanelLeftOpen, Search, Shapes,
  SlidersHorizontal, Sparkles, Star, SunMoon,
} from 'lucide-react';
import { componentCatalog } from './component-catalog';
import { BrandArt } from './BrandMark';
import type { Page, Translate } from './model';

interface ShellProps {
  page: Page; collapsed: boolean; onCollapse(): void; onHelp(): void; onTheme(): void; onCommand(): void;
  t: Translate; notice: ReactNode; themeStudio: ReactNode; children: ReactNode;
}

export function Shell({
  page, collapsed, onCollapse, onHelp, onTheme, onCommand, t, notice, themeStudio, children,
}: ShellProps) {
  const designLinks = [
    { page: 'overview', href: '#/overview', label: t('概览', 'Overview'), Icon: Compass },
    { page: 'foundations', href: '#/foundations', label: t('视觉基础', 'Foundations'), Icon: Palette },
    { page: 'components', href: '#/catalog', label: t('组件目录', 'Component catalog'), Icon: Boxes },
    { page: 'playground', href: '#/playground', label: t('综合演练场', 'Playground'), Icon: LayoutGrid },
    { page: 'patterns', href: '#/patterns', label: t('模式', 'Patterns'), Icon: Layers },
    { page: 'icons', href: '#/icons', label: t('图标参考', 'Icon reference'), Icon: Shapes },
    { page: 'search', href: '#/search', label: t('搜索', 'Search'), Icon: Search },
    { page: 'changelog', href: '#/changelog', label: t('变更记录', 'Changelog'), Icon: History },
    { page: 'platforms', href: '#/platforms', label: t('平台与接入', 'Platforms'), Icon: Package },
  ] as const;
  const links = [
    { page: 'assistant', href: '#/assistant', label: t('组件助手', 'Assistant'), mobile: t('助手', 'Assistant'), Icon: Sparkles },
    { page: 'resources', href: '#/resources', label: t('资源库', 'Resources'), mobile: t('资源', 'Resources'), Icon: FolderOpen },
    { page: 'document', href: '#/document', label: t('文档', 'Documents'), mobile: t('文档', 'Docs'), Icon: FileText },
    { page: 'settings', href: '#/settings', label: t('偏好设置', 'Preferences'), mobile: t('偏好', 'Settings'), Icon: SlidersHorizontal },
  ] as const;
  const mobileLinks = [
    { page: 'overview', href: '#/overview', mobile: t('概览', 'Home'), Icon: Compass },
    ...links,
  ] as const;

  const workspace = <Menu align="start" label={t('当前工作区', 'Current workspace')} trigger={
    <button className="workspace-switch" aria-label={t('工作区菜单', 'Workspace menu')}>
      <Avatar name={t('演示空间', 'Demo space')} fallback={t('演', 'D')} shape="square" size="md" decorative />
      <strong className="rail-label">{t('演示空间', 'Demo space')}</strong>
      <ChevronDown className="rail-label" size={16} />
    </button>
  } items={[
    { id: 'demo', label: t('演示空间', 'Demo space'), icon: <Check />, disabled: true },
    { id: 'playground', label: t('企业级演练场', 'Enterprise playground'), icon: <LayoutGrid />, href: '#/playground' },
    { id: 'help', label: t('关于本地演示', 'About this demo'), icon: <LifeBuoy />, onSelect: onHelp, separatorBefore: true },
  ]} />;

  const account = <Menu label={t('林杏 · 示例成员', 'Lin Xing · Demo member')} trigger={
    <button className="account-switch" aria-label={t('账号菜单', 'Account menu')}>
      <Avatar name={t('林杏', 'Lin Xing')} fallback={t('林', 'L')} size="lg" decorative />
      <span className="account-text rail-label">
        <strong>{t('林杏', 'Lin Xing')}</strong>
        <span>{t('示例成员', 'Demo member')}</span>
      </span>
      <ChevronDown className="rail-label" size={16} />
    </button>
  } items={[
    { id: 'overview', label: t('概览', 'Overview'), icon: <Compass />, href: '#/overview' },
    { id: 'foundations', label: t('视觉基础', 'Foundations'), icon: <Palette />, href: '#/foundations' },
    { id: 'components', label: t('组件目录', 'Component catalog'), icon: <Boxes />, href: '#/catalog' },
    { id: 'playground', label: t('综合演练场', 'Playground'), icon: <LayoutGrid />, href: '#/playground' },
    { id: 'platforms', label: t('平台与接入', 'Platforms'), icon: <Package />, href: '#/platforms' },
    { id: 'preferences', label: t('外观与偏好', 'Appearance & preferences'), icon: <SlidersHorizontal />, href: '#/settings', separatorBefore: true },
    {
      id: 'project',
      label: t('项目文档', 'Project documentation'),
      icon: <BookOpen />,
      href: 'https://github.com/RadishIntelligence/RadishUI/tree/master/docs',
      separatorBefore: true,
    },
  ]} />;

  return <div className={`workbench ${collapsed ? 'is-collapsed' : ''}`}>
    <a className="skip-link" href="#main" onClick={event => {
      event.preventDefault();
      document.getElementById('main')?.focus();
    }}>{t('跳到主要内容', 'Skip to content')}</a>
    <aside className="app-rail" aria-label={t('工作区侧栏', 'Workspace sidebar')}>
      <div className="rail-surface">
        <div className="rail-brand">
          <a className="rail-brand-link" href="#/overview" aria-label="RadishUI">
            <BrandArt variant="compact" className="brand-full" decorative />
            <BrandArt variant="icon-small" className="brand-short" decorative />
          </a>
          <div className="rail-brand-actions">
            <span className="rail-studio">{themeStudio}</span>
            <Tooltip content={t('切换明暗外观', 'Toggle appearance')}>
              <IconButton className="rail-theme" label={t('切换明暗外观', 'Toggle appearance')} onClick={onTheme}>
                <SunMoon />
              </IconButton>
            </Tooltip>
            <Tooltip content={collapsed ? t('展开侧栏', 'Expand sidebar') : t('收起侧栏', 'Collapse sidebar')}>
              <IconButton
                label={collapsed ? t('展开侧栏', 'Expand sidebar') : t('收起侧栏', 'Collapse sidebar')}
                onClick={onCollapse}>
                {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
              </IconButton>
            </Tooltip>
          </div>
        </div>
        <button type="button" className="rail-link rail-command" onClick={onCommand}
          aria-label={t('打开快捷命令面板', 'Open command palette')}
          title={collapsed ? t('快捷命令 (⌘K)', 'Command palette (⌘K)') : undefined}>
          <Search aria-hidden="true" />
          <span className="rail-label">{t('快捷命令', 'Command')}</span>
          <Kbd size="sm" className="rail-kbd rail-label">⌘K</Kbd>
        </button>
        <ScrollArea className="rail-scroll" orientation="vertical" type="hover" fade>
          <div className="rail-scroll-inner">
            <nav className="rail-navigation" aria-label={t('设计系统', 'Design system')}>
              <span className="rail-group-label rail-label">{t('设计系统', 'Design system')}</span>
              {designLinks.map(({ href, page: key, label, Icon }) => <a
                className={`rail-link ${page === key ? 'is-active' : ''}`}
                key={key}
                href={href}
                aria-current={page === key ? 'page' : undefined}
                aria-label={label}
                title={collapsed ? label : undefined}>
                <Icon aria-hidden="true" />
                <span className="rail-label">{label}</span>
                {key === 'components' && <Badge
                  className="rail-badge rail-label"
                  count={componentCatalog.length}
                  tone="neutral"
                />}
              </a>)}
            </nav>
            <div className="rail-divider" aria-hidden="true" />
            <nav className="rail-navigation" aria-label={t('演示工作台', 'Workbench demo')}>
              <span className="rail-group-label rail-label">{t('演示工作台', 'Workbench demo')}</span>
              {links.map(({ href, page: key, label, Icon }) => <a
                className={`rail-link ${page === key ? 'is-active' : ''}`}
                key={key}
                href={href}
                aria-current={page === key ? 'page' : undefined}
                aria-label={label}
                title={collapsed ? label : undefined}>
                <Icon aria-hidden="true" />
                <span className="rail-label">{label}</span>
              </a>)}
            </nav>
            <nav className="rail-favorites" aria-label={t('收藏', 'Favorites')}>
              <span className="rail-group-label rail-label">{t('快速查阅', 'Quick docs')}</span>
              <a className="rail-link" href="#/document/theme-colors"
                aria-label={t('主题与配色', 'Theme & colors')}
                title={collapsed ? t('主题与配色', 'Theme & colors') : undefined}>
                <Star aria-hidden="true" />
                <span className="rail-label">{t('主题与配色', 'Theme & colors')}</span>
              </a>
              <a className="rail-link" href="#/document/control-states"
                aria-label={t('控件状态检查表', 'Control states')}
                title={collapsed ? t('控件状态检查表', 'Control states') : undefined}>
                <Star aria-hidden="true" />
                <span className="rail-label">{t('控件状态检查表', 'Control states')}</span>
              </a>
            </nav>
          </div>
        </ScrollArea>
        <button className="rail-link help-link" onClick={onHelp}
          aria-label={t('帮助与反馈', 'Help & feedback')}
          title={collapsed ? t('帮助与反馈', 'Help & feedback') : undefined}>
          <LifeBuoy aria-hidden="true" />
          <span className="rail-label">{t('帮助与反馈', 'Help & feedback')}</span>
        </button>
        {account}
      </div>
    </aside>
    <section className="workspace-panel" aria-label={t('RadishUI 展示站', 'RadishUI showcase')}>
      <header className="workspace-header">
        <div className="mobile-workspace">{workspace}</div>
        <div className="header-actions">
          <a className="header-search" href="#/search" aria-label={t('打开站点搜索', 'Open site search')}>
            <Search size={18} aria-hidden="true" />
          </a>
          {themeStudio}
          <Tooltip content={t('切换明暗外观', 'Toggle appearance')}>
            <IconButton label={t('切换明暗外观', 'Toggle appearance')} onClick={onTheme}>
              <SunMoon />
            </IconButton>
          </Tooltip>
          <div className="mobile-account">{account}</div>
        </div>
      </header>
      <div className="workspace-notice">{notice}</div>
      {children}
    </section>
    <nav className="mobile-navigation" aria-label={t('底部导航', 'Bottom navigation')}>
      {mobileLinks.map(({ href, page: key, mobile, Icon }) => <a
        key={key}
        className={page === key ? 'is-active' : ''}
        href={href}
        aria-current={page === key ? 'page' : undefined}>
        <Icon aria-hidden="true" />
        <span>{mobile}</span>
      </a>)}
    </nav>
  </div>;
}
