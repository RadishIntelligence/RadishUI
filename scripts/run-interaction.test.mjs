import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import verifyRunPolicy, { interactionPolicy } from './interaction-policy.mjs';

test('seatbelt 在构建和加载 Playwright 配置前拒绝，CI 标记不覆盖沙盒', () => {
  for (const CI of [undefined, '1']) {
    assert.throws(() => interactionPolicy('darwin', { CODEX_SANDBOX: 'seatbelt', CI }), /启动前停止/);
  }
  assert.deepEqual(interactionPolicy('darwin', {}), { workers: 1, retries: 0, maxFailures: 1 });
  assert.deepEqual(interactionPolicy('linux', { CI: '1' }), { workers: 1, retries: 0, maxFailures: 0 });
});

test('macOS 在 worker 启动前检查命令行覆盖后的实际参数', () => {
  const defaults = { workers: 1, maxFailures: 1, projects: [{ retries: 0 }] };
  verifyRunPolicy(defaults);
  for (const override of [{ workers: 2 }, { maxFailures: 0 }, { projects: [{ retries: 1 }] }]) {
    assert.throws(() => verifyRunPolicy({ ...defaults, ...override }), /首个失败即停止/);
  }
});

test('用假的 worker 级 browser 验证首次启动失败即停止，不能轮流启动剩余用例', t => {
  // No project config, webServer, page or real browser in this fixture.
  const cwd = mkdtempSync(join(tmpdir(), 'radishui-worker-stop-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const policy = { ...interactionPolicy('darwin', {}), globalSetup: fileURLToPath(new URL('./interaction-policy.mjs', import.meta.url)) };
  writeFileSync(join(cwd, 'playwright.config.mjs'), 'export default ' + JSON.stringify(policy));
  writeFileSync(join(cwd, 'failure.spec.mjs'), `
    import { test as base } from '${import.meta.resolve('@playwright/test')}';
    import { appendFileSync } from 'node:fs';
    const test = base.extend({
      browser: [async ({}, use) => {
        appendFileSync('attempts.txt', 'attempt\\n');
        throw new Error('Synthetic browser startup failure');
      }, { scope: 'worker' }],
    });
    for (const id of [1, 2, 3]) test('case ' + id, async ({ browser }) => {});
  `);
  const cli = fileURLToPath(import.meta.resolve('@playwright/test/cli'));
  const run = spawnSync(process.execPath, [cli, 'test', '--reporter=list'], { cwd, encoding: 'utf8', timeout: 20000 });
  assert.ifError(run.error);
  assert.equal(run.status, 1, run.stdout + run.stderr);
  assert.match(run.stdout + run.stderr, /Synthetic browser startup failure/);
  assert.equal(readFileSync(join(cwd, 'attempts.txt'), 'utf8'), 'attempt\n');
});
