import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { interactionPolicy } from './interaction-policy.mjs';
import { buildVisualReportHtml, decodePng, diffImages } from './visual-diff.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));

export const representativePages = [
  { id: 'overview', route: '#/overview', readySelector: '[data-bento-stage]' },
  { id: 'foundations', route: '#/foundations', readySelector: '#brand-palette' },
  { id: 'catalog', route: '#/catalog', readySelector: '.catalog-card__thumb' },
  { id: 'patterns', route: '#/patterns', readySelector: '.pattern-card__thumb' },
  { id: 'pattern-ai-agent', route: '#/patterns/ai-agent-workspace', readySelector: '[data-pattern="ai-agent-workspace"]' },
  { id: 'assistant', route: '#/assistant', readySelector: '[data-assistant-workbench]' },
  { id: 'resources', route: '#/resources', readySelector: '.resource-table' },
  { id: 'component-data-table', route: '#/components/data-table', readySelector: '[data-component="data-table"] .rd-datatable' },
];

export const visualViewports = {
  desktop: { width: 1440, height: 900 },
  narrow: { width: 390, height: 844 },
};

export const visualThemes = ['light', 'dark'];

export function parseVisualArgs(argv) {
  const mode = argv[0];
  if (mode !== 'baseline' && mode !== 'compare') {
    throw new Error('用法：node scripts/visual-baseline.mjs <baseline|compare> [--pages=...] [--themes=light,dark] [--viewports=desktop,narrow] [--threshold=0.002] [--channel-threshold=8] [--baseline-dir=...] [--out-dir=...] [--port=4512] [--skip-build]');
  }
  const opts = {
    mode,
    pages: representativePages.map(p => p.id),
    themes: [...visualThemes],
    viewports: Object.keys(visualViewports),
    maxDiffRatio: 0.002,
    channelThreshold: 8,
    baselineDir: resolve(root, 'output/visual/baseline'),
    outDir: '',
    port: 4512,
    skipBuild: false,
  };

  for (const arg of argv.slice(1)) {
    if (arg === '--skip-build') {
      opts.skipBuild = true;
    } else if (arg.startsWith('--pages=')) {
      opts.pages = arg.slice('--pages='.length).split(',').map(s => s.trim()).filter(Boolean);
    } else if (arg.startsWith('--themes=')) {
      opts.themes = arg.slice('--themes='.length).split(',').map(s => s.trim()).filter(Boolean);
    } else if (arg.startsWith('--viewports=')) {
      opts.viewports = arg.slice('--viewports='.length).split(',').map(s => s.trim()).filter(Boolean);
    } else if (arg.startsWith('--threshold=')) {
      const value = Number(arg.slice('--threshold='.length));
      if (!Number.isFinite(value) || value < 0 || value > 1) throw new Error(`无效阈值：${arg}`);
      opts.maxDiffRatio = value;
    } else if (arg.startsWith('--channel-threshold=')) {
      const value = Number(arg.slice('--channel-threshold='.length));
      if (!Number.isInteger(value) || value < 0 || value > 255) throw new Error(`无效通道容差：${arg}`);
      opts.channelThreshold = value;
    } else if (arg.startsWith('--baseline-dir=')) {
      opts.baselineDir = resolve(root, arg.slice('--baseline-dir='.length));
    } else if (arg.startsWith('--out-dir=')) {
      opts.outDir = resolve(root, arg.slice('--out-dir='.length));
    } else if (arg.startsWith('--port=')) {
      const port = Number(arg.slice('--port='.length));
      if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error(`无效端口：${arg}`);
      opts.port = port;
    } else {
      throw new Error(`未知参数：${arg}`);
    }
  }

  const validPages = new Set(representativePages.map(p => p.id));
  for (const id of opts.pages) {
    if (!validPages.has(id)) throw new Error(`未知代表页：${id}（可选：${[...validPages].join(', ')}）`);
  }
  for (const theme of opts.themes) {
    if (!visualThemes.includes(theme)) throw new Error(`未知主题：${theme}（可选：light, dark）`);
  }
  for (const vp of opts.viewports) {
    if (!Object.hasOwn(visualViewports, vp)) throw new Error(`未知视口：${vp}（可选：desktop, narrow）`);
  }
  if (!opts.pages.length || !opts.themes.length || !opts.viewports.length) {
    throw new Error('代表页、主题与视口均不能为空。');
  }
  return opts;
}

