import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { changelog } from '../apps/docs/src/changelog.ts';
import { latestReleaseTag, latestReleaseUrl, siteVersion } from '../apps/docs/src/site-version.ts';
import { componentCatalog, findComponent } from '../apps/docs/src/component-catalog.ts';
import { pilotDocs } from '../apps/docs/src/component-api.generated.ts';
import { buildComponentAiContext } from '../apps/docs/src/component-ai-context.ts';
import { patternCatalog } from '../apps/docs/src/pattern-catalog.ts';
import { iconReference, iconReferenceGroups } from '../apps/docs/src/icon-reference.ts';
import { siteSearchEntries } from '../apps/docs/src/site-search.generated.ts';
import { searchMatchDetail, searchSite, siteSearchKindOrder } from '../apps/docs/src/site-search.ts';
import { buildGeneratedSearch } from './generate-search.mjs';
import * as lucideIcons from 'lucide-react';
import { appendResourceTags, attachmentError, defaultPreferences, filterResources, isArticle, isArticles, isLegacyPreferences, isPreferences, isPreferencesV2, isResources, migratePreferences, migratePreferencesV2, pageCount, parseArticle, parseRoute, resourceAttachmentLimits, resourceTagLimits } from '../apps/docs/src/model.ts';
import { paginationRange, validatePage } from '../packages/react/src/pagination.ts';
import { joinUrl, parseArgs } from '../packages/react/skills/radish-ui/scripts/check-radish-ui-geometry.mjs';

const resource = { id: 'release-notes', name: '发布 Release Notes', kind: 'document', status: 'ready', summary: 'Upgrade guide', creator: '示例成员', updatedAt: '2026-11-04T10:00:00Z', version: 'v1', tags: ['发布'] };

test('icon reference matches lucide-react exports and stays unique', () => {
  assert.ok(iconReference.length >= 30, '图标参考至少覆盖 30 个已使用图标');
  const names = iconReference.map(entry => entry.name);
  assert.equal(new Set(names).size, names.length, '图标名不重复');
  assert.deepEqual([...new Set(iconReference.map(entry => entry.group))].sort(), [...iconReferenceGroups].sort(), '每个分组都有图标');
  for (const entry of iconReference) {
    assert.ok(entry.zh.trim() && entry.en.trim(), entry.name);
    assert.equal(entry.Icon, lucideIcons[entry.name], `${entry.name} 与 lucide-react 导出不一致`);
  }
});


