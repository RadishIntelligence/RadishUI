import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import ts from 'typescript';
import { componentCatalog, componentGroups, filterComponents, findComponent, groupLabel } from '../apps/docs/src/component-catalog.ts';
import { hasComponentExamples } from '../apps/docs/src/example-loader.ts';
import { patternCatalog, patternGroups, findPattern } from '../apps/docs/src/pattern-catalog.ts';
import { pilotDocs } from '../apps/docs/src/component-api.generated.ts';
import { behaviorSources, behaviorTopics } from '../apps/docs/src/component-api-types.ts';
import { latestReleaseUrl, siteVersion } from '../apps/docs/src/site-version.ts';
import { buildLlmsText, buildLlmsTextEn } from './generate-llms.mjs';
import { auditApiContract, buildGeneratedApi } from './generate-api.mjs';
import { buildGeneratedCode, buildHighlightedCode, readExampleMetadata, readExampleSources, buildPatternGeneratedCode, buildPatternHighlightedCode, readPatternExampleMetadata, readPatternExampleSources, buildIconGeneratedCode, buildIconHighlightedCode, buildThemeGeneratedCode, buildThemeHighlightedCode } from './generate-code.mjs';

test('component catalog has unique, routable ids and known groups', () => {
  assert.equal(componentCatalog.length, 83);
  assert.equal(new Set(componentCatalog.map(component => component.id)).size, componentCatalog.length);
  assert.equal(new Set(componentCatalog.map(component => component.name)).size, componentCatalog.length);
  for (const component of componentCatalog) {
    assert.match(component.id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(componentGroups.some(group => group.id === component.group), component.id);
    assert.ok(component.summary.trim().length > 0, component.id);
    assert.ok(component.summaryEn.trim().length > 0, `${component.id} 缺少英文摘要`);
    assert.ok(component.status === 'stable' || component.status === 'preview', component.id);
    assert.equal(findComponent(component.id), component);
  }
});

test('component status follows real-page adoption', () => {
  assert.deepEqual(componentCatalog.filter(component => component.status === 'preview').map(component => component.id), [
    'input-otp', 'cascader', 'color-picker', 'calendar', 'date-picker',
    'time-picker', 'tree-select', 'checkbox-group', 'rate', 'transfer',
    'hover-card', 'nav-menu', 'tree', 'sparkline', 'image',
    'canvas-stage', 'floating-rail', 'floating-panel',
  ]);
  // Component pages and interactive playgrounds are documentation showcases, not real
  // workbench adoption: exclude them so only real site pages (workbench, document,
  // foundations, chrome) decide whether a component is internally stable.
  const sourceDir = new URL('../apps/docs/src/', import.meta.url);
  const documentationOnly = new Set(['component-pilot-examples.tsx', 'ComponentDetailPage.tsx', 'ComponentPlayground.tsx', 'PlaygroundPage.tsx', 'pattern-examples.tsx', 'pattern-agent-preview.tsx', 'PatternsPage.tsx', 'PatternDetailPage.tsx']);
  const pageImports = new Set();
  for (const file of readdirSync(sourceDir)) {
    if (!file.endsWith('.tsx') || documentationOnly.has(file)) continue;
    const source = readFileSync(new URL(file, sourceDir), 'utf8');
    for (const match of source.matchAll(/import\s+(?:type\s+)?\{([^}]*)\}\s+from\s+'@radishintelligence\/radish-ui-react'/g)) {
      for (const imported of match[1].split(',')) {
        const name = imported.replace(/^type\s+/, '').split(/\s+as\s+/)[0].trim();
        if (name) pageImports.add(name);
      }
    }
  }
  for (const component of componentCatalog) {
    const doc = pilotDocs[component.id];
    const entryNames = new Set([component.name, ...(doc?.api.map(row => row.component).filter(Boolean) ?? [])]);
    const adopted = [...entryNames].some(name => pageImports.has(name));
    assert.equal(adopted, component.status === 'stable', component.status === 'stable'
      ? `${component.id} 标为内部稳定，但没有站内真实页面导入`
      : `${component.id} 标为预览，但已被站内真实页面导入`);
  }
});

