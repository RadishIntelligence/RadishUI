import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';
import { createHighlighter } from 'shiki';
import { pilotDocs } from '../apps/docs/src/component-api.generated.ts';
import { patternCatalog } from '../apps/docs/src/pattern-catalog.ts';
import { iconUsageCode } from '../apps/docs/src/icon-usage-code.ts';
import { themeInitCode } from '../apps/docs/src/theme-init-code.ts';

const root = new URL('../', import.meta.url);
const output = new URL('apps/docs/src/component-code.generated.ts', root);
const patternOutput = new URL('apps/docs/src/pattern-code.generated.ts', root);
const iconOutput = new URL('apps/docs/src/icon-code.generated.ts', root);
const themeOutput = new URL('apps/docs/src/theme-code.generated.ts', root);
const examplesPath = 'apps/docs/src/component-pilot-examples.tsx';
const patternExamplesPath = 'apps/docs/src/pattern-examples.tsx';

// Sentinel colours keep the palette in CSS: the generator only marks token roles,
// and component-site.css maps each role to an existing semantic token, so light /
// dark and the design contract stay single-sourced. `default` is deliberately empty.
const sentinel = {
  default: '__TOK_DEFAULT__',
  attribute: '__TOK_ATTR__',
  comment: '__TOK_COMMENT__',
  keyword: '__TOK_KEYWORD__',
  number: '__TOK_NUMBER__',
  string: '__TOK_STRING__',
  tag: '__TOK_TAG__',
};
const className = {
  [sentinel.attribute]: 'tok-a',
  [sentinel.comment]: 'tok-c',
  [sentinel.keyword]: 'tok-k',
  [sentinel.number]: 'tok-n',
  [sentinel.string]: 'tok-s',
  [sentinel.tag]: 'tok-t',
};
const theme = {
  name: 'radish-code',
  type: 'dark',
  settings: [
    { settings: { foreground: sentinel.default } },
    { scope: ['comment'], settings: { foreground: sentinel.comment } },
    { scope: ['string'], settings: { foreground: sentinel.string } },
    { scope: ['constant.numeric', 'constant.language.boolean', 'constant.language.null', 'constant.language.undefined'], settings: { foreground: sentinel.number } },
    { scope: ['entity.name.tag', 'support.class.component'], settings: { foreground: sentinel.tag } },
    { scope: ['entity.other.attribute-name'], settings: { foreground: sentinel.attribute } },
    { scope: ['keyword.control', 'keyword.declaration', 'keyword.other', 'storage'], settings: { foreground: sentinel.keyword } },
    // Operators and arrow functions stay at body colour; only statement keywords are tinted.
    { scope: ['keyword.operator', 'storage.type.function.arrow'], settings: { foreground: sentinel.default } },
  ],
};

const highlighter = await createHighlighter({ themes: [theme], langs: ['tsx', 'ts'] });

const escapeHtml = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const decodeHtml = html => html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function render(code, lang) {
  const { tokens } = highlighter.codeToTokens(code, { lang, theme: theme.name });
  return tokens.map(line => {
    const runs = [];
    for (const token of line) {
      const runClass = className[token.color] ?? '';
      const last = runs[runs.length - 1];
      if (last && last.runClass === runClass) last.text += token.content;
      else runs.push({ runClass, text: token.content });
    }
    return runs.map(run => run.runClass ? `<span class="${run.runClass}">${escapeHtml(run.text)}</span>` : escapeHtml(run.text)).join('');
  }).join('\n');
}

/** 读取示例对象里的字符串字段；缺失或类型不符时直接失败，避免文案与生成物漂移。 */
function readLiteralField(fields, componentId, exampleId, name) {
  const value = fields.get(name);
  if (!value || !(ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value)) || value.text.trim().length === 0) {
    throw new Error(`${componentId}${exampleId ? `.${exampleId}` : ''} 的 ${name} 必须是非空字符串字面量`);
  }
  return value.text;
}

/**
 * Reads an example catalog from a TSX module. The previews are JSX, so the file cannot be
 * imported by Node directly; the TypeScript AST is the same source the docs page renders,
 * and the catalog test checks the same literal shape.
 *
 * Each example carries both Chinese and English copy. The English fields are required
 * here so `code:generate --check` fails when a translation is missing, and the test
 * entry points below expose them for coverage assertions.
 */
