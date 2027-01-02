#!/usr/bin/env node
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export function parseArgs(argv) {
  const opts = {
    url: '',
    routes: ['/'],
    viewports: [
      { width: 1440, height: 900, label: '1440x900' },
      { width: 390, height: 844, label: '390x844' },
    ],
    themes: ['light', 'dark'],
    waitMs: 250,
    strict: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--url' && argv[i + 1]) {
      opts.url = argv[++i];
    } else if (arg === '--routes' && argv[i + 1]) {
      opts.routes = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    } else if (arg === '--viewports' && argv[i + 1]) {
      opts.viewports = argv[++i].split(',').map((spec) => {
        const [w, h] = spec.trim().split('x').map(Number);
        if (!w || !h) throw new Error(`Invalid viewport: ${spec}`);
        return { width: w, height: h, label: `${w}x${h}` };
      });
    } else if (arg === '--themes' && argv[i + 1]) {
      opts.themes = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    } else if (arg === '--wait-ms' && argv[i + 1]) {
      opts.waitMs = Number(argv[++i]) || 250;
    } else if (arg === '--strict') {
      opts.strict = true;
    } else if (arg === '--help' || arg === '-h') {
      console.log(`Usage: radish-ui-audit --url <baseUrl> [options]

Options:
  --url <url>            Base URL of the running app (required)
  --routes <r1,r2,...>   Comma-separated routes or hash paths (default: /)
  --viewports <wxh,...>  Comma-separated viewports (default: 1440x900,390x844)
  --themes <light,dark>  Comma-separated themes for data-rd-theme (default: light,dark)
  --wait-ms <ms>         Settle wait after navigation/theme switch (default: 250)
  --strict               Exit non-zero on warnings as well as errors
`);
      process.exit(0);
    }
  }

  if (!opts.url) {
    console.error('Error: --url is required (e.g. --url http://127.0.0.1:4500)');
    process.exit(2);
  }
  return opts;
}

function loadPlaywright() {
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    process.cwd(),
    resolve(scriptDir, '..', '..', '..'),
    resolve(scriptDir, '..', '..', '..', '..', '..'),
  ];
  const seen = new Set();

  for (const dir of candidates) {
    const pkgPath = resolve(dir, 'package.json');
    if (seen.has(pkgPath) || !existsSync(pkgPath)) continue;
    seen.add(pkgPath);
    const req = createRequire(pkgPath);
    for (const mod of ['@playwright/test', 'playwright', 'playwright-core']) {
      try {
        const loaded = req(mod);
        if (loaded?.chromium) return loaded;
      } catch {
        // try next candidate
      }
    }
  }

  throw new Error(
    'Could not resolve @playwright/test, playwright, or playwright-core. '
      + 'Install one as a devDependency in the target workspace before running radish-ui-audit.',
  );
}