test('pattern catalog composes stable components and keeps bilingual copy', () => {
  assert.equal(patternCatalog.length, 9);
  assert.deepEqual(patternCatalog.map(pattern => pattern.id), [
    'resource-browser',
    'settings-form',
    'create-resource-dialog',
    'destructive-confirmation',
    'async-state-recovery',
    'inline-draft-safeguard',
    'batch-table-actions',
    'multi-step-wizard',
    'ai-agent-workspace',
  ]);
  assert.equal(new Set(patternCatalog.map(pattern => pattern.id)).size, patternCatalog.length);
  assert.ok(patternGroups.length >= 3);
  for (const pattern of patternCatalog) {
    assert.ok(patternGroups.some(group => group.id === pattern.group), pattern.id);
    assert.ok(pattern.title.zh.trim() && pattern.title.en.trim(), pattern.id);
    assert.ok(pattern.summary.zh.trim() && pattern.summary.en.trim(), pattern.id);
    assert.equal(/[一-鿿]/.test(`${pattern.title.en} ${pattern.summary.en}`), false, `${pattern.id} 的英文文案仍含中文`);
    for (const item of [...pattern.whenToUse, ...pattern.states.flatMap(state => [state.title, state.text]), ...pattern.keyboard.flatMap(item => [item.title, item.text]), ...pattern.adoptedIn.map(item => item.label)]) {
      assert.ok(item.zh.trim() && item.en.trim(), pattern.id);
      assert.equal(/[一-鿿]/.test(item.en), false, `${pattern.id} 的英文条目仍含中文`);
    }
    for (const id of pattern.components) {
      const component = findComponent(id);
      assert.ok(component, `${pattern.id} 缺少组件 ${id}`);
      assert.equal(component.status, 'stable', `${pattern.id} 引用了非 stable 组件 ${id}`);
      assert.ok(component.detail, `${pattern.id} 的组件 ${id} 没有独立文档页`);
    }
    for (const id of pattern.related) {
      assert.ok(findPattern(id), `${pattern.id} 缺少相关模式 ${id}`);
      assert.notEqual(id, pattern.id);
    }
    for (const item of pattern.adoptedIn) {
      assert.ok(item.href === '#/resources' || item.href === '#/settings' || item.href === '#/assistant' || /^#\/document\/[a-z0-9-]+$/.test(item.href), item.href);
    }
    assert.equal(findPattern(pattern.id), pattern);
  }

  const examples = readPatternExampleMetadata();
  assert.equal(examples.size, patternCatalog.length);
  for (const pattern of patternCatalog) {
    const list = examples.get(pattern.id);
    assert.ok(list && list.size >= 1, `${pattern.id} 缺少示例`);
    for (const [exampleId, entry] of list) {
      for (const field of ['title', 'titleEn', 'description', 'descriptionEn']) assert.ok(entry[field].trim().length > 0, `${pattern.id}.${exampleId} 缺少 ${field}`);
      for (const field of ['titleEn', 'descriptionEn']) assert.equal(/[一-鿿]/.test(entry[field]), false, `${pattern.id}.${exampleId}.${field} 仍含中文`);
      assert.notEqual(entry.titleEn, entry.title, `${pattern.id}.${exampleId} 的英文标题与中文相同`);
      assert.ok(entry.code.trim().length > 20 && entry.code.includes('<'), `${pattern.id}.${exampleId} 的代码不可用`);
    }
  }

  const source = readFileSync(new URL('../apps/docs/src/pattern-examples.tsx', import.meta.url), 'utf8');
  const componentSubparts = new Set(['TabsList', 'TabsContent', 'Message']);
  for (const match of source.matchAll(/import\s+\{([^}]*)\}\s+from\s+'@radishintelligence\/radish-ui-react'/g)) {
    for (const raw of match[1].split(',')) {
      const imported = raw.trim();
      if (!imported || imported.startsWith('type ')) continue;
      const name = imported.split(/\s+as\s+/)[0].trim();
      if (componentSubparts.has(name)) continue;
      const component = componentCatalog.find(item => item.name === name);
      assert.ok(component, `${name} 不是组件目录项`);
      assert.equal(component.status, 'stable', `${name} 不是 stable 组件`);
    }
  }
  assert.doesNotMatch(source, /from\s+'\.\/(ResourcesPage|SettingsPage|ArticlePage)'/);
  assert.equal([...source.matchAll(/preview:\s*</g)].length, patternCatalog.length);
});

