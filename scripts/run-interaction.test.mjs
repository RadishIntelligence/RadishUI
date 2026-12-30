import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import InteractionReporter from './interaction-reporter.mjs';
import { auditBatch, interactionPlan, runInteraction } from './run-interaction.mjs';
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

function temporaryOutput(t) {
  const output = mkdtempSync(join(tmpdir(), 'radishui-coverage-'));
  t.after(() => rmSync(output, { recursive: true, force: true }));
  return output;
}

function simulateReport(flags, env, ids = ['a', 'b', 'c', 'd', 'e']) {
  if (!env.RADISHUI_INTERACTION_REPORT) return;
  const reporter = new InteractionReporter(env.RADISHUI_INTERACTION_REPORT);
  const shard = flags.find(flag => flag.startsWith('--shard='));
  const selected = shard ? [ids[Number(shard.split('=')[1].split('/')[0]) - 1]] : ids;
  const tests = selected.map(id => ({ id, location: { file: 'example.spec.mjs', line: 1, column: 1 } }));
  reporter.onBegin({}, { allTests: () => tests });
  if (shard) for (const item of tests) reporter.onTestEnd(item, { status: 'passed', retry: 0, duration: 10 });
  reporter.onEnd({ status: 'passed', duration: 12 });
}

test('沙盒阻断所有子进程，macOS 全量仅构建一次，清点后按顺序执行五组', async t => {
  const output = temporaryOutput(t);
  const calls = [];
  let active = false;
  const run = async (_, flags, env) => {
    assert.equal(active, false);
    active = true;
    await Promise.resolve();
    calls.push(flags);
    simulateReport(flags, env);
    active = false;
  };
  const opts = { platform: 'darwin', args: [], run, output };
  await assert.rejects(runInteraction({ ...opts, env: { CODEX_SANDBOX: 'seatbelt' } }), /启动前停止/);
  assert.equal(calls.length, 0);
  await runInteraction({ ...opts, env: {} });
  assert.equal(calls.length, 7);
  assert.equal(calls[0][1], 'build');
  assert.ok(calls[1].includes('--list'));
  for (const [i, flags] of calls.slice(2).entries()) {
    assert.ok(flags.includes('--fully-parallel'));
    assert.ok(flags.includes('--workers=1'));
    assert.ok(flags.includes('--shard=' + (i + 1) + '/5'));
  }
  const dir = join(output, readdirSync(output)[0]);
  const summary = JSON.parse(readFileSync(join(dir, 'summary.json')));
  assert.equal(summary.status, 'passed');
  assert.equal(summary.completed, 5);
  assert.equal(summary.groups.length, 5);
});

test('macOS 第一个异常中止后续分片，Linux 和显式选择只执行一次', async t => {
  let count = 0;
  const output = temporaryOutput(t);
  await assert.rejects(runInteraction({
    platform: 'darwin', env: {}, args: [], output,
    run: async (_, flags, env) => {
      if (++count === 4) throw new Error('failed batch 2');
      simulateReport(flags, env);
    },
  }), /failed batch 2/);
  assert.equal(count, 4);
  const summary = JSON.parse(readFileSync(join(output, readdirSync(output)[0], 'summary.json')));
  assert.equal(summary.status, 'failed');
  assert.equal(summary.completed, 1);
  assert.deepEqual(interactionPlan('linux', []), [[]]);
  for (const args of [['--list'], ['--grep', '搜索'], ['tests/interaction.spec.mjs:397'], ['--shard=1/2']]) {
    assert.deepEqual(interactionPlan('darwin', args), [args]);
  }
});