export function joinUrl(base, route) {
  if (/^https?:\/\//.test(route)) return route;
  const normalizedBase = base.replace(/\/+$/, '');
  if (route.startsWith('#')) return `${normalizedBase}/${route}`;
  if (route.startsWith('/')) return `${normalizedBase}${route}`;
  return `${normalizedBase}/${route}`;
}

export async function auditPage(page) {
  return page.evaluate(() => {
    const findings = [];

    const isIgnored = (el) => Boolean(el.closest('[data-rd-audit-ignore]'));

    const isVisible = (el) => {
      if (isIgnored(el)) return false;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
        return false;
      }
      const rect = el.getBoundingClientRect();
      return rect.width > 0.5 && rect.height > 0.5;
    };

    const describeEl = (el) => {
      const tag = el.tagName.toLowerCase();
      const cls = [...el.classList].slice(0, 3).map((c) => `.${c}`).join('');
      const raw = el.textContent || el.getAttribute('aria-label') || el.getAttribute('placeholder') || '';
      const text = raw.replace(/\s+/g, ' ').trim().slice(0, 28);
      return `${tag}${cls}${text ? `("${text}")` : ''}`;
    };

    // 1. Horizontal overflow check
    const overflow = Math.round(document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 1) {
      findings.push({
        severity: 'error',
        rule: 'layout-overflow',
        message: `页面出现横向溢出 +${overflow}px (scrollWidth=${document.documentElement.scrollWidth}, innerWidth=${window.innerWidth})`,
      });
    }

    // 2. DR-17: Horizontal toolbar / sibling control height alignment
    const controlSelector = [
      '.rd-toggle-group',
      '.rd-tabs-list',
      '.rd-input:not(textarea)',
      '.rd-input-group',
      '.rd-select',
      '.rd-button',
    ].join(', ');

    const rawControls = [...document.querySelectorAll(controlSelector)].filter((el) => {
      if (!isVisible(el)) return false;
      if (el.matches('.rd-input') && el.closest('.rd-input-group')) return false;
      if (el.closest('.rd-pagination, .rd-tag-input__tag')) return false;
      if (el.matches('.rd-button') && el.closest('.rd-tabs-list, .rd-toggle-group, .rd-input-group')) {
        return false;
      }
      return true;
    });

    const parentBuckets = new Map();
    for (const el of rawControls) {
      let rowContainer = el.parentElement;
      for (let depth = 0; depth < 2 && rowContainer; depth += 1) {
        const display = getComputedStyle(rowContainer).display;
        if (display.includes('flex') || display.includes('grid')) {
          const siblingsWithControls = [...rowContainer.children].filter((child) => (
            child.matches(controlSelector) || child.querySelector(controlSelector)
          ));
          if (siblingsWithControls.length >= 2) break;
        }
        rowContainer = rowContainer.parentElement;
      }
      if (!rowContainer) continue;
      const list = parentBuckets.get(rowContainer) || [];
      list.push(el);
      parentBuckets.set(rowContainer, list);
    }

    const reportedPairs = new Set();
    for (const [, controls] of parentBuckets) {
      if (controls.length < 2) continue;
      for (let i = 0; i < controls.length; i += 1) {
        for (let j = i + 1; j < controls.length; j += 1) {
          const a = controls[i];
          const b = controls[j];
          const ra = a.getBoundingClientRect();
          const rb = b.getBoundingClientRect();
          const midA = ra.top + ra.height / 2;
          const midB = rb.top + rb.height / 2;
          const sameRow = Math.abs(midA - midB) <= 8;
          const horizontalGap = Math.max(rb.left - ra.right, ra.left - rb.right);
          if (!sameRow || horizontalGap < -2) continue;
          if (ra.height >= 54 || rb.height >= 54) continue;

          const diff = Math.abs(ra.height - rb.height);
          const isSegmentedWithField = (
            (a.matches('.rd-toggle-group, .rd-tabs-list') && b.matches('.rd-input, .rd-input-group, .rd-select'))
            || (b.matches('.rd-toggle-group, .rd-tabs-list') && a.matches('.rd-input, .rd-input-group, .rd-select'))
          );
          const threshold = isSegmentedWithField ? 1.5 : 2.5;
          if (diff > threshold) {
            const key = [describeEl(a), describeEl(b)].sort().join('|');
            if (reportedPairs.has(key)) continue;
            reportedPairs.add(key);
            findings.push({
              severity: isSegmentedWithField ? 'error' : 'warn',
              rule: 'DR-17/toolbar-height-mismatch',
              message: `同排控件高度不一致 (差 ${diff.toFixed(1)}px): `
                + `${describeEl(a)}=${ra.height.toFixed(1)}px vs ${describeEl(b)}=${rb.height.toFixed(1)}px`,
            });
          }
        }
      }
    }

    // 3. Tag / StatusBadge stretched check
    for (const el of document.querySelectorAll('.rd-tag, .rd-badge')) {
      if (!isVisible(el)) continue;
      const parent = el.parentElement;
      if (!parent) continue;
      const rect = el.getBoundingClientRect();
      const parentRect = parent.getBoundingClientRect();
      if (parentRect.width < 220 || rect.width < 200) continue;
      const ratio = rect.width / parentRect.width;
      const range = document.createRange();
      range.selectNodeContents(el);
      const textWidth = range.getBoundingClientRect().width;
      if (ratio > 0.75 && textWidth > 0 && rect.width - textWidth > 64) {
        findings.push({
          severity: 'error',
          rule: 'tag-stretched',
          message: `${describeEl(el)} 疑似被父容器横向拉伸 `
            + `(宽 ${rect.width.toFixed(0)}px，文字仅 ${textWidth.toFixed(0)}px，占比 ${(ratio * 100).toFixed(0)}%)`,
        });
      }
    }

    // 4. DR-12: Card "small -> large -> medium" inverted heading check
    for (const card of document.querySelectorAll('.rd-card')) {
      if (!isVisible(card)) continue;
      const heading = card.querySelector('h2, h3, h4, .rd-card__title');
      if (!heading || !isVisible(heading)) continue;
      const hRect = heading.getBoundingClientRect();
      const hFont = parseFloat(getComputedStyle(heading).fontSize) || 16;

      for (const tag of card.querySelectorAll('.rd-tag, .rd-badge')) {
        if (!isVisible(tag)) continue;
        const tRect = tag.getBoundingClientRect();
        if (tRect.bottom > hRect.top + 4) continue;
        const parent = tag.parentElement;
        const visibleSiblingsOnSameRow = parent
          ? [...parent.children].filter((sib) => {
              if (sib === tag || !isVisible(sib)) return false;
              const sr = sib.getBoundingClientRect();
              return sr.top < tRect.bottom && sr.bottom > tRect.top;
            })
          : [];
        if (visibleSiblingsOnSameRow.length > 0) continue;

        const tFont = parseFloat(getComputedStyle(tag).fontSize) || 12;
        if (tFont < hFont * 0.9) {
          findings.push({
            severity: 'warn',
            rule: 'DR-12/card-inverted-hierarchy',
            message: `卡片 ${describeEl(card)} 存在「小→大→中」倒挂：`
              + `独立占行的 ${describeEl(tag)} (${tFont}px) 压在主标题 ${describeEl(heading)} (${hFont}px) 正上方；`
              + '建议改为 CardHeader 或「主标题居左 + Tag 居右」同行布局',
          });
        }
      }
    }

    // 5. Minimum visible font-size check (Q05 >= 12px, allow .rd-badge-sup 11px)
    const tinySamples = [];
    for (const el of document.querySelectorAll('p, span, a, button, li, label, dt, dd, h1, h2, h3, h4')) {
      if (!isVisible(el)) continue;
      if (el.closest('.rd-badge-sup, kbd, .rd-kbd')) continue;
      const directText = [...el.childNodes]
        .filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => n.textContent || '')
        .join('')
        .trim();
      if (!directText) continue;
      const fontSize = parseFloat(getComputedStyle(el).fontSize);
      if (fontSize > 0 && fontSize < 11.5) {
        tinySamples.push(`${describeEl(el)}=${fontSize.toFixed(1)}px`);
        if (tinySamples.length >= 5) break;
      }
    }
    if (tinySamples.length > 0) {
      findings.push({
        severity: 'warn',
        rule: 'Q05/min-font-size',
        message: `检测到小于 12px 的可见文字: ${tinySamples.join(', ')}`,
      });
    }

    // 6. DR-02: Multiple primary actions in the same local region / action bar
    const primaryButtons = [...document.querySelectorAll('.rd-button--primary')].filter(isVisible);
    const regionSelector = [
      '.rd-dialog__footer',
      '.rd-drawer__footer',
      '.rd-card__footer',
      '.rd-card__head',
      '.rd-section__head',
      '[role="toolbar"]',
    ].join(', ');
    const primaryByRegion = new Map();
    const regionlessPrimary = [];

    for (const btn of primaryButtons) {
      const region = btn.closest(regionSelector);
      if (region) {
        const group = primaryByRegion.get(region) || [];
        group.push(btn);
        primaryByRegion.set(region, group);
      } else {
        regionlessPrimary.push(btn);
      }
    }

    for (const [region, group] of primaryByRegion) {
      if (group.length < 2) continue;
      findings.push({
        severity: 'warn',
        rule: 'DR-02/multiple-primary-actions',
        message: `同一操作区域 ${describeEl(region)} 存在 ${group.length} 个 primary 按钮: `
          + group.slice(0, 3).map(describeEl).join(', '),
      });
    }

    const rowParentBuckets = new Map();
    for (const btn of regionlessPrimary) {
      const parent = btn.parentElement;
      if (!parent) continue;
      const list = rowParentBuckets.get(parent) || [];
      list.push(btn);
      rowParentBuckets.set(parent, list);
    }
    for (const [parent, group] of rowParentBuckets) {
      if (group.length < 2) continue;
      const sameRowGroup = group.filter((btn, idx) => group.some((other, j) => {
        if (idx === j) return false;
        const ra = btn.getBoundingClientRect();
        const rb = other.getBoundingClientRect();
        return Math.abs((ra.top + ra.height / 2) - (rb.top + rb.height / 2)) <= 12;
      }));
      if (sameRowGroup.length < 2) continue;
      findings.push({
        severity: 'warn',
        rule: 'DR-02/multiple-primary-actions',
        message: `同一水平行 ${describeEl(parent)} 存在 ${sameRowGroup.length} 个 primary 按钮: `
          + sameRowGroup.slice(0, 3).map(describeEl).join(', '),
      });
    }

    // 7. DR-06: Nested Card check (.rd-card inside .rd-card)
    for (const card of document.querySelectorAll('.rd-card')) {
      if (!isVisible(card)) continue;
      const outer = card.parentElement?.closest('.rd-card');
      if (outer && isVisible(outer)) {
        findings.push({
          severity: 'warn',
          rule: 'DR-06/nested-card',
          message: `检测到卡片嵌套: ${describeEl(card)} 位于 ${describeEl(outer)} 内部；`
            + '按 DR-06 避免卡片套卡片，改用留白、Separator 或 DescriptionList 分层',
        });
      }
    }

    // 8. Accidental horizontal text clipping without ellipsis
    const clippedSamples = [];
    const clipSelector = 'h1, h2, h3, h4, .rd-button, .rd-card__title, .rd-tag, .rd-badge';
    for (const el of document.querySelectorAll(clipSelector)) {
      if (!isVisible(el)) continue;
      const text = (el.innerText || '').trim();
      if (!text) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 20 || rect.height < 16 || el.clientWidth <= 0) continue;
      const style = getComputedStyle(el);
      const overflowX = style.overflowX;
      if (overflowX !== 'hidden' && overflowX !== 'clip') continue;
      if (style.textOverflow === 'ellipsis') continue;
      if (style.display === '-webkit-box' || (style.webkitLineClamp && style.webkitLineClamp !== 'none')) continue;
      const clipped = Math.round(el.scrollWidth - el.clientWidth);
      if (clipped > 2) {
        clippedSamples.push(`${describeEl(el)}(+${clipped}px)`);
        if (clippedSamples.length >= 5) break;
      }
    }
    if (clippedSamples.length > 0) {
      findings.push({
        severity: 'warn',
        rule: 'layout/text-clipped',
        message: `检测到无省略号的横向文字裁切: ${clippedSamples.join(', ')}`,
      });
    }

    // 9. WCAG 2.1 AA rendered contrast check for buttons, tags, and status badges
    const parseColor = (raw) => {
      if (!raw || raw === 'transparent') return null;
      const rgb = raw.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)/i);
      if (rgb) {
        const aRaw = rgb[4];
        const a = aRaw === undefined ? 1 : aRaw.endsWith('%') ? parseFloat(aRaw) / 100 : parseFloat(aRaw);
        return [parseFloat(rgb[1]), parseFloat(rgb[2]), parseFloat(rgb[3]), Number.isFinite(a) ? a : 1];
      }
      const srgb = raw.match(/color\(\s*srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)/i);
      if (srgb) {
        const aRaw = srgb[4];
        const a = aRaw === undefined ? 1 : aRaw.endsWith('%') ? parseFloat(aRaw) / 100 : parseFloat(aRaw);
        return [parseFloat(srgb[1]) * 255, parseFloat(srgb[2]) * 255, parseFloat(srgb[3]) * 255, Number.isFinite(a) ? a : 1];
      }
      return null;
    };
    const compositeOver = (fg, bg) => {
      const a = fg[3];
      return [
        fg[0] * a + bg[0] * (1 - a),
        fg[1] * a + bg[1] * (1 - a),
        fg[2] * a + bg[2] * (1 - a),
        1,
      ];
    };
    const resolveEffectiveBg = (el) => {
      const layers = [];
      let cur = el;
      while (cur) {
        const c = parseColor(getComputedStyle(cur).backgroundColor);
        if (c && c[3] > 0.001) {
          layers.push(c);
          if (c[3] >= 0.999) break;
        }
        cur = cur.parentElement;
      }
      const isDark = document.documentElement.dataset.rdTheme === 'dark';
      let base = isDark ? [13, 17, 16, 1] : [255, 255, 255, 1];
      for (let i = layers.length - 1; i >= 0; i -= 1) {
        base = compositeOver(layers[i], base);
      }
      return base;
    };
    const relLuminance = ([r, g, b]) => {
      const ch = [r, g, b].map((v) => {
        const s = Math.max(0, Math.min(255, v)) / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
    };
    const contrastRatio = (c1, c2) => {
      const l1 = relLuminance(c1);
      const l2 = relLuminance(c2);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };

    const lowContrastSamples = [];
    for (const el of document.querySelectorAll('.rd-button, .rd-tag, .rd-badge')) {
      if (!isVisible(el)) continue;
      if (el.matches(':disabled, [aria-disabled="true"]')) continue;
      if (!(el.innerText || '').trim()) continue;
      const style = getComputedStyle(el);
      if (Number(style.opacity) < 0.9) continue;
      const fgRaw = parseColor(style.color);
      if (!fgRaw) continue;
      const bg = resolveEffectiveBg(el);
      const fg = fgRaw[3] < 0.999 ? compositeOver(fgRaw, bg) : fgRaw;
      const fontSize = parseFloat(style.fontSize) || 14;
      const fontWeight = parseInt(style.fontWeight, 10) || 400;
      const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
      const minRatio = isLarge ? 3.0 : 4.5;
      const ratio = contrastRatio(fg, bg);
      if (ratio < minRatio) {
        lowContrastSamples.push(`${describeEl(el)}(${ratio.toFixed(2)}:1<${minRatio}:1)`);
        if (lowContrastSamples.length >= 5) break;
      }
    }
    if (lowContrastSamples.length > 0) {
      findings.push({
        severity: 'error',
        rule: 'color/low-contrast-control',
        message: `检测到按钮/标签实测对比度低于 WCAG AA 门槛（常见于未分层 CSS 复位覆盖 @layer radish）: ${lowContrastSamples.join(', ')}`,
      });
    }

    return findings;
  });
}