test('pattern-code.generated.ts matches pattern examples', () => {
  const file = new URL('../apps/docs/src/pattern-code.generated.ts', import.meta.url);
  assert.equal(readFileSync(file, 'utf8'), buildPatternGeneratedCode());
  const { entries, roles } = buildPatternHighlightedCode();
  const examples = readPatternExampleSources();
  const snippets = new Map(entries);
  assert.equal(snippets.size, entries.length);
  assert.equal(entries.length, [...examples.values()].reduce((total, list) => total + list.size, 0));
  for (const pattern of patternCatalog) {
    const list = examples.get(pattern.id);
    assert.ok(list && list.size >= 1, `${pattern.id} 缺少示例`);
    for (const exampleId of list.keys()) assert.ok(snippets.has(`${pattern.id}/${exampleId}`), `${pattern.id}/${exampleId} 缺少高亮产物`);
  }
  for (const [key, html] of entries) {
    assert.doesNotMatch(html.replace(/<span class="tok-[a-z]">|<\/span>/g, ''), /[<>]/, `${key} 的产物含未转义标记`);
  }
  for (const role of ['a', 'k', 'n', 's', 't']) assert.ok(roles.has(role), `缺少 token 角色 ${role}`);
  assert.deepEqual([...roles].filter(role => !['a', 'c', 'k', 'n', 's', 't'].includes(role)), []);
});

test('catalog summaries and examples keep English copy in sync', () => {
  for (const component of componentCatalog) {
    assert.equal(/[\u4e00-\u9fff]/.test(component.summaryEn), false, `${component.id} 的英文摘要仍含中文`);
  }
  const examples = readExampleMetadata();
  assert.equal(examples.size, componentCatalog.length);
  assert.equal([...examples.values()].reduce((total, entries) => total + entries.size, 0), 292);
  for (const component of componentCatalog) {
    const entries = examples.get(component.id);
    assert.ok(entries && entries.size >= 3, `${component.id} 的示例少于 3 个`);
    for (const [exampleId, entry] of entries) {
      for (const field of ['title', 'titleEn', 'description', 'descriptionEn']) {
        assert.ok(entry[field].trim().length > 0, `${component.id}.${exampleId} 缺少 ${field}`);
      }
      for (const field of ['titleEn', 'descriptionEn']) {
        assert.equal(/[\u4e00-\u9fff]/.test(entry[field]), false, `${component.id}.${exampleId}.${field} 仍含中文`);
      }
      assert.notEqual(entry.titleEn, entry.title, `${component.id}.${exampleId} 的英文标题与中文相同`);
    }
  }
});

test('pilot entries have API rows and a dedicated page', () => {
  const pilots = componentCatalog.filter(component => component.detail);
  assert.deepEqual(pilots.map(component => component.id), [
    'button', 'icon-button', 'form-field', 'form', 'input', 'input-number', 'textarea', 'input-otp',
    'select', 'combobox', 'multi-select', 'cascader', 'slider', 'color-picker', 'calendar', 'date-picker',
    'date-range-picker', 'time-picker', 'tree-select', 'tag-input', 'upload', 'radio-group', 'avatar',
    'badge', 'tag', 'kbd', 'toggle-group', 'checkbox', 'checkbox-group', 'rate', 'transfer', 'switch', 'tabs',
    'status-badge', 'dialog', 'confirm-dialog', 'accordion', 'drawer', 'menu', 'popover', 'popconfirm',
    'context-menu', 'hover-card', 'inline-alert', 'empty', 'result', 'skeleton', 'progress', 'spin',
    'toast', 'tooltip', 'pagination', 'table-of-contents', 'breadcrumb', 'command', 'steps', 'nav-menu',
    'card', 'section', 'description-list', 'table', 'tree', 'data-table', 'timeline', 'statistic',
    'sparkline', 'image', 'typography', 'separator', 'theme', 'config-provider', 'scroll-area', 'code-block', 'resizable', 'prompt-input', 'conversation', 'reasoning-steps', 'plan-card', 'tool-call', 'message-actions', 'canvas-stage', 'floating-rail', 'floating-panel',
  ]);
  for (const component of pilots) {
    assert.equal(hasComponentExamples(component.id), true, `${component.id} 缺少 example-loader 懒加载登记`);
    const doc = pilotDocs[component.id];
    assert.ok(doc, component.id);
    assert.ok(doc.api.length >= 2, component.id);
    assert.ok(doc.behavior.length >= 3, component.id);
    assert.ok(doc.related.every(id => findComponent(id)), component.id);
    assert.match(doc.importCode, new RegExp(`from '@radishintelligence/radish-ui-react'`), component.id);
  }
  for (const id of Object.keys(pilotDocs)) assert.equal(findComponent(id)?.detail, true, id);
});

