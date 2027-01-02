import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);

export const CONTRAST_PAIRS = [
  ['text-primary', 'bg-app', 4.5],
  ['text-primary', 'bg-canvas', 4.5],
  ['text-primary', 'bg-surface', 4.5],
  ['text-primary', 'bg-muted', 4.5],
  ['text-primary', 'bg-elevated', 4.5],
  ['text-primary', 'surface-frosted', 4.5],
  ['text-primary', 'surface-well', 4.5],
  ['text-secondary', 'bg-app', 4.5],
  ['text-secondary', 'bg-canvas', 4.5],
  ['text-secondary', 'bg-surface', 4.5],
  ['text-secondary', 'bg-muted', 4.5],
  ['text-secondary', 'surface-frosted', 4.5],
  ['text-secondary', 'surface-well', 4.5],
  ['text-tertiary', 'bg-surface', 3.0],
  ['text-action', 'bg-surface', 4.5],
  ['text-action', 'bg-app', 4.5],
  ['text-action', 'action-soft', 4.5],
  ['text-action', 'bg-selected', 4.5],
  ['text-on-action', 'action-primary', 4.5],
  ['text-on-action', 'action-hover', 4.5],
  ['text-on-danger', 'danger-solid', 4.5],
  ['text-on-danger', 'danger-solid-hover', 4.5],
  ['state-success', 'bg-surface', 4.5],
  ['state-success', 'state-success-soft', 4.5],
  ['state-warning', 'bg-surface', 4.5],
  ['state-warning', 'state-warning-soft', 4.5],
  ['state-danger', 'bg-surface', 4.5],
  ['state-danger', 'state-danger-soft', 4.5],
  ['state-info', 'bg-surface', 4.5],
  ['state-info', 'state-info-soft', 4.5],
  ['border-control', 'bg-surface', 3.0],
  ['focus-ring', 'bg-surface', 3.0],
  ['action-primary', 'bg-surface', 3.0],
  ['brand-primary', 'bg-surface', 3.0],
];

export function parseCssColor(raw) {
  const value = raw.trim();
  if (value.startsWith('#')) {
    const hex = value.length === 4
      ? value.slice(1).split('').map(ch => ch + ch).join('')
      : value.slice(1);
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) throw new Error(`无法解析色值：${raw}`);
    return [
      Number.parseInt(hex.slice(0, 2), 16),
      Number.parseInt(hex.slice(2, 4), 16),
      Number.parseInt(hex.slice(4, 6), 16),
      1,
    ];
  }
  const match = value.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/);
  if (!match) throw new Error(`无法解析色值：${raw}`);
  return [
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    match[4] === undefined ? 1 : Number(match[4]),
  ];
}

function compositeOver(fg, bg) {
  const alpha = fg[3];
  return [
    fg[0] * alpha + bg[0] * (1 - alpha),
    fg[1] * alpha + bg[1] * (1 - alpha),
    fg[2] * alpha + bg[2] * (1 - alpha),
    1,
  ];
}