async function launchBrowser(chromium) {
  try {
    return await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-gpu'] });
  } catch {
    return await chromium.launch({ headless: true });
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const { chromium } = loadPlaywright();
  const browser = await launchBrowser(chromium);

  let totalErrors = 0;
  let totalWarnings = 0;
  let checks = 0;

  try {
    for (const vp of opts.viewports) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
      });
      const page = await context.newPage();

      for (const route of opts.routes) {
        const target = joinUrl(opts.url, route);
        for (const theme of opts.themes) {
          checks += 1;
          await page.goto(target, { waitUntil: 'networkidle' });
          await page.evaluate((mode) => {
            document.documentElement.setAttribute('data-rd-theme', mode);
            document.documentElement.setAttribute('data-theme', mode);
            document.documentElement.style.colorScheme = mode;
          }, theme);
          await page.waitForTimeout(opts.waitMs);

          const findings = await auditPage(page);
          const errors = findings.filter((f) => f.severity === 'error');
          const warnings = findings.filter((f) => f.severity === 'warn');
          totalErrors += errors.length;
          totalWarnings += warnings.length;

          const status = errors.length > 0 ? 'FAIL' : warnings.length > 0 ? 'WARN' : 'PASS';
          console.log(
            `[${status}] ${route} (${vp.label} / ${theme}) — ${errors.length} error(s), ${warnings.length} warning(s)`,
          );
          for (const item of findings) {
            console.log(`  - [${item.severity.toUpperCase()}] (${item.rule}) ${item.message}`);
          }
        }
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }

  console.log(`\nSummary: ${checks} matrix checks, ${totalErrors} error(s), ${totalWarnings} warning(s).`);
  if (totalErrors > 0 || (opts.strict && totalWarnings > 0)) {
    process.exitCode = 1;
  }
}

const isMain = Boolean(process.argv[1])
  && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (isMain) {
  main().catch((error) => {
    console.error(error?.stack || String(error));
    process.exitCode = 1;
  });
}