test('API rows and behavior declarations carry English copy', () => {
  let apiRows = 0;
  let behaviorEntries = 0;
  for (const component of componentCatalog) {
    const doc = pilotDocs[component.id];
    for (const row of doc.api) {
      apiRows += 1;
      const label = `${component.id}${row.component ? `.${row.component}` : ''}.${row.name}`;
      assert.ok(row.descriptionEn?.trim(), `${label} 缺少英文说明`);
      assert.equal(/[\u4e00-\u9fff]/.test(row.descriptionEn), false, `${label} 的英文说明含中文`);
      assert.notEqual(row.descriptionEn, row.description, `${label} 的英文说明与中文相同`);
    }
    for (const item of doc.behavior) {
      behaviorEntries += 1;
      assert.ok(item.textEn?.trim(), `${component.id} 缺少英文行为声明`);
      assert.equal(/[\u4e00-\u9fff]/.test(item.textEn), false, `${component.id} 的英文行为声明含中文`);
      assert.notEqual(item.textEn, item.text, `${component.id} 的英文行为声明与中文相同`);
    }
  }
  assert.equal(apiRows, 1083);
  assert.equal(behaviorEntries, 319);
});

test('component-api.generated.ts matches component source types', () => {
  const file = new URL('../apps/docs/src/component-api.generated.ts', import.meta.url);
  assert.equal(readFileSync(file, 'utf8'), buildGeneratedApi());
});

test('behavior declarations cover every component with sources and topics', () => {
  for (const component of componentCatalog) {
    const doc = pilotDocs[component.id];
    assert.ok(doc.behavior.length >= 3, component.id);
    for (const item of doc.behavior) {
      assert.ok(behaviorTopics.includes(item.topic), `${component.id}: ${item.topic}`);
      assert.ok(behaviorSources.includes(item.source), `${component.id}: ${item.source}`);
      assert.ok(item.text.trim().length > 0, component.id);
    }
    assert.ok(doc.behavior.some(item => item.topic === 'keyboard'), `${component.id} 缺少键盘行为`);
    assert.ok(doc.behavior.some(item => item.topic !== 'limitation'), `${component.id} 只有限制声明`);
  }
  const sources = new Set(componentCatalog.flatMap(component => pilotDocs[component.id].behavior.map(item => item.source)));
  assert.deepEqual([...sources].sort(), ['native', 'radish', 'radix']);
  const topics = new Set(componentCatalog.flatMap(component => pilotDocs[component.id].behavior.map(item => item.topic)));
  assert.deepEqual([...topics].sort(), ['aria', 'focus', 'keyboard', 'limitation']);
});

test('authored contract only keeps fields the source cannot provide', () => {
  const audit = auditApiContract();
  assert.deepEqual(audit.problems, []);
  assert.deepEqual(audit.tightening, []);
  // Default values that are not destructured in source stay authored; adding or
  // removing one should be a deliberate contract change, not silent drift.
  const authoredDefaults = audit.fallbacks
    .filter(fallback => fallback.fields.includes('defaultValue'))
    .map(fallback => `${fallback.id}.${fallback.name}`)
    .sort();
  assert.deepEqual(authoredDefaults, [
    'accordion.collapsible',
    'accordion.type',
    'button.disabled',
    'form-field.required',
    'icon-button.disabled',
    'icon-button.type',
    'select.disabled',
    'select.required',
    'tag-input.disabled',
    'textarea.readOnly',
    'toggle-group.type',
  ]);
});