function resolveSpreadImport(source, filePath, identifierName) {
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !statement.importClause?.namedBindings
      || !ts.isNamedImports(statement.importClause.namedBindings)) continue;
    for (const specifier of statement.importClause.namedBindings.elements) {
      if (specifier.name.text !== identifierName) continue;
      const specPath = specifier.parent.parent.parent.moduleSpecifier.text;
      const baseDir = filePath.slice(0, filePath.lastIndexOf('/') + 1);
      const raw = specPath.replace(/^\.\//, baseDir);
      const resolved = /\.(tsx|ts)$/.test(raw) ? raw : `${raw}.tsx`;
      return { filePath: resolved, variableName: specifier.propertyName?.text ?? specifier.name.text };
    }
  }
  throw new Error(`${filePath} 中未找到展开标识符 ${identifierName} 的导入声明`);
}

function readExampleCatalog(filePath, variableName) {
  const file = fileURLToPath(new URL(filePath, root));
  const source = ts.createSourceFile(filePath, readFileSync(file, 'utf8'), ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);
  let catalog;
  const findCatalog = node => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === variableName) catalog = node.initializer;
    ts.forEachChild(node, findCatalog);
  };
  ts.forEachChild(source, findCatalog);
  if (!catalog || !ts.isObjectLiteralExpression(catalog)) throw new Error(`${variableName} 必须是对象字面量`);

  const entries = new Map();
  for (const property of catalog.properties) {
    if (ts.isSpreadAssignment(property)) {
      if (!ts.isIdentifier(property.expression)) throw new Error(`${variableName} 的展开项必须是具名标识符`);
      const target = resolveSpreadImport(source, filePath, property.expression.text);
      for (const [id, examples] of readExampleCatalog(target.filePath, target.variableName)) {
        if (entries.has(id)) throw new Error(`${variableName} 的目录键重复：${id}`);
        entries.set(id, examples);
      }
      continue;
    }
    if (!ts.isPropertyAssignment(property)) throw new Error(`${variableName} 的目录项必须是属性赋值或模块展开`);
    const id = ts.isIdentifier(property.name) || ts.isStringLiteral(property.name) ? property.name.text : undefined;
    if (!id) throw new Error(`${variableName} 的目录键必须可静态读取`);
    if (!ts.isArrayLiteralExpression(property.initializer)) throw new Error(`${id} 的示例必须是数组`);
    const examples = new Map();
    for (const element of property.initializer.elements) {
      if (!ts.isObjectLiteralExpression(element)) throw new Error(`${id} 的示例必须是对象字面量`);
      const fields = new Map(element.properties.filter(entry => ts.isPropertyAssignment(entry))
        .map(entry => [entry.name.getText(source).replace(/^'|'$/g, ''), entry.initializer]));
      const exampleId = fields.get('id');
      const code = fields.get('code');
      if (!exampleId || !ts.isStringLiteral(exampleId)) throw new Error(`${id} 的示例缺少可读取 id`);
      if (!code || !(ts.isStringLiteral(code) || ts.isNoSubstitutionTemplateLiteral(code))) throw new Error(`${id}.${exampleId.text} 的代码片段必须是无插值字符串`);
      if (examples.has(exampleId.text)) throw new Error(`${id} 示例 id 重复：${exampleId.text}`);
      examples.set(exampleId.text, {
        code: code.text,
        title: readLiteralField(fields, id, exampleId.text, 'title'),
        titleEn: readLiteralField(fields, id, exampleId.text, 'titleEn'),
        description: readLiteralField(fields, id, exampleId.text, 'description'),
        descriptionEn: readLiteralField(fields, id, exampleId.text, 'descriptionEn'),
      });
    }
    if (entries.has(id)) throw new Error(`${variableName} 的目录键重复：${id}`);
    entries.set(id, examples);
  }
  return entries;
}

function readPilotExampleCatalog() {
  return readExampleCatalog(examplesPath, 'pilotExamples');
}