export function buildSpecimenPlan(opts) {
  const pageMap = new Map(representativePages.map(page => [page.id, page]));
  const items = [];
  for (const theme of opts.themes) {
    for (const viewport of opts.viewports) {
      for (const pageId of opts.pages) {
        const page = pageMap.get(pageId);
        items.push({
          id: `${page.id}--${theme}--${viewport}`,
          pageId: page.id,
          route: page.route,
          readySelector: page.readySelector,
          theme,
          viewport,
          size: visualViewports[viewport],
        });
      }
    }
  }
  return items;
}

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function currentGitHead() {
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
  } catch {
    return 'unknown';
  }
}

function runCommand(cmd, args) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(cmd, args, { cwd: root, stdio: 'inherit' });
    child.once('error', reject);
    child.once('close', code => {
      if (code === 0) resolvePromise();
      else reject(new Error(`${cmd} ${args.join(' ')} 退出失败 (${code})`));
    });
  });
}

async function waitForServer(url, timeoutMs = 30_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // keep waiting until vite preview listens
    }
    await new Promise(r => setTimeout(r, 150));
  }
  throw new Error(`预览服务未能在 ${timeoutMs}ms 内就绪：${url}`);
}

async function startPreviewServer(port) {
  const url = `http://127.0.0.1:${port}/`;
  const child = spawn(
    'npm',
    ['run', 'preview', '--workspace', '@radishintelligence/radish-ui-docs', '--', '--port', String(port), '--strictPort'],
    { cwd: root, stdio: ['ignore', 'ignore', 'pipe'] },
  );
  let stderr = '';
  child.stderr.on('data', chunk => { stderr += chunk.toString(); });
  try {
    await waitForServer(url);
  } catch (error) {
    child.kill('SIGTERM');
    throw new Error(`${error.message}${stderr ? `\n${stderr}` : ''}`);
  }
  return {
    url,
    async close() {
      if (child.exitCode !== null) return;
      await new Promise(resolveClose => {
        child.once('close', resolveClose);
        child.kill('SIGTERM');
        setTimeout(() => {
          if (child.exitCode === null) child.kill('SIGKILL');
          resolveClose();
        }, 3000);
      });
    },
  };
}

async function captureSpecimens(specimens, baseUrl, targetDir) {
  mkdirSync(targetDir, { recursive: true });
  const records = [];
  let browserVersion = '';

  // Run one short-lived headless Chrome per theme batch so macOS BTM 30s checks never interrupt capture.
  const byTheme = new Map();
  for (const spec of specimens) {
    if (!byTheme.has(spec.theme)) byTheme.set(spec.theme, []);
    byTheme.get(spec.theme).push(spec);
  }

  for (const [theme, batch] of byTheme) {
    const browser = await chromium.launch({
      channel: 'chrome',
      headless: true,
      args: ['--disable-gpu'],
    });
    browserVersion = browser.version();
    try {
      for (const spec of batch) {
        const context = await browser.newContext({
          viewport: spec.size,
          colorScheme: theme,
          locale: 'zh-CN',
          reducedMotion: 'reduce',
        });
        await context.addInitScript(t => {
          localStorage.setItem('radishui.preferences.v1', JSON.stringify({
            version: 3,
            data: {
              theme: t,
              locale: 'zh-CN',
              density: 'standard',
              fontSize: 'standard',
              showToc: true,
              lineHeight: 'standard',
              notifications: true,
              pageSize: 20,
            },
          }));
        }, theme);
        const page = await context.newPage();
        try {
          await page.goto(`${baseUrl}${spec.route}`, { waitUntil: 'networkidle' });
          await page.locator(spec.readySelector).first().waitFor({ state: 'visible', timeout: 15_000 });
          await page.evaluate(async () => {
            await document.fonts.ready;
            const imgs = [...document.querySelectorAll('img')].filter(img => {
              const style = getComputedStyle(img);
              return style.display !== 'none' && style.visibility !== 'hidden';
            });
            await Promise.all(imgs.map(img => img.complete ? Promise.resolve() : new Promise(r => {
              img.addEventListener('load', r, { once: true });
              img.addEventListener('error', r, { once: true });
            })));
            await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          });

          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
          );
          const filePath = join(targetDir, `${spec.id}.png`);
          const buffer = await page.screenshot({ path: filePath, animations: 'disabled' });
          const decoded = decodePng(buffer);
          records.push({
            ...spec,
            filePath,
            sizeText: `${decoded.width}x${decoded.height}`,
            sha256: sha256(buffer),
            overflow,
          });
        } finally {
          await context.close();
        }
      }
    } finally {
      await browser.close();
    }
  }
  return { records, browserVersion };
}