test('descriptions and default values come from component source', () => {
  const row = (id, name, component) => {
    const found = pilotDocs[id].api.find(entry => entry.name === name && (!component || entry.component === component));
    assert.ok(found, `${id}.${name}`);
    return found;
  };
  assert.equal(row('button', 'variant').description, '操作层级；一个区域只保留一个主要操作。');
  assert.equal(row('button', 'variant').defaultValue, "'primary'");
  assert.equal(row('button', 'asChild').defaultValue, 'false');
  assert.equal(row('icon-button', 'variant').defaultValue, "'ghost'");
  assert.equal(row('icon-button', 'size').defaultValue, "'md'");
  assert.equal(row('dialog', 'role').defaultValue, "'dialog'");
  assert.equal(row('pagination', 'pageSizeOptions').defaultValue, '[5, 10, 20, 50]');
  assert.equal(row('table-of-contents', 'hrefFor').defaultValue, 'id => `#${id}`');
  assert.equal(row('card', 'tone').description, '表面角色：内容卡、弱化内嵌或预览画布。');
  assert.equal(row('card', 'interactive').defaultValue, 'false');
  assert.equal(row('toggle-group', 'iconOnly').defaultValue, 'false');
  assert.equal(row('toggle-group', 'shape').defaultValue, "'pill'");
  assert.equal(row('section', 'size').description, 'md 阅读区块；sm 密集参考区。');
  assert.equal(row('popover', 'side').defaultValue, "'bottom'");
  assert.equal(row('popover', 'arrow').defaultValue, 'false');
  assert.equal(row('separator', 'orientation').defaultValue, "'horizontal'");
  assert.equal(row('separator', 'decorative').defaultValue, 'true');
  assert.equal(row('theme', 'asChild').defaultValue, 'false');
  assert.equal(row('toast', 'position', 'Toaster').defaultValue, "'bottom-right'");
  assert.equal(row('toast', 'maxVisible', 'Toaster').defaultValue, '4');
  assert.equal(row('breadcrumb', 'label', 'Breadcrumb').defaultValue, "'面包屑导航'");
  assert.equal(row('slider', 'min').defaultValue, '0');
  assert.equal(row('slider', 'max').defaultValue, '100');
  assert.equal(row('progress', 'tone').defaultValue, "'accent'");
  assert.equal(row('progress', 'size').defaultValue, "'md'");
  assert.equal(row('combobox', 'surface', 'Combobox').defaultValue, "'outline'");
  assert.equal(row('command', 'enableShortcut', 'CommandDialog').defaultValue, 'true');
  assert.equal(row('input', 'clearable', 'Input').defaultValue, 'false');
  assert.equal(row('input', 'showCount', 'Input').defaultValue, 'false');
  assert.equal(row('input', 'visibilityToggle', 'PasswordInput').defaultValue, 'true');
  assert.equal(row('form', 'layout', 'Form').defaultValue, "'vertical'");
  assert.equal(row('form', 'removable', 'FormList').defaultValue, 'true');
  assert.equal(row('checkbox-group', 'orientation', 'CheckboxGroup').defaultValue, "'vertical'");
  assert.equal(row('multi-select', 'clearable', 'MultiSelect').defaultValue, 'true');
  assert.equal(row('cascader', 'expandTrigger', 'Cascader').defaultValue, "'click'");
  assert.equal(row('rate', 'count').defaultValue, '5');
  assert.equal(row('color-picker', 'showText').defaultValue, 'true');
  assert.equal(row('calendar', 'weekStartsOn').defaultValue, '1');
  assert.equal(row('date-picker', 'clearable').defaultValue, 'true');
  assert.equal(row('date-range-picker', 'weekStartsOn', 'DateRangePicker').defaultValue, '1');
  assert.equal(row('time-picker', 'showSeconds').defaultValue, 'false');
  assert.equal(row('tree', 'checkStrictly', 'Tree').defaultValue, 'false');
  assert.equal(row('tree-select', 'searchable').defaultValue, 'true');
  assert.equal(row('data-table', 'childrenColumnName', 'DataTable').defaultValue, "'children'");
  assert.equal(row('transfer', 'searchable', 'Transfer').defaultValue, 'false');
  assert.equal(row('steps', 'orientation', 'Steps').defaultValue, "'horizontal'");
  assert.equal(row('nav-menu', 'collapsed', 'NavMenu').defaultValue, 'false');
  assert.equal(row('timeline', 'reverse', 'Timeline').defaultValue, 'false');
  assert.equal(row('result', 'status').defaultValue, "'info'");
  assert.equal(row('image', 'preview').defaultValue, 'true');
  assert.equal(row('progress', 'type').defaultValue, "'line'");
  assert.equal(row('drawer', 'size').defaultValue, "'md'");
  assert.equal(row('table', 'direction', 'TableSortButton').defaultValue, "'none'");
  assert.equal(row('table', 'disabled', 'TableSelectCheckbox').defaultValue, 'false');
  assert.equal(row('badge', 'overflowCount').defaultValue, '99');
  assert.equal(row('spin', 'spinning').defaultValue, 'true');
  assert.equal(row('popconfirm', 'tone').defaultValue, "'warning'");
  assert.equal(row('scroll-area', 'orientation').defaultValue, "'vertical'");
  assert.equal(row('table', 'label').description, '表格的可访问名称，渲染为视觉隐藏的 caption。');
  assert.equal(row('description-list', 'items').description, '标签 / 值条目；按数组顺序渲染为原生 dl 的分组。');
  assert.equal(row('description-list', 'items').type, 'readonly DescriptionListItem[]');
  assert.equal(row('description-list', 'items').required, true);
  for (const doc of Object.values(pilotDocs)) {
    for (const entry of doc.api) {
      if (/^on[A-Z]/.test(entry.name) || entry.name === 'hrefFor' || entry.name === 'removeLabel') {
        assert.match(entry.type, /=>|Handler</, `${entry.name} 应保留函数类型`);
      }
    }
  }
});