function relativeLuminance([r, g, b]) {
  const channel = v => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(fgRaw, bgRaw, baseBgRaw) {
  let bg = parseCssColor(bgRaw);
  if (bg[3] < 1) bg = compositeOver(bg, parseCssColor(baseBgRaw));
  let fg = parseCssColor(fgRaw);
  if (fg[3] < 1) fg = compositeOver(fg, bg);
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function validateTokenContrast(tokenSource) {
  const failures = [];
  const accentEntries = Object.entries(tokenSource.accents ?? { default: { light: {}, dark: {} } });
  let checked = 0;
  for (const mode of ['light', 'dark']) {
    for (const [accent, overrides] of accentEntries) {
      const palette = { ...tokenSource[mode], ...(overrides?.[mode] ?? {}) };
      for (const [fgKey, bgKey, minRatio] of CONTRAST_PAIRS) {
        const ratio = contrastRatio(palette[fgKey], palette[bgKey], palette['bg-surface']);
        checked += 1;
        if (ratio < minRatio) {
          failures.push(`${mode}/${accent} ${fgKey} on ${bgKey} = ${ratio.toFixed(2)}:1 < ${minRatio}:1`);
        }
      }
    }
  }
  if (failures.length > 0) {
    throw new Error(`Token WCAG 2.1 对比度不达标（${failures.length} 项）：\n- ${failures.join('\n- ')}`);
  }
  return checked;
}

function validateEntries(entries, scope) {
  for (const [name, value] of Object.entries(entries)) {
    if (!/^[a-z][a-z0-9-]*$/.test(name) || typeof value !== 'string' || /[;{}\n]/.test(value)) {
      throw new Error(`无效 token（${scope}）：${name}`);
    }
  }
}

function inferDtcgType(name, value) {
  if (name.startsWith('font-sans') || name.startsWith('font-mono')) return 'fontFamily';
  if (name.startsWith('motion-')) return 'duration';
  if (name.startsWith('ease-')) return 'cubicBezier';
  if (name.startsWith('shadow-') || name.startsWith('specular-')) return 'shadow';
  if (value.startsWith('#') || value.startsWith('rgb')) return 'color';
  if (/^\d+(?:\.\d+)?(?:px|rem)$/.test(value.trim())) return 'dimension';
  return 'string';
}

function toDtcgGroup(entries) {
  const out = {};
  for (const [name, value] of Object.entries(entries)) {
    out[name] = { $type: inferDtcgType(name, value), $value: value };
  }
  return out;
}

export function buildDtcgTokens(tokenSource) {
  const dtcg = {
    $description: 'RadishUI semantic design tokens (W3C DTCG format generated from src/tokens.json).',
    shared: toDtcgGroup(tokenSource.shared),
    light: toDtcgGroup(tokenSource.light),
    dark: toDtcgGroup(tokenSource.dark),
  };
  if (tokenSource.radii) {
    dtcg.radii = Object.fromEntries(
      Object.entries(tokenSource.radii).map(([preset, values]) => [preset, toDtcgGroup(values)]),
    );
  }
  if (tokenSource.accents) {
    dtcg.accents = Object.fromEntries(
      Object.entries(tokenSource.accents).map(([accent, modes]) => [
        accent,
        { light: toDtcgGroup(modes.light), dark: toDtcgGroup(modes.dark) },
      ]),
    );
  }
  return JSON.stringify(dtcg, null, 2) + '\n';
}

export function buildTailwindThemeCss(tokenSource) {
  const lines = [];
  for (const [name, value] of Object.entries(tokenSource.light)) {
    if (value.startsWith('#') || value.startsWith('rgb')) {
      lines.push(`  --color-rd-${name}: var(--rd-${name});`);
    } else if (name.startsWith('shadow-')) {
      lines.push(`  --shadow-rd-${name.slice('shadow-'.length)}: var(--rd-${name});`);
    }
  }
  for (const name of Object.keys(tokenSource.shared)) {
    if (name.startsWith('radius-')) {
      lines.push(`  --radius-rd-${name.slice('radius-'.length)}: var(--rd-${name});`);
    } else if (name.startsWith('space-')) {
      lines.push(`  --spacing-rd-${name.slice('space-'.length)}: var(--rd-${name});`);
    } else if (name.startsWith('font-size-')) {
      lines.push(`  --text-rd-${name.slice('font-size-'.length)}: var(--rd-${name});`);
    } else if (name === 'font-sans' || name === 'font-mono') {
      lines.push(`  --font-rd-${name.slice('font-'.length)}: var(--rd-${name});`);
    } else if (name.startsWith('ease-')) {
      lines.push(`  --ease-rd-${name.slice('ease-'.length)}: var(--rd-${name});`);
    }
  }
  return [
    '/* Generated from src/tokens.json for Tailwind CSS v4 @theme. Run npm run tokens:generate. */',
    '@theme {',
    ...lines,
    '}',
    '',
  ].join('\n');
}

export function buildTokenJsAndTypes(tokenSource) {
  const allKeys = [...new Set([...Object.keys(tokenSource.shared), ...Object.keys(tokenSource.light)])];
  const tokenVars = Object.fromEntries(allKeys.map(key => [key, `var(--rd-${key})`]));
  const js = [
    '// Generated from src/tokens.json. Run npm run tokens:generate.',
    `export const sharedTokens = Object.freeze(${JSON.stringify(tokenSource.shared, null, 2)});`,
    `export const lightTokens = Object.freeze(${JSON.stringify(tokenSource.light, null, 2)});`,
    `export const darkTokens = Object.freeze(${JSON.stringify(tokenSource.dark, null, 2)});`,
    `export const radiiTokens = Object.freeze(${JSON.stringify(tokenSource.radii ?? {}, null, 2)});`,
    `export const accentTokens = Object.freeze(${JSON.stringify(tokenSource.accents ?? {}, null, 2)});`,
    `export const tokenVars = Object.freeze(${JSON.stringify(tokenVars, null, 2)});`,
    '',
  ].join('\n');

  const keyUnion = keys => '\n' + keys.map(key => `  | '${key}'`).join('\n');
  const dts = [
    '// Generated from src/tokens.json. Run npm run tokens:generate.',
    `export type SharedTokenName =${keyUnion(Object.keys(tokenSource.shared))};`,
    `export type SemanticTokenName =${keyUnion(Object.keys(tokenSource.light))};`,
    'export type TokenName = SharedTokenName | SemanticTokenName;',
    `export type RadiusPresetName =${keyUnion(Object.keys(tokenSource.radii ?? {}))};`,
    `export type AccentPresetName =${keyUnion(Object.keys(tokenSource.accents ?? {}))};`,
    'export declare const sharedTokens: Readonly<Record<SharedTokenName, string>>;',
    'export declare const lightTokens: Readonly<Record<SemanticTokenName, string>>;',
    'export declare const darkTokens: Readonly<Record<SemanticTokenName, string>>;',
    'export declare const radiiTokens: Readonly<Record<RadiusPresetName, Readonly<Partial<Record<SharedTokenName, string>>>>>;',
    'export declare const accentTokens: Readonly<Record<AccentPresetName, Readonly<{',
    '  light: Readonly<Partial<Record<SemanticTokenName, string>>>;',
    '  dark: Readonly<Partial<Record<SemanticTokenName, string>>>;',
    '}>>>;',
    'export declare const tokenVars: Readonly<Record<TokenName, `var(--rd-${string})`>>;',
    '',
  ].join('\n');

  return { js, dts };
}

export function buildTokenArtifacts(tokenSource) {
  const lightNames = Object.keys(tokenSource.light);
  const darkNames = Object.keys(tokenSource.dark);
  if ([...lightNames].sort().join() !== [...darkNames].sort().join()) throw new Error('亮暗主题 token 必须对应');

  validateEntries(tokenSource.shared, 'shared');
  validateEntries(tokenSource.light, 'light');
  validateEntries(tokenSource.dark, 'dark');

  const sharedSet = new Set(Object.keys(tokenSource.shared));
  const lightSet = new Set(lightNames);

  if (tokenSource.radii) {
    for (const [preset, values] of Object.entries(tokenSource.radii)) {
      if (!/^[a-z][a-z0-9-]*$/.test(preset)) throw new Error(`无效圆角预设名：${preset}`);
      validateEntries(values, `radii.${preset}`);
      for (const key of Object.keys(values)) {
        if (!sharedSet.has(key)) throw new Error(`圆角预设 ${preset} 引用了未知共享 token：${key}`);
      }
    }
  }

  if (tokenSource.accents) {
    for (const [accent, modes] of Object.entries(tokenSource.accents)) {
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

  const contrastCount = validateTokenContrast(tokenSource);

  const block = (selector, values) => `${selector} {\n${Object.entries(values).map(([name, value]) => `  --rd-${name}: ${value};`).join('\n')}\n}\n`;

  const sections = [
    block(':root', tokenSource.shared),
    block(':root, [data-rd-theme="light"]', tokenSource.light),
    block('[data-rd-theme="dark"]', tokenSource.dark),
  ];

  if (tokenSource.radii) {
    for (const [preset, values] of Object.entries(tokenSource.radii)) {
      sections.push(block(`[data-rd-radius="${preset}"]`, values));
    }
  }

  if (tokenSource.accents) {
    for (const [accent, modes] of Object.entries(tokenSource.accents)) {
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

  const { js, dts } = buildTokenJsAndTypes(tokenSource);
  return {
    contrastCount,
    files: {
      'tokens.css': '/* Generated from src/tokens.json. Run npm run tokens:generate. */\n' + sections.join('\n'),
      'tokens.dtcg.json': buildDtcgTokens(tokenSource),
      'tailwind.css': buildTailwindThemeCss(tokenSource),
      'index.js': js,
      'index.d.ts': dts,
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const tokens = JSON.parse(readFileSync(new URL('packages/tokens/src/tokens.json', root), 'utf8'));
  const { files, contrastCount } = buildTokenArtifacts(tokens);
  const distDir = new URL('packages/tokens/dist/', root);
  if (process.argv.includes('--check')) {
    for (const [name, content] of Object.entries(files)) {
      const target = new URL(name, distDir);
      if (!existsSync(target) || readFileSync(target, 'utf8') !== content) {
        throw new Error(`Token 产物 ${name} 缺失或过期，请执行 npm run tokens:generate`);
      }
    }
    console.log(`Token source and ${Object.keys(files).length} dist artifacts match (${contrastCount} WCAG contrast pairs verified).`);
  } else {
    mkdirSync(fileURLToPath(distDir), { recursive: true });
    for (const [name, content] of Object.entries(files)) {
      writeFileSync(new URL(name, distDir), content);
    }
    console.log(`Generated ${Object.keys(files).length} token artifacts (${contrastCount} WCAG contrast pairs verified).`);
  }
}
