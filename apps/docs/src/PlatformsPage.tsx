import { Accordion, Card, DescriptionList, StatusBadge, Table, Tag, TypographyText } from '@radishintelligence/radish-ui-react';
import { ArrowUpRight, Boxes, Code2, Layers, Package } from 'lucide-react';
import type { Locale, Translate } from './model';
import { PageHeader } from './PageHeader';
import { DocCode } from './doc-tools';
import { latestReleaseTag, latestReleaseUrl, siteVersion } from './site-version';
import { componentCatalog } from './component-catalog';
import { themeInitCode } from './theme-init-code';
import { themeHighlightedCode } from './theme-code.generated';
import './component-site.css';
import './site-pages.css';

export function PlatformsPage({ t, locale = 'zh-CN' }: { t: Translate; locale?: Locale }) {
  const primitiveCount = componentCatalog.filter(item => item.group === 'primitives').length;
  const componentCount = componentCatalog.length - primitiveCount;
  const platforms = [
    {
      icon: Package,
      title: 'Tokens',
      text: t(
        'JSON 单一来源，生成 CSS 语义变量；颜色、字体、间距、圆角与状态共用一套角色。',
        'A single JSON source generates CSS semantic variables for color, type, space, radius, and state.',
      ),
      status: t('已建立', 'Established'),
      tone: 'success' as const,
      href: 'https://github.com/RadishIntelligence/RadishUI/tree/master/packages/tokens',
    },
    {
      icon: Code2,
      title: 'React',
      text: t(
        `${componentCount} 个共享组件与 ${primitiveCount} 个页面原语，展示站直接引用 workspace 源码；${siteVersion} 已发布到受限 GitHub Packages。`,
        `The preview imports ${componentCount} shared components and ${primitiveCount} page primitives directly from the workspace; ${siteVersion} is published on restricted GitHub Packages.`,
      ),
      status: t('受限发行', 'Restricted release'),
      tone: 'success' as const,
      href: '#/catalog',
    },
    {
      icon: Layers,
      title: 'Flutter',
      text: t(
        '规划中的主题与组件适配边界；等真实试点、范围和产物格式确认后再建立代码目录。',
        'Planned theme and component adapter boundary; code directory will be created once a real pilot, scope, and output format are confirmed.',
      ),
      status: t('待建设', 'Planned'),
      tone: 'neutral' as const,
      href: 'https://github.com/RadishIntelligence/RadishUI/blob/master/docs/planning/flutter-boundary.md',
    },
  ] as const;

  const packageSpecs = [
    { label: 'Registry', value: <TypographyText code copyable>npm.pkg.github.com</TypographyText> },
    {
      label: t('React 包', 'React package'),
      value: <TypographyText code copyable>@radishintelligence/radish-ui-react</TypographyText>,
    },
    {
      label: t('Tokens 包', 'Tokens package'),
      value: <TypographyText code copyable>@radishintelligence/radish-ui-tokens</TypographyText>,
    },
    {
      label: t('最近发行', 'Latest release'),
      value: <a className="platform-inline-link" href={latestReleaseUrl}>
        <code>v{siteVersion}</code> ({latestReleaseTag} ↗)
      </a>,
    },
    { label: t('支持范围', 'Runtime support'), value: 'React 19 · ESM · TypeScript · CSS' },
    { label: t('运行依赖', 'Runtime deps'), value: <code>radix-ui · tokens</code> },
  ];

  const boundaries = [
    {
      title: t('设计系统负责', 'Owned by RadishUI'),
      text: t('语义 token、视觉层级、通用交互组件与可访问性状态。', 'Semantic tokens, visual hierarchy, shared interactive components, and accessibility states.'),
    },
    {
      title: t('产品侧负责', 'Owned by products'),
      text: t('业务数据、接口请求、身份权限、路由与领域组件。', 'Business data, API requests, auth and permissions, routing, and domain components.'),
    },
    {
      title: t('显式版本升级', 'Explicit upgrades'),
      text: t('消费方按固定版本升级生效并保留回滚路径，不自动改写产品。', 'Consumers upgrade on pinned versions with rollback paths rather than receiving silent overrides.'),
    },
  ] as const;

  return <section className="platforms-page">
    <PageHeader title={t('平台与接入', 'Platforms & adoption')} back={{ href: '#/overview', label: t('概览', 'Overview') }} />
    <div className="platforms-grid">
      {platforms.map(({ icon: Icon, title, text, status, tone, href }) => <Card asChild key={title}>
        <a className="platform-card" href={href}>
          <div className="platform-card-head">
            <span className="platform-icon"><Icon size={20} aria-hidden="true" /></span>
            <StatusBadge tone={tone}>{status}</StatusBadge>
          </div>
          <h2>{title}</h2>
          <p>{text}</p>
          <span className="platform-link">{t('查看范围', 'View scope')}<ArrowUpRight size={16} aria-hidden="true" /></span>
        </a>
      </Card>)}
    </div>
    <div className="overview-section-head">
      <h2>{t('接入与边界', 'Adoption & boundaries')}</h2>
      <a className="overview-link" href="https://github.com/RadishIntelligence/RadishUI/tree/master/docs">
        {t('阅读架构与接入文档', 'Read architecture and adoption docs')}
        <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </div>
    <div className="platform-details-grid">
      <Card className="platform-detail-card">
        <div className="platform-detail-head">
          <h3>{t('包坐标与支持范围', 'Package coordinates & support')}</h3>
          <StatusBadge tone="info">{t('受限通道', 'Restricted')}</StatusBadge>
        </div>
        <DescriptionList items={packageSpecs} />
        <div className="platform-tags">
          <Tag>GitHub Packages</Tag>
          <Tag>@radishintelligence</Tag>
          <Tag>ESM + DTS</Tag>
          <Tag>{t('内置基础图标', 'Bundled UI icons')}</Tag>
        </div>
      </Card>
      <Card className="platform-detail-card">
        <div className="platform-detail-head">
          <h3>{t('职责分工与升级', 'Responsibilities & upgrades')}</h3>
        </div>
        <ul className="platform-rules">
          {boundaries.map(item => <li key={item.title}>
            <strong>{item.title}</strong>
            <span>{item.text}</span>
          </li>)}
        </ul>
      </Card>
    </div>
    <Card className="platform-detail-card platform-matrix-card">
      <div className="platform-detail-head">
        <h3>{t('运行时与产物支持矩阵', 'Runtime & artifact support matrix')}</h3>
        <Tag>v{siteVersion}</Tag>
      </div>
      <Table label={t('运行时与产物支持矩阵', 'Runtime and artifact support matrix')} stickyHeader={false} density="compact">
        <thead>
          <tr>
            <th scope="col">{t('包 / 平台', 'Package / platform')}</th>
            <th scope="col">{t('当前状态', 'Status')}</th>
            <th scope="col">{t('产物格式', 'Artifact formats')}</th>
            <th scope="col">{t('验证范围', 'Verified scope')}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>radish-ui-tokens</code></td>
            <td><StatusBadge tone="success">{t('已建立', 'Established')}</StatusBadge></td>
            <td>CSS / Tailwind v4 / DTCG JSON / TS</td>
            <td>{t('224 组 WCAG 2.1 对比度门禁', '224 WCAG 2.1 contrast pairs')}</td>
          </tr>
          <tr>
            <td><code>radish-ui-react</code></td>
            <td><StatusBadge tone="success">{t('受限发行', 'Restricted')}</StatusBadge></td>
            <td>ESM / DTS / <code>@layer radish</code></td>
            <td>{t('React 19 客户端 + Node SSR 烟雾', 'React 19 client + Node SSR smoke')}</td>
          </tr>
          <tr>
            <td>Flutter</td>
            <td><StatusBadge tone="neutral">{t('暂缓', 'Deferred')}</StatusBadge></td>
            <td>{t('待试点确认', 'Pending pilot')}</td>
            <td>{t('需真实试点与独立验收', 'Requires real pilot & verification')}</td>
          </tr>
        </tbody>
      </Table>
    </Card>
    <Card className="platform-detail-card platform-theme-card">
      <div className="platform-detail-head">
        <h3>{t('主题初始化与 theme-color 同步', 'Theme initialization & theme-color sync')}</h3>
        <Tag>FOUC-free</Tag>
      </div>
      <DocCode
        code={themeInitCode[locale === 'en' ? 'en' : 'zh']}
        html={themeHighlightedCode[locale === 'en' ? 'en' : 'zh']}
        label={t('复制主题初始化范例', 'Copy theme initialization snippet')}
        t={t}
      />
    </Card>
    <Card className="platform-detail-card platform-faq-card">
      <div className="platform-detail-head">
        <h3>{t('接入与升级常见问题', 'Adoption & upgrade FAQ')}</h3>
      </div>
      <Accordion
        type="single"
        collapsible
        items={[
          {
            value: 'pin-version',
            label: t('如何锁定版本并在需要时安全回滚？', 'How do consumers pin versions and roll back safely?'),
            content: t(
              '在消费工程的 package.json 中固定精确日历版本（如 26.12.3），通过 GitHub Packages 作用域配置安装；若新版本出现兼容性问题，切回上一锁定版本即可恢复，不依赖运行时动态拉取。',
              'Pin exact calendar versions (such as 26.12.3) in package.json with scoped GitHub Packages auth; rolling back only requires restoring the previous pinned version.',
            ),
          },
          {
            value: 'css-layer',
            label: t('组件样式如何与 Tailwind CSS v4 或业务样式共存？', 'How do component styles coexist with Tailwind CSS v4 or custom CSS?'),
            content: t(
              '组件样式全部声明在 @layer radish 级联层内，消费方的未分层样式或 Tailwind 工具类优先级天然高于组件默认样式；同时 @radishintelligence/radish-ui-tokens/tailwind.css 提供开箱即用的 @theme 映射。',
              'All component styles live inside @layer radish so unlayered consumer overrides and Tailwind utilities win predictably, and @radishintelligence/radish-ui-tokens/tailwind.css exposes ready-to-use @theme mappings.',
            ),
          },
          {
            value: 'ssr-flutter',
            label: t('当前对 SSR / RSC 与 Flutter 的支持边界是什么？', 'What are the current boundaries for SSR / RSC and Flutter?'),
            content: t(
              'React 包已按模块自动标记 \'use client\' 并通过全部 71 项组件的无 DOM Node renderToString 烟雾门禁，但完整框架级 RSC 水合仍待真实项目验证；Flutter 端处于暂缓状态，待真实试点与产物格式确认后再启动。',
              'The React package emits per-module \'use client\' directives and passes a 71-component Node renderToString smoke gate, while full framework RSC hydration awaits real app verification; Flutter remains deferred until a real pilot is confirmed.',
            ),
          },
        ]}
      />
    </Card>
    <div className="platform-footer-spacer" aria-hidden="true" />
    <div className="platform-footer">
      <a className="platform-footer-link" href="#/changelog">
        {t('工作区最新 / next', 'Workspace latest / next')} · {t('变更记录', 'Changelog')}
      </a>
      <a className="platform-footer-link" href="#/icons">{t('图标参考', 'Icon reference')}</a>
      <span>React 19 · v{siteVersion}</span>
      <span><Boxes size={16} aria-hidden="true" />{t('Flutter 预留', 'Flutter reserved')}</span>
    </div>
  </section>;
}