function readPatternExampleCatalog() {
  return readExampleCatalog(patternExamplesPath, 'patternExamples');
}

/** Code snippets keyed by component id then example id; used by the highlight generator. */
export function readExampleSources() {
  const components = new Map();
  for (const [id, examples] of readPilotExampleCatalog()) {
    components.set(id, new Map([...examples].map(([exampleId, example]) => [exampleId, example.code])));
  }
  return components;
}

/** Chinese / English example copy keyed by component id then example id; used by tests. */
export function readExampleMetadata() {
  return readPilotExampleCatalog();
}

/** Code snippets keyed by pattern id then example id. */
export function readPatternExampleSources() {
  const patterns = new Map();
  for (const [id, examples] of readPatternExampleCatalog()) {
    patterns.set(id, new Map([...examples].map(([exampleId, example]) => [exampleId, example.code])));
  }
  return patterns;
}

/** Chinese / English pattern example copy keyed by pattern id then example id; used by tests. */
export function readPatternExampleMetadata() {
  return readPatternExampleCatalog();
}

/**
 * Renders the import snippet and every component-page example to HTML. Token text is
 * escaped by the generator; the docs page only injects this generated, repository-owned
 * markup (never user input), so `innerHTML` stays limited to `<span class="tok-*">`.
 */
export function buildHighlightedCode() {
  const examples = readExampleSources();
  const docs = Object.keys(pilotDocs);
  const missing = docs.filter(id => !examples.has(id));
  const extra = [...examples.keys()].filter(id => !pilotDocs[id]);
  if (missing.length) throw new Error(`缺少示例：${missing.join(', ')}`);
  if (extra.length) throw new Error(`示例没有对应的组件契约：${extra.join(', ')}`);

  const snippets = [];
  for (const id of docs) {
    snippets.push({ key: `${id}/import`, lang: 'ts', code: pilotDocs[id].importCode });
    for (const [exampleId, code] of examples.get(id)) snippets.push({ key: `${id}/${exampleId}`, lang: 'tsx', code });
  }

  const seen = new Set();
  const entries = [];
  const roles = new Set();
  for (const { key, lang, code } of snippets) {
    if (seen.has(key)) throw new Error(`示例键重复：${key}`);
    seen.add(key);
    if (code.trim().length === 0) throw new Error(`${key} 的代码片段为空`);
    const html = render(code, lang);
    if (decodeHtml(html) !== code) throw new Error(`${key} 的高亮产物没有保留原始文本`);
    for (const match of html.matchAll(/class="tok-([a-z])"/g)) roles.add(match[1]);
    entries.push([key, html]);
  }
  return { entries, roles };
}

export function buildGeneratedCode() {
  const { entries } = buildHighlightedCode();
  const lines = [
    '// Generated by scripts/generate-code.mjs from component-pilot-examples.tsx and component-api.generated.ts. Do not edit by hand.',
    '',
    'export const highlightedCode: Record<string, string> = {',
    ...entries.map(([key, html]) => `  ${JSON.stringify(key)}: ${JSON.stringify(html)},`),
    '};',
    '',
  ];
  return lines.join('\n');
}

export function buildPatternHighlightedCode() {
  const examples = readPatternExampleSources();
  const ids = patternCatalog.map(entry => entry.id);
  const missing = ids.filter(id => !examples.has(id));
  const extra = [...examples.keys()].filter(id => !ids.includes(id));
  if (missing.length) throw new Error(`缺少模式示例：${missing.join(', ')}`);
  if (extra.length) throw new Error(`模式示例没有对应的模式目录：${extra.join(', ')}`);

  const seen = new Set();
  const entries = [];
  const roles = new Set();
  for (const id of ids) {
    const list = examples.get(id);
    if (!list || list.size === 0) throw new Error(`${id} 缺少示例`);
    for (const [exampleId, code] of list) {
      const key = `${id}/${exampleId}`;
      if (seen.has(key)) throw new Error(`模式示例键重复：${key}`);
      seen.add(key);
      if (code.trim().length === 0) throw new Error(`${key} 的代码片段为空`);
      const html = render(code, 'tsx');
      if (decodeHtml(html) !== code) throw new Error(`${key} 的高亮产物没有保留原始文本`);
      for (const match of html.matchAll(/class="tok-([a-z])"/g)) roles.add(match[1]);
      entries.push([key, html]);
    }
  }
  return { entries, roles };
}