test('example catalog covers every detail component with usable snippets', () => {
  function collectExampleProperties(fileUrl, variableName) {
    const source = ts.createSourceFile(fileUrl.pathname, readFileSync(fileUrl, 'utf8'),
      ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);
    let catalog;
    const findCatalog = node => {
      if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === variableName) catalog = node.initializer;
      ts.forEachChild(node, findCatalog);
    };
    ts.forEachChild(source, findCatalog);
    assert.ok(catalog && ts.isObjectLiteralExpression(catalog), `${variableName} 必须是对象字面量`);

    const collected = [];
    for (const property of catalog.properties) {
      if (ts.isSpreadAssignment(property)) {
        assert.ok(ts.isIdentifier(property.expression), `${variableName} 的展开项必须是具名标识符`);
        const spreadName = property.expression.text;
        let target;
        for (const stmt of source.statements) {
          if (!ts.isImportDeclaration(stmt) || !stmt.importClause?.namedBindings
            || !ts.isNamedImports(stmt.importClause.namedBindings)) continue;
          for (const spec of stmt.importClause.namedBindings.elements) {
            if (spec.name.text !== spreadName) continue;
            const rel = stmt.moduleSpecifier.text;
            const resolved = /\.(tsx|ts)$/.test(rel) ? rel : `${rel}.tsx`;
            target = { url: new URL(resolved, fileUrl), name: spec.propertyName?.text ?? spec.name.text };
          }
        }
        assert.ok(target, `找不到展开模块 ${spreadName}`);
        collected.push(...collectExampleProperties(target.url, target.name));
        continue;
      }
      assert.ok(ts.isPropertyAssignment(property), '示例目录项必须是属性赋值或模块展开');
      collected.push({ property, source });
    }
    return collected;
  }

  const rootFile = new URL('../apps/docs/src/component-pilot-examples.tsx', import.meta.url);
  const details = new Map();
  for (const { property, source } of collectExampleProperties(rootFile, 'pilotExamples')) {
    const key = ts.isIdentifier(property.name) || ts.isStringLiteral(property.name) ? property.name.text : undefined;
    assert.ok(key, '示例目录键必须可静态读取');
    assert.ok(!details.has(key), `示例目录键重复：${key}`);
    assert.ok(ts.isArrayLiteralExpression(property.initializer), `${key} 的示例必须是数组`);
    const examples = property.initializer.elements;
    assert.ok(examples.length >= 3, `${key} 至少需要 3 个示例`);
    const ids = new Set();
    for (const element of examples) {
      assert.ok(ts.isObjectLiteralExpression(element), `${key} 的示例必须是对象字面量`);
      const fields = new Map(element.properties.filter(entry => ts.isPropertyAssignment(entry))
        .map(entry => [entry.name.getText(source).replace(/^'|'$/g, ''), entry.initializer]));
      const id = fields.get('id');
      const title = fields.get('title');
      const description = fields.get('description');
      const code = fields.get('code');
      assert.ok(id && ts.isStringLiteral(id) && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(id.text), `${key} 示例缺少可路由 id`);
      assert.ok(!ids.has(id.text), `${key} 示例 id 重复：${id.text}`);
      ids.add(id.text);
      assert.ok(title && ts.isStringLiteral(title) && title.text.trim().length > 0, `${key}.${id.text} 缺少标题`);
      assert.ok(description && ts.isStringLiteral(description) && description.text.trim().length > 0, `${key}.${id.text} 缺少说明`);
      const snippet = code && (ts.isStringLiteral(code) || ts.isNoSubstitutionTemplateLiteral(code)) ? code.text : undefined;
      assert.ok(snippet && snippet.trim().length > 20 && snippet.includes('<'), `${key}.${id.text} 的代码片段不可用`);
      assert.ok(fields.has('preview'), `${key}.${id.text} 缺少预览`);
    }
    details.set(key, examples.length);
  }
  const detailIds = componentCatalog.filter(component => component.detail).map(component => component.id).sort();
  assert.deepEqual([...details.keys()].sort(), detailIds);
});

