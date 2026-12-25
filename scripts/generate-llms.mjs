import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { componentCatalog, componentGroups } from '../apps/docs/src/component-catalog.ts';
import { patternCatalog } from '../apps/docs/src/pattern-catalog.ts';
import { pilotDocs } from '../apps/docs/src/component-api.generated.ts';
import { behaviorSourceLabels, behaviorTopicLabels } from '../apps/docs/src/component-api-types.ts';

const root = new URL('../', import.meta.url);
const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));

export function buildLlmsText() {
  return buildDocument('zh');
}

export function buildLlmsTextEn() {
  return buildDocument('en');
}

function header(locale) {
  const primitiveCount = componentCatalog.filter(entry => entry.group === 'primitives').length;
  const componentCount = componentCatalog.length - primitiveCount;
  const releaseTag = `v${pkg.version}-release`;
  const releaseUrl = `https://github.com/RadishIntelligence/RadishUI/releases/tag/${releaseTag}`;
  if (locale === 'en') {
    return [
      '# RadishUI',
      '',
      `> RadishUI is the React design system and component documentation site from RadishIntelligence. The React and tokens packages are published as ${pkg.version} (latest) on restricted GitHub Packages; configure the @radishintelligence registry and read credentials before importing.`,
      '',
      `- Docs channel: Workspace latest / next (latest release: ${pkg.version}, ${releaseUrl})`,
      `- Version boundary: This file reflects Workspace latest / next and may include components, page primitives, `
        + `or props not yet shipped in the stable release package (${pkg.version}). Before calling newer primitives `
        + `or props, verify the actual installed version of \`@radishintelligence/radish-ui-react\` and `
        + `\`@radishintelligence/radish-ui-tokens\` in the target project's \`package.json\`.`,
      `- Entries: ${componentCatalog.length} (${componentCount} components + ${primitiveCount} page primitives)`,
      `- Patterns: ${patternCatalog.length}`,
      '- Docs: https://ui.radishx.com',
      '- Chinese: https://ui.radishx.com/llms.txt',
      '',
      'This file is generated from `apps/docs/src/component-catalog.ts`, the props types / JSDoc / destructured defaults in `packages/react/src`, the API fallbacks in `component-api.ts`, and the behavior declarations in `component-behavior.ts`; run `npm run llms:generate` to update it, and `npm run test:catalog` checks drift.',
      '',
    ];
  }
  return [
    '# RadishUI',
    '',
    `> RadishUI 是 RadishIntelligence 的 React 设计系统与组件文档站。React 与 tokens 包已通过受限 GitHub Packages 发布 ${pkg.version}（latest）；导入前需配置 @radishintelligence registry 与读取凭据。`,
    '',
    `- 文档通道：工作区最新 / next（最近正式发行：${pkg.version}，${releaseUrl}）`,
    `- 版本边界：本文件反映当前工作区（工作区最新 / next），可能包含尚未进入稳定发行包（如 ${pkg.version}）的新组件、`
      + `页面原语或属性。消费方 Agent 调用新原语或属性前，请先核对目标项目 \`package.json\` 中实际安装的 `
      + `\`@radishintelligence/radish-ui-react\` 与 \`@radishintelligence/radish-ui-tokens\` 版本。`,
    `- 条目：${componentCatalog.length} 个（${componentCount} 个组件 + ${primitiveCount} 个页面原语）`,
    `- 模式：${patternCatalog.length}`,
    '- 文档：https://ui.radishx.com',
    '- English: https://ui.radishx.com/llms-en.txt',
    '',
    '本文件由 `apps/docs/src/component-catalog.ts`、`packages/react/src` 的 props 类型 / JSDoc / 解构默认值、`component-api.ts` 的 API 回退与 `component-behavior.ts` 的行为声明生成；运行 `npm run llms:generate` 更新，`npm run test:catalog` 检查漂移。',
    '',
  ];
}

function buildDocument(locale) {
  const en = locale === 'en';
  const lines = header(locale);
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
