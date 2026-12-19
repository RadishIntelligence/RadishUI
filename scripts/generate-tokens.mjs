import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const tokens = JSON.parse(readFileSync(new URL('packages/tokens/src/tokens.json', root), 'utf8'));

function validateEntries(entries, scope) {
  for (const [name, value] of Object.entries(entries)) {
    if (!/^[a-z][a-z0-9-]*$/.test(name) || typeof value !== 'string' || /[;{}\n]/.test(value)) {
      throw new Error(`无效 token（${scope}）：${name}`);
    }
  }
}

const lightNames = Object.keys(tokens.light);
const darkNames = Object.keys(tokens.dark);
if ([...lightNames].sort().join() !== [...darkNames].sort().join()) throw new Error('亮暗主题 token 必须对应');

validateEntries(tokens.shared, 'shared');
validateEntries(tokens.light, 'light');
validateEntries(tokens.dark, 'dark');

const sharedSet = new Set(Object.keys(tokens.shared));
const lightSet = new Set(lightNames);

if (tokens.radii) {
  for (const [preset, values] of Object.entries(tokens.radii)) {
    if (!/^[a-z][a-z0-9-]*$/.test(preset)) throw new Error(`无效圆角预设名：${preset}`);
    validateEntries(values, `radii.${preset}`);
    for (const key of Object.keys(values)) {
      if (!sharedSet.has(key)) throw new Error(`圆角预设 ${preset} 引用了未知共享 token：${key}`);
    }
  }
}

if (tokens.accents) {
  for (const [accent, modes] of Object.entries(tokens.accents)) {
    if (!/^[a-z][a-z0-9-]*$/.test(accent)) throw new Error(`无效主题色预设名：${accent}`);
    if (!modes?.light || !modes?.dark) throw new Error(`主题色预设 ${accent} 必须同时定义 light 与 dark`);
    if (Object.keys(modes.light).sort().join() !== Object.keys(modes.dark).sort().join()) {
      throw new Error(`主题色预设 ${accent} 的亮暗 token 必须对应`);
    }
    validateEntries(modes.light, `accents.${accent}.light`);
    validateEntries(modes.dark, `accents.${accent}.dark`);
    for (const key of Object.keys(modes.light)) {
      if (!lightSet.has(key)) throw new Error(`主题色预设 ${accent} 引用了未知主题 token：${key}`);
    }
  }
}

const block = (selector, values) => `${selector} {\n${Object.entries(values).map(([name, value]) => `  --rd-${name}: ${value};`).join('\n')}\n}\n`;

const sections = [
  block(':root', tokens.shared),
  block(':root, [data-rd-theme="light"]', tokens.light),
  block('[data-rd-theme="dark"]', tokens.dark),
];

if (tokens.radii) {
  for (const [preset, values] of Object.entries(tokens.radii)) {
    sections.push(block(`[data-rd-radius="${preset}"]`, values));
  }
}

if (tokens.accents) {
  for (const [accent, modes] of Object.entries(tokens.accents)) {
    sections.push(block(
      `[data-rd-accent="${accent}"], [data-rd-theme="light"][data-rd-accent="${accent}"], [data-rd-theme="light"] [data-rd-accent="${accent}"], [data-rd-accent="${accent}"] [data-rd-theme="light"]`,
      modes.light,
    ));
    sections.push(block(
      `[data-rd-theme="dark"][data-rd-accent="${accent}"], [data-rd-theme="dark"] [data-rd-accent="${accent}"], [data-rd-accent="${accent}"] [data-rd-theme="dark"]`,
      modes.dark,
    ));
  }
}

const css = '/* Generated from src/tokens.json. Run npm run tokens:generate. */\n' + sections.join('\n');
const output = new URL('packages/tokens/dist/tokens.css', root);
if (process.argv.includes('--check')) {
  if (readFileSync(output, 'utf8') !== css) throw new Error('Token 产物过期，请执行 npm run tokens:generate');
  console.log('Token source and CSS match.');
} else {
  mkdirSync(fileURLToPath(new URL('packages/tokens/dist/', root)), { recursive: true });
  writeFileSync(output, css);
  console.log('Generated token CSS.');
}