test('icon-code.generated.ts matches icon usage snippets', () => {
  const file = new URL('../apps/docs/src/icon-code.generated.ts', import.meta.url);
  assert.equal(readFileSync(file, 'utf8'), buildIconGeneratedCode());
  const { entries, roles } = buildIconHighlightedCode();
  assert.deepEqual(entries.map(([locale]) => locale), ['zh', 'en']);
  for (const [locale, html] of entries) {
    assert.doesNotMatch(html.replace(/<span class="tok-[a-z]">|<\/span>/g, ''), /[<>]/, `icon.${locale} 的产物含未转义标记`);
  }
  for (const role of ['c', 'k', 's', 't']) assert.ok(roles.has(role), `图标示例缺少 token 角色 ${role}`);
});

test('theme-code.generated.ts matches theme initialization snippets', () => {
  const file = new URL('../apps/docs/src/theme-code.generated.ts', import.meta.url);
  assert.equal(readFileSync(file, 'utf8'), buildThemeGeneratedCode());
  const { entries, roles } = buildThemeHighlightedCode();
  assert.deepEqual(entries.map(([locale]) => locale), ['zh', 'en']);
  for (const [locale, html] of entries) {
    assert.doesNotMatch(html.replace(/<span class="tok-[a-z]">|<\/span>/g, ''), /[<>]/, `theme.${locale} 的产物含未转义标记`);
  }
  for (const role of ['c', 'k', 's']) assert.ok(roles.has(role), `主题范例缺少 token 角色 ${role}`);
});

test('component-code.generated.ts matches example sources', () => {
  const file = new URL('../apps/docs/src/component-code.generated.ts', import.meta.url);
  assert.equal(readFileSync(file, 'utf8'), buildGeneratedCode());
});

test('highlighted code covers every import and example with escaped token markup', () => {
  const { entries, roles } = buildHighlightedCode();
  const examples = readExampleSources();
  const snippets = new Map(entries);
  assert.equal(snippets.size, entries.length);
  assert.equal(entries.length, Object.keys(pilotDocs).length + [...examples.values()].reduce((total, list) => total + list.size, 0));
  for (const id of Object.keys(pilotDocs)) {
    assert.ok(snippets.has(`${id}/import`), `${id}/import 缺少高亮产物`);
    for (const exampleId of examples.get(id).keys()) assert.ok(snippets.has(`${id}/${exampleId}`), `${id}/${exampleId} 缺少高亮产物`);
  }
  for (const [key, html] of entries) {
    // Only generated span wrappers may carry markup; token text stays HTML-escaped,
    // so attribute-looking text (onSubmit=, />) inside a snippet cannot become markup.
    assert.doesNotMatch(html.replace(/<span class="tok-[a-z]">|<\/span>/g, ''), /[<>]/, `${key} 的产物含未转义标记`);
  }
  for (const role of ['a', 'k', 'n', 's', 't']) assert.ok(roles.has(role), `缺少 token 角色 ${role}`);
  assert.deepEqual([...roles].filter(role => !['a', 'c', 'k', 'n', 's', 't'].includes(role)), []);
});