async function runVisualCli(argv) {
  const opts = parseVisualArgs(argv);
  interactionPolicy(process.platform, process.env);

  const specimens = buildSpecimenPlan(opts);
  if (!opts.skipBuild) {
    await runCommand('npm', ['run', 'build', '--workspace', '@radishintelligence/radish-ui-docs']);
  }

  const server = await startPreviewServer(opts.port);
  try {
    if (opts.mode === 'baseline') {
      const { records, browserVersion } = await captureSpecimens(specimens, server.url, opts.baselineDir);
      const manifest = {
        generatedAt: new Date().toISOString(),
        commit: currentGitHead(),
        platform: process.platform,
        browser: browserVersion,
        total: records.length,
        overflowCount: records.filter(r => r.overflow).length,
        specimens: records.map(({ filePath, ...rest }) => ({ ...rest, file: relative(opts.baselineDir, filePath) })),
      };
      writeFileSync(join(opts.baselineDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
      console.log(`[视觉基线] 已采集 ${records.length} 份代表页标本 -> ${relative(root, opts.baselineDir)}`);
      if (manifest.overflowCount > 0) {
        console.warn(`[视觉基线] 检测到 ${manifest.overflowCount} 份标本存在横向溢出，请检查 manifest.json。`);
      }
      return;
    }

    const stamp = new Date().toISOString().replaceAll(':', '-');
    const runDir = opts.outDir || resolve(root, 'output/visual/runs', stamp);
    const currentDir = join(runDir, 'current');
    const diffDir = join(runDir, 'diff');
    mkdirSync(diffDir, { recursive: true });

    const { records, browserVersion } = await captureSpecimens(specimens, server.url, currentDir);
    const results = [];
    for (const rec of records) {
      const baselinePath = join(opts.baselineDir, `${rec.id}.png`);
      const currentRel = relative(runDir, rec.filePath);
      if (!existsSync(baselinePath)) {
        results.push({
          id: rec.id,
          route: rec.route,
          theme: rec.theme,
          viewport: rec.viewport,
          status: 'missing-baseline',
          passed: false,
          overflow: rec.overflow,
          currentSize: rec.sizeText,
          currentRel,
          baselineRel: null,
          diffRel: null,
          diffPixels: null,
          diffRatio: null,
        });
        continue;
      }

      const baseImg = decodePng(readFileSync(baselinePath));
      const currImg = decodePng(readFileSync(rec.filePath));
      const compared = diffImages(baseImg, currImg, {
        channelThreshold: opts.channelThreshold,
        maxDiffRatio: opts.maxDiffRatio,
      });
      let diffRel = null;
      if (compared.diffPng) {
        const diffPath = join(diffDir, `${rec.id}.png`);
        writeFileSync(diffPath, compared.diffPng);
        diffRel = relative(runDir, diffPath);
      }

      results.push({
        id: rec.id,
        route: rec.route,
        theme: rec.theme,
        viewport: rec.viewport,
        status: compared.status,
        passed: compared.passed && !rec.overflow,
        overflow: rec.overflow,
        baselineSize: compared.baselineSize,
        currentSize: compared.currentSize,
        totalPixels: compared.totalPixels,
        diffPixels: compared.diffPixels,
        diffRatio: compared.diffRatio,
        baselineRel: relative(runDir, baselinePath),
        currentRel,
        diffRel,
      });
    }

    const passed = results.filter(r => r.passed).length;
    const summary = {
      generatedAt: new Date().toISOString(),
      commit: currentGitHead(),
      platform: process.platform,
      browser: browserVersion,
      baselineDir: relative(root, opts.baselineDir),
      channelThreshold: opts.channelThreshold,
      maxDiffRatio: opts.maxDiffRatio,
      total: results.length,
      passed,
      failed: results.length - passed,
      overflowCount: results.filter(r => r.overflow).length,
      results,
    };
    mkdirSync(dirname(join(runDir, 'summary.json')), { recursive: true });
    writeFileSync(join(runDir, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
    writeFileSync(join(runDir, 'report.html'), buildVisualReportHtml(summary));

    console.log(`[视觉比对] 完成 ${passed}/${results.length} 通过 -> ${relative(root, join(runDir, 'report.html'))}`);
    if (summary.failed > 0) {
      for (const item of results.filter(r => !r.passed)) {
        const pct = typeof item.diffRatio === 'number' ? `${(item.diffRatio * 100).toFixed(3)}%` : '—';
        console.error(`  ✖ ${item.id}: ${item.status} (diff=${pct}, overflow=${item.overflow})`);
      }
      process.exitCode = 1;
    }
  } finally {
    await server.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runVisualCli(process.argv.slice(2)).catch(error => {
    console.error(`[视觉比对] ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  });
}