test('清单校验拒绝分片漏跑、重复、未登记、意外重试、跳过和失败', async t => {
  const passed = { id: 'a', status: 'passed', retry: 0 };
  const audit = (results, seen = []) => auditBatch(new Set(['a']), new Set(seen), { status: 'passed', tests: [{ id: 'a' }], results });
  assert.throws(() => auditBatch(new Set(), new Set(), {
    status: 'passed', browsers: [{ exit: { signal: 'SIGTERM', code: null } }],
  }), /异常退出/);
  assert.throws(() => audit([]), /未执行/);
  assert.throws(() => audit([passed, passed]), /重复/);
  assert.throws(() => audit([passed], ['a']), /重复/);
  for (const invalid of [{ id: 'b' }, { retry: 1 }, { status: 'skipped' }, { status: 'failed' }]) {
    assert.throws(() => audit([{ ...passed, ...invalid }]), /清单外|跳过/);
  }
  await assert.rejects(runInteraction({
    platform: 'darwin', env: {}, args: [], output: temporaryOutput(t),
    run: async (_, flags, env) => simulateReport(flags, env, ['a', 'b', 'c', 'd', 'e', 'missing']),
  }), /未覆盖完整/);
});

test('诊断仅保留浏览器进程、连接、断开及失败位置，未知退出保持为空', t => {
  const file = join(temporaryOutput(t), 'report.json');
  const reporter = new InteractionReporter(file);
  const read = () => JSON.parse(readFileSync(file));
  const item = { id: 'a', location: { file: '/not-for-report/example.spec.mjs', line: 7, column: 1 } };
  reporter.onBegin({ version: '1.65.1' }, { allTests: () => [item] });
  reporter.onTestBegin(item);
  reporter.onStdErr('pw:browser <launching> not-for-report\n2026-12-28T10:00:00.200Z pw:browser <laun');
  reporter.onStdErr('ched> pid=42\npw:browser [pid=42][err] not-for-report\n');
  assert.equal(read().browsers[0].exit, null);
  reporter.onStdOut('radishui-browser connected 1798000000000 159.0.1\n');
  reporter.onStdOut('radishui-browser disconnected 1798000000001 \nradishui-browser teardown 1798000000002 \n');
  reporter.onStdErr('pw:browser [pid=42] <process did exit: exitCode=null, signal=SIGTERM>\n');
  reporter.onStepBegin(item, {}, { title: 'not-for-report', category: 'expect', location: item.location });
  reporter.onTestEnd(item, { status: 'failed', retry: 0, duration: 11, error: { message: 'Target page, context or browser has been closed: not-for-report' } });
  reporter.onEnd({ status: 'failed', duration: 18 });
  const report = read();
  assert.equal(report.connection.version, '159.0.1');
  assert.ok(report.connection.disconnectedAt < report.connection.teardownAt);
  assert.equal(report.browsers[0].exit.signal, 'SIGTERM');
  assert.equal(report.results[0].lastStep.line, 7);
  assert.equal(report.results[0].failure, 'disconnected');
  assert.doesNotMatch(JSON.stringify(report), /not-for-report/);
});

test('独立报告不覆盖上一轮，缺失或损坏的结果中止后续分组', async t => {
  const output = temporaryOutput(t);
  const opts = { platform: 'darwin', args: [], output, env: { DEBUG_FILE: 'unused', PW_RUNNER_DEBUG: '1', PW_TEST_REPORTER: 'json' } };
  for (const damage of ['missing', 'invalid']) {
    let batches = 0;
    await assert.rejects(runInteraction({ ...opts, run: async (_, flags, env) => {
      if (flags.includes('--list')) return simulateReport(flags, env);
      if (!env.RADISHUI_INTERACTION_REPORT) return;
      batches++;
      assert.equal(env.DEBUG_FILE, undefined);
      assert.equal(env.PW_RUNNER_DEBUG, undefined);
      assert.equal(env.PW_TEST_REPORTER, undefined);
      if (damage === 'invalid') writeFileSync(env.RADISHUI_INTERACTION_REPORT, '{');
    } }), /ENOENT|JSON/);
    assert.equal(batches, 1);
  }
  assert.equal(readdirSync(output).length, 2);
});