test('a workspace version bump leaves confirmed release claims and links unchanged in both languages', () => {
  const workspace = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
  const [year, month, sequence] = siteVersion.split('.');
  const candidate = `${year}.${month}.${Number(sequence) + 1}`;
  for (const [build, field, confirmed] of [
    [buildLlmsText, '- 工作区包版本：', `- 最近确认发行：${siteVersion}（${latestReleaseUrl}）`],
    [buildLlmsTextEn, '- Workspace package version: ', `- Latest confirmed release: ${siteVersion} (${latestReleaseUrl})`],
  ]) {
    const header = version => build(version).split('\n## ', 1)[0];
    assert.ok(header().includes(`${field}${workspace}\n`));
    const next = header(candidate);
    assert.ok(next.includes(`${field}${candidate}\n`));
    assert.ok(next.includes(`${confirmed}\n`));
    assert.equal(next.replace(field + candidate, field + siteVersion), header(siteVersion));
  }
});

test('both llms files identify site adoption for each catalog entry', () => {
  for (const [text, label] of [[buildLlmsText(), '- 站内状态：'], [buildLlmsTextEn(), '- Site status: ']]) {
    assert.equal(text.split('\n').filter(line => line.startsWith(label)).length, componentCatalog.length);
    for (const entry of componentCatalog) {
      assert.ok(text.includes(`/#/components/${entry.id}\n${label}${entry.status}\n`), entry.id);
    }
  }
});

test('llms.txt and llms-en.txt match generated component contracts', () => {
  for (const [file, build] of [['llms.txt', buildLlmsText], ['llms-en.txt', buildLlmsTextEn]]) {
    const target = new URL(`../apps/docs/public/${file}`, import.meta.url);
    assert.equal(readFileSync(target, 'utf8'), build(), file);
  }
  const chinese = buildLlmsText();
  const english = buildLlmsTextEn();
  assert.ok(chinese.includes('工作区最新 / next'));
  assert.ok(english.includes('Workspace latest / next'));
  assert.ok(chinese.includes('## 设计与组合约束（Design & Composition Rules）'));
  assert.ok(english.includes('## Design & Composition Rules'));
  for (const marker of ['DR-01', 'DR-12', 'DR-17', 'DR-18', '@container']) {
    assert.ok(chinese.includes(marker), `llms.txt 缺少 ${marker}`);
    assert.ok(english.includes(marker), `llms-en.txt 缺少 ${marker}`);
  }
  assert.ok(english.includes('## Patterns'));
  for (const component of componentCatalog) assert.ok(english.includes(component.summaryEn), `${component.id} 缺少英文摘要`);
  for (const pattern of patternCatalog) assert.ok(english.includes(pattern.summary.en), `${pattern.id} 缺少英文摘要`);
  // Default values are source literals (some are Chinese demo defaults); strip code spans
  // before checking that the prose itself has no Chinese.
  assert.equal(/[一-鿿]/.test(english.replace(/`[^`]*`/g, '')), false, 'llms-en.txt 的说明仍含中文');
});

test('catalog search filters names, summaries and group labels in both locales', () => {
  assert.equal(filterComponents('').length, componentCatalog.length);
  const buttonResults = filterComponents('button').map(component => component.id);
  assert.ok(buttonResults.includes('button'), '英文名匹配 Button');
  assert.ok(buttonResults.includes('icon-button'), '英文名匹配 IconButton');
  // English summaries also match: InputNumber / TagInput / Accordion / Toast mention buttons.
  for (const id of buttonResults) assert.ok(findComponent(id), id);
  assert.deepEqual(filterComponents('表单').map(component => component.id), ['select']);
  assert.deepEqual(filterComponents('sticky header').map(component => component.id), ['table', 'floating-panel']);
  assert.deepEqual(filterComponents('没有这个组件'), []);
  assert.equal(groupLabel('fields'), '字段');
  assert.equal(groupLabel('fields', 'en'), 'Fields');
});
