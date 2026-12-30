import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { interactionPolicy } from './interaction-policy.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const playwright = fileURLToPath(import.meta.resolve('@playwright/test/cli'));
const macShards = 5;

export function interactionPlan(platform, args) {
  if (platform !== 'darwin' || args.length) return [args];
  // Fully parallel enables test-level sharding. Each child still has ONE worker,
  // and the parent waits for it to exit before starting the next browser.
  return Array.from({ length: macShards }, (_, i) => [
    '--fully-parallel', '--workers=1', '--max-failures=1', '--retries=0',
    `--shard=${i + 1}/${macShards}`,
  ]);
}

function execute(command, args, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: root, env, stdio: 'inherit' });
    let interrupted;
    const stop = signal => {
      interrupted = signal;
      child.kill(signal);
    };
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
    child.once('error', reject);
    child.once('close', (code, signal) => {
      process.off('SIGINT', stop);
      process.off('SIGTERM', stop);
      if (interrupted || signal || code !== 0) {
        reject(new Error(`${command} 退出异常 (${interrupted || signal || code})，停止后续任务。`));
      } else {
        resolve();
      }
    });
  });
}

const baseArgs = [playwright, 'test', '--config', 'playwright.config.mjs'];
const reporter = './scripts/interaction-reporter.mjs';

function uniqueIds(tests) {
  const ids = new Set(tests.map(test => test.id));
  if (!ids.size || ids.size !== tests.length || [...ids].some(id => typeof id !== 'string' || !id)) {
    throw new Error('交互测试清单为空、编号缺失或重复。');
  }
  return ids;
}

export function auditBatch(expected, completed, report) {
  if (report.status !== 'passed') throw new Error('交互分组未通过。');
  if (report.browsers?.some(item => item.exit && (item.exit.signal || item.exit.code !== 0))) {
    throw new Error('浏览器异常退出。');
  }
  const pending = uniqueIds(report.tests);
  for (const result of report.results) {
    if (result.status !== 'passed' || result.retry !== 0) throw new Error('发现失败、跳过或重试的交互用例。');
    if (!expected.has(result.id) || completed.has(result.id) || !pending.delete(result.id)) {
      throw new Error('发现重复或清单外的交互用例。');
    }
    completed.add(result.id);
  }
  if (pending.size) throw new Error('分组内存在未执行的交互用例。');
}

async function runBatches(batches, env, run, output) {
  mkdirSync(output, { recursive: true });
  const dir = mkdtempSync(join(output, new Date().toISOString().replaceAll(':', '-') + '-'));
  const summary = {
    startedAt: new Date().toISOString(), mode: 'macos-sharded', platform: process.platform,
    status: 'failed', planned: 0, completed: 0, groups: [],
  };
  const completed = new Set();
  console.log('[交互测试] 报告', relative(root, dir));
  async function collect(name, args) {
    const file = join(dir, name + '.json');
    const childEnv = { ...env, RADISHUI_INTERACTION_REPORT: file, DEBUG: 'pw:browser', DEBUG_COLORS: '0' };
    // Do not duplicate raw browser command lines into another reporter or debug log.
    for (const key of ['DEBUG_FILE', 'PW_RUNNER_DEBUG', 'PW_TEST_REPORTER']) delete childEnv[key];
    await run(process.execPath, [...baseArgs, ...args, '--output=' + join(dir, name),
      '--reporter=' + reporter], childEnv);
    return JSON.parse(readFileSync(file, 'utf8'));
  }
  try {
    const manifest = await collect('manifest', ['--list']);
    if (manifest.status !== 'passed') throw new Error('无法取得完整的交互测试清单。');
    summary.playwright = manifest.playwright;
    const expected = uniqueIds(manifest.tests);
    summary.planned = expected.size;
    for (const [i, flags] of batches.entries()) {
      const name = 'group-' + (i + 1);
      const group = { name, status: 'failed', startedAt: new Date().toISOString() };
      summary.groups.push(group);
      console.log(`[交互测试] 第 ${i + 1}/${batches.length} 组`);
      let report;
      try {
        report = await collect(name, flags);
        auditBatch(expected, completed, report);
      } finally {
        group.endedAt = new Date().toISOString();
      }
      group.status = 'passed';
      group.passed = report.results.length;
      group.durationMs = report.durationMs;
      console.log(`[交互测试] ${group.passed} 项通过，耗时 ${Math.round(group.durationMs)} ms`);
      if (group.durationMs >= 25000) console.warn('[交互测试] 本组接近 macOS 后台复查时间，请复核分组耗时。');
    }
    if (completed.size !== expected.size) throw new Error('分组未覆盖完整的交互测试清单。');
    summary.status = 'passed';
    console.log(`[交互测试] 覆盖完整，${completed.size}/${expected.size} 通过。`);
  } finally {
    summary.endedAt = new Date().toISOString();
    summary.completed = completed.size;
    writeFileSync(join(dir, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
  }
}

export async function runInteraction({ platform, env, args, run = execute, output = join(root, 'output/interaction') }) {
  interactionPolicy(platform, env);
  const batches = interactionPlan(platform, args);
  if (!args.includes('--list')) {
    await run('npm', ['run', 'build', '--workspace', '@radishintelligence/radish-ui-docs'], env);
  }
  if (batches.length === 1) return run(process.execPath, [...baseArgs, ...args], env);
  return runBatches(batches, env, run, output);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await runInteraction({ platform: process.platform, env: process.env, args: process.argv.slice(2) });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
