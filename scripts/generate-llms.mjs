import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { componentCatalog, componentGroups } from '../apps/docs/src/component-catalog.ts';
import { patternCatalog } from '../apps/docs/src/pattern-catalog.ts';
import { pilotDocs } from '../apps/docs/src/component-api.generated.ts';
import { behaviorSourceLabels, behaviorTopicLabels } from '../apps/docs/src/component-api-types.ts';
import { latestReleaseUrl, siteVersion } from '../apps/docs/src/site-version.ts';

const root = new URL('../', import.meta.url);
const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));

export function buildLlmsText(workspaceVersion = pkg.version) {
  return buildDocument('zh', workspaceVersion);
}

export function buildLlmsTextEn(workspaceVersion = pkg.version) {
  return buildDocument('en', workspaceVersion);
}

function header(locale, workspaceVersion) {
  const primitiveCount = componentCatalog.filter(entry => entry.group === 'primitives').length;
  const componentCount = componentCatalog.length - primitiveCount;
  if (locale === 'en') {
    return [
      '# RadishUI',
      '',
      `> RadishUI is the React design system and component documentation site from RadishIntelligence. The latest confirmed release of the React and tokens packages is ${siteVersion} on restricted GitHub Packages. Configure the @radishintelligence registry and read credentials before importing.`,
      '',
      '- Docs channel: Workspace latest / next',
      `- Workspace package version: ${workspaceVersion}`,
      `- Latest confirmed release: ${siteVersion} (${latestReleaseUrl})`,
      '- Version boundary: This workspace may include components, page primitives, or props that have yet to ship. '
        + 'Verify the installed versions of `@radishintelligence/radish-ui-react` and `@radishintelligence/radish-ui-tokens` in the target project’s lockfile before use.',
      '- Site status describes adoption on real pages of this site. “stable” means adopted internally and “preview” means examples or playgrounds only. Check product adoption and release availability separately.',
      `- Entries: ${componentCatalog.length} (${componentCount} components + ${primitiveCount} page primitives)`,
      `- Patterns: ${patternCatalog.length}`,
      '- Docs: https://ui.radishx.com',
      '- Chinese: https://ui.radishx.com/llms.txt',
      '',
      'Releases come from `site-version.ts` and the workspace version from the root `package.json`. '
        + 'Entries use `component-catalog.ts`, React props, JSDoc and defaults in `packages/react/src`, API fallbacks in `component-api.ts`, and behavior in `component-behavior.ts`. '
        + 'Run `npm run llms:generate` to update and `npm run test:catalog` to check for drift.',
      '',
    ];
  }
  return [
    '# RadishUI',
    '',
    `> RadishUI 是 RadishIntelligence 的 React 设计系统与组件文档站。React 与 tokens 包最近确认的受限 GitHub Packages 发行版本为 ${siteVersion}。导入前需配置 @radishintelligence registry 与读取凭据。`,
    '',
    '- 文档通道：工作区最新 / next',
    `- 工作区包版本：${workspaceVersion}`,
    `- 最近确认发行：${siteVersion}（${latestReleaseUrl}）`,
    '- 版本边界：工作区可能包含尚未发行的组件、页面原语或属性。使用前请核对目标项目锁文件中 `@radishintelligence/radish-ui-react` 和 `@radishintelligence/radish-ui-tokens` 的版本。',
    '- 站内状态只表示本站真实页面的采用情况。stable 表示内部稳定，preview 表示预览，只有示例或演练场。产品采用和包发行需分别核实。',
    `- 条目：${componentCatalog.length} 个（${componentCount} 个组件 + ${primitiveCount} 个页面原语）`,
    `- 模式：${patternCatalog.length}`,
    '- 文档：https://ui.radishx.com',
    '- English: https://ui.radishx.com/llms-en.txt',
    '',
    '确认发行取自 `site-version.ts`，工作区版本取自根 `package.json`。'
      + '组件条目由 `component-catalog.ts`、`packages/react/src` 的 props 类型、JSDoc、解构默认值、`component-api.ts` 的 API 回退与 `component-behavior.ts` 的行为声明生成。'
      + '运行 `npm run llms:generate` 更新，`npm run test:catalog` 检查漂移。',
    '',
  ];
}