export function buildPatternGeneratedCode() {
  const { entries } = buildPatternHighlightedCode();
  const lines = [
    '// Generated by scripts/generate-code.mjs from pattern-examples.tsx. Do not edit by hand.',
    '',
    'export const patternHighlightedCode: Record<string, string> = {',
    ...entries.map(([key, html]) => `  ${JSON.stringify(key)}: ${JSON.stringify(html)},`),
    '};',
    '',
  ];
  return lines.join('\n');
}

export function buildIconHighlightedCode() {
  const entries = [];
  const roles = new Set();
  for (const [locale, code] of Object.entries(iconUsageCode)) {
    if (code.trim().length === 0) throw new Error(`iconUsageCode.${locale} 的代码片段为空`);
    const html = render(code, 'tsx');
    if (decodeHtml(html) !== code) throw new Error(`iconUsageCode.${locale} 的高亮产物没有保留原始文本`);
    for (const match of html.matchAll(/class="tok-([a-z])"/g)) roles.add(match[1]);
    entries.push([locale, html]);
  }
  return { entries, roles };
}

export function buildIconGeneratedCode() {
  const { entries } = buildIconHighlightedCode();
  const lines = [
    '// Generated by scripts/generate-code.mjs from icon-usage-code.ts. Do not edit by hand.',
    '',
    'export const iconHighlightedCode: Record<\'zh\' | \'en\', string> = {',
    ...entries.map(([locale, html]) => `  ${locale}: ${JSON.stringify(html)},`),
    '};',
    '',
  ];
  return lines.join('\n');
}

export function buildThemeHighlightedCode() {
  const entries = [];
  const roles = new Set();
  for (const [locale, code] of Object.entries(themeInitCode)) {
    if (code.trim().length === 0) throw new Error(`themeInitCode.${locale} 的代码片段为空`);
    const html = render(code, 'ts');
    if (decodeHtml(html) !== code) throw new Error(`themeInitCode.${locale} 的高亮产物没有保留原始文本`);
    for (const match of html.matchAll(/class="tok-([a-z])"/g)) roles.add(match[1]);
    entries.push([locale, html]);
  }
  return { entries, roles };
}

export function buildThemeGeneratedCode() {
  const { entries } = buildThemeHighlightedCode();
  const lines = [
    '// Generated by scripts/generate-code.mjs from theme-init-code.ts. Do not edit by hand.',
    '',
    'export const themeHighlightedCode: Record<\'zh\' | \'en\', string> = {',
    ...entries.map(([locale, html]) => `  ${locale}: ${JSON.stringify(html)},`),
    '};',
    '',
  ];
  return lines.join('\n');
}

function checkOutput(file, text, label) {
  let current;
  try { current = readFileSync(file, 'utf8'); }
  catch { throw new Error(`${label} 缺失，请执行 npm run code:generate`); }
  if (current !== text) throw new Error(`${label} 与示例源码不一致，请执行 npm run code:generate`);
}

function main() {
  const text = buildGeneratedCode();
  const patternText = buildPatternGeneratedCode();
  const iconText = buildIconGeneratedCode();
  const themeText = buildThemeGeneratedCode();
  if (process.argv.includes('--check')) {
    checkOutput(output, text, 'component-code.generated.ts');
    checkOutput(patternOutput, patternText, 'pattern-code.generated.ts');
    checkOutput(iconOutput, iconText, 'icon-code.generated.ts');
    checkOutput(themeOutput, themeText, 'theme-code.generated.ts');
    console.log('Highlighted code matches component, pattern, icon and theme examples.');
  } else {
    writeFileSync(output, text);
    writeFileSync(patternOutput, patternText);
    writeFileSync(iconOutput, iconText);
    writeFileSync(themeOutput, themeText);
    console.log('Generated component-code.generated.ts, pattern-code.generated.ts, icon-code.generated.ts and theme-code.generated.ts.');
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