test('site search index covers static content and points at existing pages', () => {
  const ids = siteSearchEntries.map(entry => entry.id);
  assert.equal(new Set(ids).size, ids.length, '站点搜索 id 不重复');
  assert.deepEqual([...new Set(siteSearchEntries.map(entry => entry.kind))].sort(), [...siteSearchKindOrder].sort());
  assert.equal(siteSearchEntries.filter(entry => entry.kind === 'page').length, 12);
  assert.equal(siteSearchEntries.filter(entry => entry.kind === 'pattern').length, patternCatalog.length);
  assert.equal(siteSearchEntries.filter(entry => entry.kind === 'component').length, componentCatalog.length);
  assert.equal(siteSearchEntries.filter(entry => entry.kind === 'icon').length, iconReference.length);
  assert.equal(siteSearchEntries.filter(entry => entry.kind === 'changelog').length, changelog.length);
  const standalone = new Set(['#/overview', '#/catalog', '#/playground', '#/assistant', '#/patterns', '#/foundations', '#/icons', '#/changelog', '#/platforms', '#/resources', '#/settings', '#/document']);
  for (const entry of siteSearchEntries) {
    assert.ok(entry.title.zh.trim() && entry.title.en.trim(), entry.id);
    assert.ok(entry.description.zh.trim() && entry.description.en.trim(), entry.id);
    assert.ok(entry.group.zh.trim() && entry.group.en.trim(), entry.id);
    const parts = entry.href.replace(/^#\//, '').split('/');
    if (parts[0] === 'components' && parts[1]) {
      assert.ok(componentCatalog.some(component => component.id === parts[1] && component.detail), entry.id);
    } else if (parts[0] === 'patterns' && parts[1]) {
      assert.ok(patternCatalog.some(pattern => pattern.id === parts[1]), entry.id);
    } else {
      assert.ok(standalone.has(entry.href), `${entry.id} 链接目标不存在：${entry.href}`);
    }
  }
  for (const component of componentCatalog) {
    assert.ok(ids.includes(`component:${component.id}`), component.id);
    const entry = siteSearchEntries.find(candidate => candidate.id === `component:${component.id}`);
    assert.equal(/[\u4e00-\u9fff]/.test(entry.description.en), false, `${component.id} 的英文搜索说明仍含中文`);
  }
  for (const pattern of patternCatalog) {
    assert.ok(ids.includes(`pattern:${pattern.id}`), pattern.id);
    const entry = siteSearchEntries.find(candidate => candidate.id === `pattern:${pattern.id}`);
    assert.equal(/[一-鿿]/.test(entry.description.en), false, `${pattern.id} 的英文搜索说明仍含中文`);
  }
  for (const icon of iconReference) assert.ok(ids.includes(`icon:${icon.name}`), icon.name);
  for (const entry of changelog) assert.ok(ids.includes(`changelog:${entry.date}`), entry.date);
});

test('site search generated file matches its sources', () => {
  const file = new URL('../apps/docs/src/site-search.generated.ts', import.meta.url);
  assert.equal(readFileSync(file, 'utf8'), buildGeneratedSearch());
});

test('site search matches names, roles, aliases and changelog details', () => {
  assert.equal(searchSite(siteSearchEntries, '').length, siteSearchEntries.length);
  const buttons = searchSite(siteSearchEntries, 'button').map(entry => entry.id);
  assert.ok(buttons.includes('component:button'));
  assert.ok(buttons.includes('component:icon-button'));
  assert.deepEqual(searchSite(siteSearchEntries, 'BUTTON').map(entry => entry.id), buttons);
  assert.deepEqual(searchSite(siteSearchEntries, 'arrow').filter(entry => entry.kind === 'icon').map(entry => entry.id).sort(), ['icon:ArrowLeft', 'icon:ArrowRight', 'icon:ArrowUpRight']);
  assert.ok(searchSite(siteSearchEntries, '表单').some(entry => entry.id === 'component:form'));
  assert.ok(searchSite(siteSearchEntries, '按钮').some(entry => entry.id === 'component:button'));
  assert.equal(searchSite(siteSearchEntries, '品牌色板')[0]?.href, '#/foundations');
  assert.equal(searchSite(siteSearchEntries, 'brand palette', 'en')[0]?.href, '#/foundations');
  assert.ok(searchSite(siteSearchEntries, '表单 校验').some(entry => entry.id === 'component:form'));
  assert.ok(searchSite(siteSearchEntries, '破坏性').some(entry => entry.id === 'pattern:destructive-confirmation'));
  assert.equal(searchSite(siteSearchEntries, 'button').some(entry => entry.kind === 'pattern'), false);
  // The active language drives matching; keywords keep bilingual aliases for recall.
  assert.ok(searchSite(siteSearchEntries, 'sticky header', 'en').some(entry => entry.id === 'component:table'));
  assert.deepEqual(searchSite(siteSearchEntries, 'sticky header', 'zh-CN'), []);
  assert.ok(searchSite(siteSearchEntries, '按钮', 'en').some(entry => entry.id === 'component:button'));
  assert.ok(searchSite(siteSearchEntries, 'button', 'en').some(entry => entry.id === 'component:tag-input'));
  const shiki = searchSite(siteSearchEntries, 'shiki').find(entry => entry.id === 'changelog:2026-11-22');
  assert.ok(shiki);
  assert.match(searchMatchDetail(shiki, 'shiki').zh, /Shiki/);
  assert.deepEqual(searchSite(siteSearchEntries, '没有这个条目'), []);
  assert.equal(searchSite(siteSearchEntries, '   ').length, siteSearchEntries.length);
});

test('site links use the confirmed calendar release and its tag', () => {
  assert.match(siteVersion, /^\d{2}\.(?:[1-9]|1[0-2])\.[1-9]\d*$/, '正式发行版本必须符合 YY.M.RELEASE');
  assert.equal(latestReleaseTag, `v${siteVersion}-release`);
  assert.equal(latestReleaseUrl, `https://github.com/RadishIntelligence/RadishUI/releases/tag/${latestReleaseTag}`);
});

test('changelog records stay sorted and link to existing pages', () => {
  const dates = changelog.map(entry => entry.date);
  assert.deepEqual(dates, [...dates].sort().reverse(), '变更记录按日期倒序');
  assert.equal(new Set(dates).size, dates.length, '变更记录日期不重复');
  const standaloneHrefs = new Set([
    '#/overview', '#/catalog', '#/playground', '#/patterns', '#/platforms',
    '#/changelog', '#/resources', '#/settings', '#/document', '#/foundations', '#/search', '#/assistant',
  ]);
  for (const entry of changelog) {
    assert.match(entry.date, /^\d{4}-\d{2}-\d{2}$/, entry.date);
    assert.ok(entry.title.zh.trim() && entry.title.en.trim(), entry.date);
    assert.ok(entry.items.length >= 1, entry.date);
    for (const item of entry.items) {
      assert.ok(item.zh.trim() && item.en.trim(), entry.date);
      if (!item.href) continue;
      const parts = item.href.replace(/^#\//, '').split('/');
      if (parts[0] === 'components' && parts[1]) {
        const component = componentCatalog.find(entry => entry.id === parts[1]);
        assert.ok(component?.detail, `${entry.date} 链接到未迁移组件：${item.href}`);
        if (parts[2] !== undefined) assert.match(parts[2], /^doc-[a-z-]+$/, item.href);
      } else if (parts[0] === 'patterns' && parts[1]) {
        assert.ok(patternCatalog.some(pattern => pattern.id === parts[1]), `${entry.date} 链接到未知模式：${item.href}`);
      } else {
        assert.ok(standaloneHrefs.has(item.href), `${entry.date} 链接目标不存在：${item.href}`);
      }
    }
  }
});

test('stored preferences reject missing, coerced and unknown values', () => {
  assert(isPreferences(defaultPreferences));
  assert.equal(defaultPreferences.density, 'standard');
  assert.equal(defaultPreferences.pageSize, 20);
  assert(isPreferences({ ...defaultPreferences, density: 'compact' }));
  assert(isPreferences({ ...defaultPreferences, density: 'spacious' }));
  assert(isPreferences({ ...defaultPreferences, pageSize: 5 }));
  assert(isPreferences({ ...defaultPreferences, pageSize: 50 }));
  const invalidPreferences = [
    null,
    {},
    { ...defaultPreferences, theme: ['dark'] },
    { ...defaultPreferences, locale: 'fr' },
    { ...defaultPreferences, showToc: 'true' },
    { ...defaultPreferences, density: 'ultra' },
    { ...defaultPreferences, density: 'comfortable' },
    { ...defaultPreferences, pageSize: 4 },
    { ...defaultPreferences, pageSize: 51 },
    { ...defaultPreferences, pageSize: 1.5 },
    { ...defaultPreferences, pageSize: '20' },
  ];
  for (const value of invalidPreferences) assert.equal(isPreferences(value), false);
});

test('version 2 preferences gain the default page size without losing their appearance', () => {
  const { pageSize, ...version2 } = defaultPreferences;
  assert.equal(pageSize, 20);
  assert(isPreferencesV2(version2));
  assert.equal(isPreferences(version2), false);
  assert.deepEqual(migratePreferencesV2(version2), defaultPreferences);
  assert.deepEqual(migratePreferencesV2({ ...version2, density: 'compact', theme: 'dark' }), { ...defaultPreferences, density: 'compact', theme: 'dark' });
});
test('legacy density values migrate without changing the standard appearance', () => {
  assert(isLegacyPreferences({ ...defaultPreferences, density: 'compact' }));
  assert(isLegacyPreferences({ ...defaultPreferences, density: 'comfortable' }));
  assert.equal(isLegacyPreferences({ ...defaultPreferences, density: 'ultra' }), false);
  assert.equal(migratePreferences({ ...defaultPreferences, density: 'compact' }).density, 'standard');
  assert.equal(migratePreferences({ ...defaultPreferences, density: 'comfortable' }).density, 'spacious');
  assert.equal(migratePreferences({ ...defaultPreferences, density: 'spacious' }).density, 'spacious');
  assert.equal(migratePreferences({ ...defaultPreferences, density: 'comfortable' }).pageSize, 20);
});
test('resources accept empty collections and reject corrupted or duplicate records', () => {
  assert(isResources([])); assert(isResources([resource]));
  for (const value of [[resource, resource], [{ ...resource, updatedAt: 'not-a-date' }], [{ ...resource, kind: ['document'] }], [{ ...resource, tags: [42] }], [{ ...resource, name: ' ' }], [{ ...resource, id: '../secrets' }]]) assert.equal(isResources(value), false);
});
test('resource attachments validate type, size, count and duplicates', () => {
  const doc = { name: 'notes.md', size: 1024 };
  assert.equal(attachmentError(doc, []), undefined);
  assert.equal(attachmentError({ name: 'notes.exe', size: 1024 }, []), 'type');
  assert.equal(attachmentError({ name: 'notes.md', size: resourceAttachmentLimits.size + 1 }, []), 'size');
  assert.equal(attachmentError(doc, [{ name: 'notes.md' }]), 'duplicate');
  const full = Array.from({ length: resourceAttachmentLimits.count }, (_, index) => ({ name: `file-${index}.md` }));
  assert.equal(attachmentError(doc, full), 'count');
  const withAttachment = { ...resource, attachments: [{ id: 'att-1', name: 'notes.md', size: 1024, type: 'text/markdown' }] };
  assert(isResources([withAttachment]));
  assert(isResources([{ ...resource, attachments: [] }]));
  for (const attachments of [
    [{ id: 'att-2', name: '', size: 1024, type: 'text/markdown' }],
    [{ id: 'att-3', name: 'notes.md', size: -1, type: 'text/markdown' }],
    [{ id: 'att-4', name: 'notes.md', size: 1, type: 'text/markdown' }, { id: 'att-5', name: 'notes.md', size: 1, type: 'text/markdown' }],
    Array.from({ length: resourceAttachmentLimits.count + 1 }, (_, index) => ({ id: `att-${index}`, name: `file-${index}.md`, size: 1, type: '' })),
    'not-an-array',
  ]) assert.equal(isResources([{ ...resource, attachments }]), false, JSON.stringify(attachments));
});

test('resource filters combine text, type, state, date range, and tags without mutating the source', () => {
  const older = { ...resource, id: 'review', name: '检查清单', kind: 'checklist', status: 'draft', updatedAt: '2026-10-29T10:00:00+08:00', tags: ['交互'] };
  const items = [resource, older];
  assert.deepEqual(filterResources(items, ' release ', 'all', 'ready'), [resource]);
  assert.deepEqual(filterResources(items, 'UPGRADE', 'document', 'all'), [resource]);
  assert.equal(filterResources(items, '', 'checklist', 'ready').length, 0);
  assert.deepEqual(filterResources(items, '', 'all', 'all', ['2026-11-01', '2026-11-10']), [resource]);
  assert.deepEqual(filterResources(items, '', 'all', 'all', ['2026-10-28', '2026-10-31']), [older]);
  assert.deepEqual(filterResources(items, '', 'all', 'all', null, ['交互']), [older]);
  assert.deepEqual(filterResources(items, '', 'all', 'all', null, ['交互', '发布']), items);
  assert.equal(items.length, 2);
});
test('resource tag drafts deduplicate in order and enforce the saved data limits atomically', () => {
  const current = Object.freeze(['发布', 'Token']);
  const result = appendResourceTags(current, ' token, 键盘，键盘, , Safari ');
  assert.deepEqual(result, { tags: ['发布', 'Token', '键盘', 'Safari'] });
  const saved = { ...resource, tags: result.tags };
  assert(isResources([saved]));
  assert.deepEqual(filterResources([saved], 'safari', 'all', 'all'), [saved]);
  const full = Array.from({ length: resourceTagLimits.count }, (_, index) => String(index));
  assert.deepEqual(appendResourceTags(full, '0，  '), { tags: full });
  assert.deepEqual(appendResourceTags(full, 'another'), { error: 'count' });
  const longest = '字'.repeat(resourceTagLimits.length);
  assert.deepEqual(appendResourceTags([], longest), { tags: [longest] });
  assert.deepEqual(appendResourceTags(current, `键盘，${longest}字`), { error: 'length' });
  assert.deepEqual(current, ['发布', 'Token']);
});
test('pagination has one empty page, clamps page counts and rejects ambiguous input', () => {
  assert.equal(pageCount(0, 10), 1); assert.equal(pageCount(8, 5), 2); assert.equal(pageCount(11, 10), 2);
  assert.equal(validatePage('2', 2), 2); assert.equal(validatePage(' 1 ', 2), 1);
  for (const input of ['', '0', '-1', '3', '1.5', '1e1', '+1', 'NaN']) assert.equal(validatePage(input, 2), undefined);
});
test('page links keep first, current and last pages with unambiguous gaps', () => {
  assert.deepEqual(paginationRange(1, 1), [1]);
  assert.deepEqual(paginationRange(6, 24), [1, 'gap', 5, 6, 7, 'gap', 24]);
  assert.deepEqual(paginationRange(24, 24), [1, 'gap', 23, 24]);
});
test('outline reflects heading levels, repeated titles have unique ids', () => {
  const blocks = parseArticle('导语\r\n\r\n## 第一章\r\n正文\r\n\r\n### 子章节\r\n内容\r\n\r\n## 第一章');
  const headings = blocks.filter(block => block.type === 'heading');
  assert.deepEqual(headings.map(h => h.level), [2, 3, 2]);
  assert.equal(new Set(headings.map(h => h.id)).size, 3);
  assert.equal(blocks[0].text, '导语');
});
test('plain text is preserved and is not interpreted as HTML or a full markdown language', () => {
  const source = '<img src=x onerror=alert(1)>\n# Not a supported heading';
  assert.deepEqual(parseArticle(source), [{ type: 'paragraph', text: source }]);
  assert.deepEqual(parseArticle('> 提示\n\n'), [{ type: 'callout', text: '提示' }]);
  assert.deepEqual(parseArticle(''), []);
});
test('stored articles validate title, size and dates without rejecting a deliberately empty body', () => {
  const article = { title: '一份文档', body: '', updatedAt: '2026-11-04T10:00:00Z' };
  assert(isArticle(article)); assert(isArticles({ welcome: article }));
  assert.equal(isArticle({ ...article, title: ' ' }), false);
  assert.equal(isArticle({ ...article, body: 'x'.repeat(50001) }), false);
  assert.equal(isArticles({ '../invalid': article }), false);
});
test('routes distinguish pages, resource ids and section anchors', () => {
  assert.deepEqual(parseRoute(''), { page: 'overview', resourceId: undefined, section: undefined });
  assert.deepEqual(parseRoute('#/overview'), { page: 'overview', resourceId: undefined, section: undefined });
  assert.deepEqual(parseRoute('#/platforms'), { page: 'platforms', resourceId: undefined, section: undefined });
  assert.equal(parseRoute('#/resources').page, 'resources');
  assert.deepEqual(parseRoute('#/document/theme-colors/section-2'), { page: 'document', resourceId: 'theme-colors', section: 'section-2' });
  assert.equal(parseRoute('#/settings').page, 'settings');
  assert.equal(parseRoute('#/icons').page, 'icons');
  assert.equal(parseRoute('#/search').page, 'search');
  assert.equal(parseRoute('#/playground').page, 'playground');
  // The retired single-page reference resolves to the catalog route; App rewrites the hash.
  assert.deepEqual(parseRoute('#/components'), { page: 'components', resourceId: undefined, section: undefined, catalog: true });
  assert.deepEqual(parseRoute('#/components/'), { page: 'components', resourceId: undefined, section: undefined, catalog: true });
  assert.deepEqual(parseRoute('#/catalog'), { page: 'components', resourceId: undefined, section: undefined, catalog: true });
  assert.deepEqual(parseRoute('#/components/button'), { page: 'components', resourceId: undefined, section: undefined, componentId: 'button' });
  assert.deepEqual(parseRoute('#/components/button/doc-api'), { page: 'components', resourceId: undefined, section: undefined, componentId: 'button', componentSection: 'doc-api' });
  assert.deepEqual(parseRoute('#/components/button/unknown'), { page: 'components', resourceId: undefined, section: undefined, componentId: 'button' });
  assert.deepEqual(parseRoute('#/patterns'), { page: 'patterns', resourceId: undefined, section: undefined });
  assert.deepEqual(parseRoute('#/patterns/resource-browser'), { page: 'patterns', resourceId: undefined, section: undefined, patternId: 'resource-browser' });
  assert.deepEqual(parseRoute('#/patterns/resource-browser/doc-example'), { page: 'patterns', resourceId: undefined, section: undefined, patternId: 'resource-browser', patternSection: 'doc-example' });
  assert.deepEqual(parseRoute('#/patterns/resource-browser/unknown'), { page: 'patterns', resourceId: undefined, section: undefined, patternId: 'resource-browser' });
  assert.deepEqual(parseRoute('#/foundations'), { page: 'foundations', resourceId: undefined, section: undefined });
  assert.equal(parseRoute('#/unknown').page, 'overview');
  assert.equal(parseRoute('#/document/%2Fetc/section-x').resourceId, undefined);
  assert.equal(parseRoute('#/document/welcome/section-x').section, undefined);
});

test('component AI context builder generates clean bilingual Markdown for coding agents', () => {
  const entry = findComponent('data-table');
  const doc = pilotDocs['data-table'];
  assert.ok(entry && doc);
  const sample = { title: '基础用法', titleEn: 'Basic usage', code: '<DataTable label="Demo" rowKey="id" data={[]} columns={[]} />' };
  const zh = buildComponentAiContext(entry, doc, sample, 'zh-CN');
  assert.match(zh, /# RadishUI · DataTable \(`data-table`\)/);
  assert.match(zh, /## 导入[\s\S]*@radishintelligence\/radish-ui-react/);
  assert.match(zh, /\| `DataTable` \| `manual` \|/);
  assert.match(zh, /## 设计与组合约束/);
  assert.match(zh, /## 最小示例 \(基础用法\)/);

  const en = buildComponentAiContext(entry, doc, sample, 'en');
  assert.match(en, /## Props[\s\S]*\| `DataTable` \| `renderCard` \|/);
  assert.match(en, /## Design & Composition Guardrails/);
  assert.match(en, /## Minimal Example \(Basic usage\)/);
  assert.equal(/[\u4e00-\u9fff]/.test(en), false, 'English AI context should not contain Chinese characters');
});

test('radish-ui skill documents refactoring workflow and geometry audit CLI parses options', () => {
  const skill = readFileSync(new URL('../packages/react/skills/radish-ui/SKILL.md', import.meta.url), 'utf8');
  assert.match(skill, /存量与 AI 生成页面重构 5 步工作流/);
  assert.match(skill, /先盘点数据与行为契约/);
  assert.match(skill, /DR-02\/multiple-primary-actions/);
  assert.match(skill, /DR-06\/nested-card/);
  assert.match(skill, /layout\/text-clipped/);
  assert.match(skill, /data-rd-audit-ignore/);

  const parsed = parseArgs([
    '--url', 'http://127.0.0.1:4510/',
    '--routes', '#/overview,#/resources',
    '--viewports', '1440x900,390x844',
    '--themes', 'light,dark',
    '--wait-ms', '150',
    '--strict',
  ]);
  assert.equal(parsed.url, 'http://127.0.0.1:4510/');
  assert.deepEqual(parsed.routes, ['#/overview', '#/resources']);
  assert.equal(parsed.viewports.length, 2);
  assert.deepEqual(parsed.themes, ['light', 'dark']);
  assert.equal(parsed.waitMs, 150);
  assert.equal(parsed.strict, true);

  assert.equal(joinUrl('http://127.0.0.1:4510/', '#/resources'), 'http://127.0.0.1:4510/#/resources');
  assert.equal(joinUrl('http://127.0.0.1:4510/', '/about'), 'http://127.0.0.1:4510/about');
  assert.equal(joinUrl('http://127.0.0.1:4510', 'https://example.com/x'), 'https://example.com/x');
});