function buildDocument(locale, workspaceVersion) {
  const en = locale === 'en';
  const lines = header(locale, workspaceVersion);
  if (patternCatalog.length) {
    lines.push(en ? '## Patterns' : '## 模式（Patterns）', '');
    for (const pattern of patternCatalog) {
      lines.push(`### ${en ? pattern.title.en : pattern.title.zh}`, '');
      lines.push(en
        ? `- Page: https://ui.radishx.com/#/patterns/${pattern.id}`
        : `- 页面：https://ui.radishx.com/#/patterns/${pattern.id}`);
      lines.push(en ? `- Summary: ${pattern.summary.en}` : `- 摘要：${pattern.summary.zh}`);
      const components = pattern.components.map(id => componentCatalog.find(entry => entry.id === id)?.name).filter(Boolean);
      lines.push(en ? `- Composition: ${components.join(', ')}` : `- 组合：${components.join('、')}`);
      for (const adopted of pattern.adoptedIn) {
        lines.push(en ? `- Adopted in: ${adopted.label.en} (${adopted.href})` : `- 采用：${adopted.label.zh}（${adopted.href}）`);
      }
      const related = pattern.related.map(id => patternCatalog.find(item => item.id === id)).filter(Boolean);
      lines.push(en
        ? `- Related patterns: ${related.map(item => item.title.en).join(', ')}`
        : `- 相关模式：${related.map(item => item.title.zh).join('、')}`, '');
    }
  }
  for (const group of componentGroups) {
    const entries = componentCatalog.filter(entry => entry.group === group.id);
    if (entries.length === 0) continue;
    lines.push(en ? `## ${group.labelEn}` : `## ${group.label}（${group.labelEn}）`, '');
    for (const entry of entries) {
      const doc = pilotDocs[entry.id];
      if (!doc) throw new Error(`缺少组件契约：${entry.id}`);
      lines.push(`### ${entry.name}`, '');
      lines.push(en
        ? `- Page: https://ui.radishx.com/#/components/${entry.id}`
        : `- 页面：https://ui.radishx.com/#/components/${entry.id}`);
      lines.push(en ? `- Site status: ${entry.status}` : `- 站内状态：${entry.status}`);
      lines.push(en ? `- Summary: ${entry.summaryEn}` : `- 摘要：${entry.summary}`);
      lines.push(en ? '- Import:' : '- 导入：', '', '```ts', ...doc.importCode.split('\n'), '```', '');
      lines.push(en ? 'Props:' : '属性：', '');
      for (const row of doc.api) {
        const rawName = row.component ? `${row.component}.${row.name}` : row.name;
        // `其余属性` is the authored fallback row name; it is a label, not a code identifier.
        const name = en ? rawName.replaceAll('其余属性', 'Other props') : rawName;
        const meta = [en ? `type \`${row.type}\`` : `类型 \`${row.type}\``];
        // Default values are source literals and stay as written (some are Chinese demo defaults);
        // in English, backticks keep them out of the prose-language check below.
        if (row.defaultValue) meta.push(en ? `default \`${row.defaultValue}\`` : `默认 ${row.defaultValue}`);
        if (row.required) meta.push(en ? 'required' : '必填');
        lines.push(`- \`${name}\` — ${meta.join(en ? '; ' : '；')} — ${en ? row.descriptionEn : row.description}`);
      }
      lines.push('', en ? 'Behavior and accessibility:' : '行为与可访问性：', '');
      for (const item of doc.behavior) {
        const topic = en ? behaviorTopicLabels[item.topic].en : behaviorTopicLabels[item.topic].zh;
        const source = en ? behaviorSourceLabels[item.source].en : behaviorSourceLabels[item.source].zh;
        lines.push(`- ${topic} · ${source}${en ? ': ' : '：'}${en ? item.textEn : item.text}`);
      }
      const related = doc.related.map(id => componentCatalog.find(entry => entry.id === id)?.name).filter(Boolean);
      lines.push('', `${en ? 'Related: ' : '相关：'}${related.length ? related.join(en ? ', ' : '、') : (en ? 'None' : '无')}`, '');
    }
  }
  return `${lines.join('\n').trimEnd()}\n`;
}

const outputs = [
  { file: new URL('apps/docs/public/llms.txt', root), label: 'llms.txt', build: buildLlmsText },
  { file: new URL('apps/docs/public/llms-en.txt', root), label: 'llms-en.txt', build: buildLlmsTextEn },
];

function main() {
  if (process.argv.includes('--check')) {
    for (const output of outputs) {
      if (!existsSync(output.file)) throw new Error(`${output.label} 缺失，请执行 npm run llms:generate`);
      if (readFileSync(output.file, 'utf8') !== output.build()) throw new Error(`${output.label} 与组件契约不一致，请执行 npm run llms:generate`);
    }
    console.log('llms.txt and llms-en.txt match component contracts.');
    return;
  }
  mkdirSync(fileURLToPath(new URL('apps/docs/public/', root)), { recursive: true });
  for (const output of outputs) writeFileSync(output.file, output.build());
  console.log('Generated apps/docs/public/llms.txt and llms-en.txt.');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
