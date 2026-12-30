import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);

export const CONTRAST_PAIRS = [
  ['text-primary', 'bg-app', 4.5],
  ['text-primary', 'bg-surface', 4.5],
  ['text-primary', 'bg-muted', 4.5],
  ['text-primary', 'bg-elevated', 4.5],
  ['text-secondary', 'bg-app', 4.5],
  ['text-secondary', 'bg-surface', 4.5],
  ['text-secondary', 'bg-muted', 4.5],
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

export function buildTokenCss(tokenSource) {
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

  return {
    css: '/* Generated from src/tokens.json. Run npm run tokens:generate. */\n' + sections.join('\n'),
    contrastCount,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const tokens = JSON.parse(readFileSync(new URL('packages/tokens/src/tokens.json', root), 'utf8'));
  const { css, contrastCount } = buildTokenCss(tokens);
  const output = new URL('packages/tokens/dist/tokens.css', root);
  if (process.argv.includes('--check')) {
    if (readFileSync(output, 'utf8') !== css) throw new Error('Token 产物过期，请执行 npm run tokens:generate');
    console.log(`Token source and CSS match (${contrastCount} WCAG contrast pairs verified).`);
  } else {
    mkdirSync(fileURLToPath(new URL('packages/tokens/dist/', root)), { recursive: true });
    writeFileSync(output, css);
    console.log(`Generated token CSS (${contrastCount} WCAG contrast pairs verified).`);
  }
}
