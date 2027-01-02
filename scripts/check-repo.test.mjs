import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { requiresMetadata } from './check-docs.mjs';
import { AGENTS_MAX_BYTES, AGENTS_MAX_LINES, CLAUDE_ENTRY_TEMPLATE, checkAgentEntries, checkCommit, checkDocumentation, checkDocFrontmatter, checkHistory, checkReleaseWorkflow, checkRuleset, checkRulesets, checkText, checkVersions, checkWorkflow, createErrorCollector, markdownTargets, workflowJobs } from './check-repo.mjs';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const workflow = read('.github/workflows/pr-check.yml');
const releaseWorkflow = read('.github/workflows/release.yml');
const ruleset = () => JSON.parse(read('.github/rulesets/master-protection.json'));

test('根入口校验要求 CLAUDE.md 为 @AGENTS.md 指针模板且 AGENTS.md 满足防爆阀预算', () => {
  checkAgentEntries(read('AGENTS.md'), read('CLAUDE.md'));
  checkAgentEntries(`${Array(AGENTS_MAX_LINES).fill('line').join('\n')}\n`, CLAUDE_ENTRY_TEMPLATE);
  checkAgentEntries(`${'a'.repeat(AGENTS_MAX_BYTES - 1)}\n`, CLAUDE_ENTRY_TEMPLATE);
  assert.throws(() => checkAgentEntries('# AGENTS\n', '# AGENTS\n'), /指针模板/);
  assert.throws(() => checkAgentEntries('# AGENTS\n', CLAUDE_ENTRY_TEMPLATE.trimEnd()), /指针模板/);
  assert.throws(() => checkAgentEntries('# AGENTS\n', CLAUDE_ENTRY_TEMPLATE.replace(/\n/g, '\r\n')), /指针模板/);
  assert.throws(() => checkAgentEntries('   \n', CLAUDE_ENTRY_TEMPLATE), /不能为空/);
  assert.throws(() => checkAgentEntries(`${Array(AGENTS_MAX_LINES + 1).fill('line').join('\n')}\n`, CLAUDE_ENTRY_TEMPLATE), /300 行/);
  assert.throws(() => checkAgentEntries(`${'a'.repeat(AGENTS_MAX_BYTES)}\n`, CLAUDE_ENTRY_TEMPLATE), /20480 字节/);
  assert.throws(() => checkAgentEntries(`${'字'.repeat(Math.floor(AGENTS_MAX_BYTES / 3) + 1)}\n`, CLAUDE_ENTRY_TEMPLATE), /20480 字节/);
});

test('错误收集器一次性聚合多项失败而不是遇错即停', () => {
  const collector = createErrorCollector();
  collector.check(false, '错误 A');
  collector.run(() => { throw new Error('错误 B'); });
  collector.check(true, '不应记录');
  collector.run(() => checkText('bad.mjs', 'trailing \n'));
  assert.equal(collector.errors.length, 3);
  assert.equal(collector.errors[0], '错误 A');
  assert.equal(collector.errors[1], '错误 B');
  assert.match(collector.errors[2], /尾随空白/);
});

test('文档 Frontmatter 校验放行存量与合法受控值，并通过错误收集器聚合多项违规', () => {
  assert.deepEqual(checkDocFrontmatter('docs/STANDARDS.md', read('docs/STANDARDS.md')), []);
  assert.deepEqual(checkDocFrontmatter('docs/legacy.md', '# 存量文档\n'), []);
  assert.deepEqual(checkDocFrontmatter('docs/unclosed.md', '---\nmaintenance: invalid\n'), []);
  for (const valid of [
    '---\nmaintenance: frozen\n---\n# Title\n',
    '---\nmaintenance: living\nstatus: open\n---\n',
    '---\nmaintenance: normative\nstatus: done\nauthority: reference\n---\n',
    '---\nmaintenance: living\nstatus: closed\n---\n',
    '---\nmaintenance: living\nstatus: partial\nstatusNote: 等待上游确认\n---\n',
    '---\nmaintenance: "living" # 注释\nstatus: \'blocked\'\nstatusNote: "等待依赖 #2"\nauthority: reference\ntitle: 其他字段\n---\n',
    '---\nstatus: open\nstatusNote: 补充背景说明\n---\n',
    '---\nmaintenance: living\nprojectLifecycle: active\n---\n',
    '---\nmaintenance: living\nprojectLifecycle: paused\nlifecycleNote: 等待外部阻塞解除\n---\n',
  ]) {
    assert.deepEqual(checkDocFrontmatter('docs/valid.md', valid), [], valid);
  }
  for (const [invalid, pattern] of [
    ['---\nmaintenance: active\n---\n', /maintenance/],
    ['---\nmaintenance:\n---\n', /maintenance/],
    ['---\nstatus: wip\n---\n', /status 值无效/],
    ['---\nstatus: partial\n---\n', /statusNote/],
    ['---\nstatus: partial\nstatusNote:   \n---\n', /statusNote/],
    ['---\nstatus: blocked\nstatusNote: ""\n---\n', /statusNote/],
    ['---\nstatus: blocked\nstatusNote: null\n---\n', /statusNote/],
    ['---\nstatusNote: 孤立说明\n---\n', /同时声明 status/],
    ['---\nstatus: open\nstatusNote:\n---\n', /statusNote 不能为空/],
    ['---\nauthority: official\n---\n', /authority/],
    ['---\nprojectLifecycle: archived\n---\n', /projectLifecycle 值无效/],
    ['---\nprojectLifecycle: paused\n---\n', /lifecycleNote/],
    ['---\nprojectLifecycle: frozen\nlifecycleNote: ""\n---\n', /lifecycleNote/],
    ['---\nlifecycleNote: 孤立说明\n---\n', /同时声明 projectLifecycle/],
    ['---\nprojectLifecycle: active\nlifecycleNote:\n---\n', /lifecycleNote 不能为空/],
  ]) {
    const errors = checkDocFrontmatter('docs/invalid.md', invalid);
    assert.ok(errors.length > 0, `expected error for:\n${invalid}`);
    assert.match(errors.join('\n'), pattern);
  }
  const collector = createErrorCollector();
  checkDocFrontmatter(
    'docs/multi-invalid.md',
    '---\nmaintenance: wrong\nstatus: unknown\nstatusNote:\nauthority: custom\n---\n',
    collector,
  );
  checkDocFrontmatter('docs/partial-invalid.md', '---\nstatus: partial\n---\n', collector);
  assert.equal(collector.errors.length, 5);
  assert.match(collector.errors.join('\n'), /maintenance/);
  assert.match(collector.errors.join('\n'), /status 值无效/);
  assert.match(collector.errors.join('\n'), /statusNote 不能为空/);
  assert.match(collector.errors.join('\n'), /authority/);
  assert.match(collector.errors.join('\n'), /partial/);
});

test('文本拒绝 BOM、CRLF、缺少换行、空白、冲突和损坏 JSON', () => {
  checkText('valid.json', '{"ok":true}\n');
  checkText('valid.md', '换行  \n');
  for (const text of ['\uFEFFtext\n', 'text\r\n', 'text', 'text \n', '<<<<<<< HEAD\n']) {
    assert.throws(() => checkText('invalid.mjs', text));
  }
  assert.throws(() => checkText('invalid.json', '{oops}\n'));
});

test('Markdown 检查普通链接与引用定义，忽略围栏代码', () => {
  assert.deepEqual(markdownTargets('[文档](../README.md#标题)\n![图片](<image file.png>)\n[ref]: path.md\n```md\n[示例](not-a-file.md)\n```\n'), ['../README.md#标题', 'image file.png', 'path.md']);
});

const mapFile = 'docs/planning/topics.md';
const queueFile = 'docs/planning/current.md';
const feature = 'docs/features/widget.md';
const baseDoc = '---\nmaintenance: living\n---\n';
const taskRow = '| 有需求 | [C-01](../features/widget.md) 演示 | 验收 |';
const mapRow = '| C-01 组件 | [组件](../features/widget.md) | E |';
const mapHeader = '## C：组件\n\n| 子专题 | 主责入口 | 协同 |\n| --- | --- | --- |\n';
const queueHeader = '## 接下来的事项\n\n| 条件 | 交付 | 验收 |\n| --- | --- | --- |\n';

function docsErrors(changes = {}) {
  const sources = new Map(Object.entries({
    [feature]: baseDoc + '# 示例\n',
    [mapFile]: baseDoc + mapHeader + mapRow,
    [queueFile]: baseDoc + queueHeader + taskRow,
    ...changes,
  }));
  const collector = createErrorCollector();
  checkDocumentation(sources, file => sources.has(file), collector);
  return collector.errors.join('\n');
}

test('章节支持同页、跨页、重名标题、显式锚点、编码和引用定义，忽略代码示例', () => {
  const page = baseDoc + [
    '# 渐进 升级！', '## 渐进 升级！', '<a id="manual"></a>',
    '[重复](#渐进-升级-1)', '[跨页](../planning/topics.md#c组件)', '[自定义](#manual)',
    '[ref]: <widget.md?lang=en#%E6%B8%90%E8%BF%9B-升级>', '[外部](https://example.org/#other)',
    '`[示例](#missing)`', '  ~~~md', '# 忽略', '[围栏](#missing)', '  ~~~~',
  ].join('\n');
  assert.equal(docsErrors({ [feature]: page }), '');
  const errors = docsErrors({ [feature]: page + '\n[坏](#忽略) [编码](#%XX) [越界](../../../x.md) [缺](./lost.md)' });
  for (const match of [/无效章节 #忽略/, /无效链接编码/, /链接超出仓库/, /无效相对链接/]) assert.match(errors, match);
});

test('表格检测表头、分隔行与数据行列数，支持转义竖线和省略两侧竖线', () => {
  const page = baseDoc + '表头 | 说明\n:--- | ---:\n字段 | `x\\|y`\n\n```\n| A | B |\n| --- |\n```\n';
  assert.equal(docsErrors({ [feature]: page }), '');
  const errors = docsErrors({ [feature]: page + '| A | B |\n| --- |\n| 多 | 一 | 列 |\n' });
  assert.match(errors, /表格应有 2 列，实际 1 列/);
  assert.match(errors, /表格应有 2 列，实际 3 列/);
});

test('新增或修改文档需要维护模式，旧文仅按原路径及原文豁免，导航例外', () => {
  const old = 'docs/devlogs/2026-W45.md';
  assert.equal(requiresMetadata(old, read(old)), false);
  assert.equal(docsErrors({ 'docs/README.md': '# 目录\n' }), '');
  for (const source of ['# 新文\n', '---\nstatus: done\n---\n', '---\nmaintenance: living\n']) {
    assert.match(docsErrors({ [feature]: source }), /缺少有效的 frontmatter maintenance/);
  }
  assert.equal(requiresMetadata(old, read(old) + '变更\n'), true);
  assert.equal(requiresMetadata('docs/changed.md', read(old)), true);
});

test('专题必须唯一归属，配套资料只能指向已登记主责，编号与大专题一致', () => {
  const extra = 'docs/features/details.md';
  const support = '\n\n## 配套资料\n\n| 资料 | 主责编号 |\n| --- | --- |\n| [资料](../features/details.md) | C-01 |';
  const withExtra = suffix => docsErrors({ [extra]: baseDoc, [mapFile]: baseDoc + mapHeader + mapRow + suffix });
  assert.equal(withExtra(support), '');
  assert.match(docsErrors({ [feature]: baseDoc + '# C-02 组件\n' }), /与主责文档标题/);
  assert.match(withExtra(''), /缺少专题归属/);
  assert.match(withExtra(support.replace('C-01', 'C-99')), /未登记主责编号/);
  assert.match(withExtra('\n' + mapRow), /重复专题编号/);
  assert.match(withExtra('\n' + mapRow.replace('C-01', 'C-02')), /重复归属/);
  assert.match(withExtra('\n' + mapRow.replace('C-01', 'E-01')), /与所属大专题不符/);
});

test('调度拒绝冻结、仅供参考、错绑或未登记入口，允许在正文回溯历史', () => {
  const frozen = '---\nmaintenance: frozen\nstatus: done\n---\n';
  const reference = '---\nmaintenance: living\nauthority: reference\n---\n';
  for (const source of [frozen, reference]) assert.match(docsErrors({ [feature]: source }), /冻结或参考资料/);
  const queue = baseDoc + queueHeader + taskRow;
  assert.match(docsErrors({ [queueFile]: queue.replace('C-01', 'C-99') }), /已登记的主责专题/);
  assert.match(docsErrors({ [queueFile]: queue.replace('../features/widget.md', 'topics.md') }), /与 C-01 的主责入口不符/);
  assert.match(docsErrors({ [queueFile]: baseDoc }), /调度表/);
  const archived = '../archive/old.md';
  assert.match(docsErrors({
    [mapFile]: baseDoc + mapHeader + mapRow.replace('../features/widget.md', archived),
    [queueFile]: queue.replace('../features/widget.md', archived),
    'docs/archive/old.md': baseDoc,
  }), /冻结或参考资料/);
  assert.equal(docsErrors({ 'docs/archive/old.md': frozen, [queueFile]: queue + '\n\n## 证据\n[历史](../archive/old.md)' }), '');
});

test('Ruleset 拒绝直接绕过、弱化检查、错误分支与额外审批', () => {
  checkRuleset(ruleset());
  for (const mutate of [
    (r) => { r.bypass_actors.push({ actor_id: 5, actor_type: 'RepositoryRole', bypass_mode: 'pull_request' }); },
    (r) => { r.conditions.ref_name.include.push('refs/heads/dev'); },
    (r) => { r.rules[1].parameters.required_status_checks[0].context = 'placeholder'; },
    (r) => { delete r.rules[1].parameters.required_status_checks[0].integration_id; },
    (r) => { r.rules[1].parameters.required_status_checks[0].integration_id = 8329; },
    (r) => { r.rules[1].parameters.strict_required_status_checks_policy = false; },
    (r) => { r.rules[0].parameters.required_approving_review_count = 1; },
    (r) => { r.rules[0].parameters.allowed_merge_methods.push('squash'); },
    (r) => { r.rules.pop(); },
  ]) {
    const value = ruleset();
    mutate(value);
    assert.throws(() => checkRuleset(value));
  }
});

test('分层规则拒绝扩大更新权限、主线直推、绕过历史保护和停用规则', () => {
  const rulesets = () => Object.fromEntries(Object.entries({
    master: 'master-protection', shared: 'shared-branch-protection',
    devAccess: 'dev-access', masterAccess: 'master-access',
  }).map(([key, file]) => [key, JSON.parse(read(`.github/rulesets/${file}.json`))]));
  checkRulesets(rulesets());
  for (const mutate of [
    (r) => { r.devAccess.bypass_actors[0].actor_type = 'RepositoryRole'; },
    (r) => { r.devAccess.bypass_actors[0].actor_id = 5; },
    (r) => { r.devAccess.bypass_actors.push({ actor_id: 4, actor_type: 'RepositoryRole', bypass_mode: 'always' }); },
    (r) => { r.masterAccess.bypass_actors[0].bypass_mode = 'always'; },
    (r) => { r.shared.bypass_actors = r.devAccess.bypass_actors; },
    (r) => { r.shared.rules.pop(); },
    (r) => { r.devAccess.rules = []; },
    (r) => { r.devAccess.rules[0].parameters.update_allows_fetch_and_merge = true; },
    (r) => { r.devAccess.enforcement = 'disabled'; },
    (r) => { r.masterAccess.conditions.ref_name.include = ['refs/heads/dev']; },
    (r) => { r.shared.conditions.ref_name.exclude.push('refs/heads/dev'); },
  ]) {
    const value = rulesets();
    mutate(value);
    assert.throws(() => checkRulesets(value));
  }
});

test('工作流合同拒绝组件遗漏、条件跳过、触发漂移和未固定 Actions', () => {
  checkWorkflow(workflow);
  for (const changed of [
    workflow.replace('needs: [repo-hygiene, web-build]', 'needs: [repo-hygiene]'),
    workflow.replace('    if: always()', '    if: success()'),
    workflow.replace('    name: Web Build', '    if: false\n    name: Web Build'),
    workflow.replace('      - run: npm run test:react\n', ''),
    workflow.replace('      - run: npm run type-check\n', ''),
    workflow.replace('      - run: npm run test:interaction\n', ''),
    workflow.replace('  workflow_dispatch:', '  push:\n  workflow_dispatch:'),
    workflow.replace('    branches: [dev, master]', '    branches: [master]'),
    workflow.replace(/actions\/checkout@[a-f0-9]{40}/g, 'actions/checkout@v5'),
    workflow.replace('WEB_BUILD_RESULT: ${{ needs.web-build.result }}', 'WEB_BUILD_RESULT: success'),
  ]) assert.throws(() => checkWorkflow(changed));
});

test('发布工作流只允许手动、环境审批并锁定双包发布', () => {
  checkReleaseWorkflow(releaseWorkflow);
  for (const changed of [
    releaseWorkflow.replace('  workflow_dispatch:', '  push:\n  workflow_dispatch:'),
    releaseWorkflow.replace('  packages: write', '  packages: read'),
    releaseWorkflow.replace('    environment: npm-release\n', ''),
    releaseWorkflow.replace('NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}', 'NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}'),
    releaseWorkflow.replace(/actions\/checkout@[a-f0-9]{40}/g, 'actions/checkout@v5'),
    releaseWorkflow.replace('npm run release:check', 'true'),
    releaseWorkflow.replace('default: true', 'default: false'),
    releaseWorkflow.replace('npm dist-tag add', 'npm publish'),
    releaseWorkflow.replace('needs: publish', 'needs: []'),
    releaseWorkflow.replace('packages: read', 'packages: write'),
  ]) assert.throws(() => checkReleaseWorkflow(changed));
});

test('真实聚合 shell 仅接受两个组件均成功，拒绝失败、取消、跳过和缺失结果', () => {
  const directory = mkdtempSync(join(tmpdir(), 'radishui-ci-results-'));
  try {
    const aggregate = workflowJobs(workflow)['candidate-quality'];
    const script = aggregate.split('        run: |\n')[1].split('\n').map((line) => line.replace(/^          /, '')).join('\n');
    for (const repo of ['success', 'failure', 'cancelled', 'skipped', '']) {
      for (const web of ['success', 'failure', 'cancelled', 'skipped', '']) {
        const result = spawnSync('bash', ['-e', '-o', 'pipefail', '-c', script], {
          env: { PATH: process.env.PATH, REPO_HYGIENE_RESULT: repo, WEB_BUILD_RESULT: web, GITHUB_STEP_SUMMARY: join(directory, 'summary') },
          encoding: 'utf8',
        });
        assert.ifError(result.error);
        assert.equal(result.status === 0, repo === 'success' && web === 'success', `${repo}/${web}: ${result.stderr}`);
      }
    }
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test('版本校验要求日历版本并保持根、包与 lockfile 一致', () => {
  const packages = {
    'packages/react/package.json': { version: '26.11.1' },
    'packages/tokens/package.json': { version: '26.11.1' },
    'apps/docs/package.json': { version: '26.11.1' },
  };
  const lock = (version) => ({
    version,
    packages: { '': { version }, 'apps/docs': { version }, 'packages/react': { version }, 'packages/tokens': { version } },
  });
  checkVersions({ version: '26.11.1' }, packages, lock('26.11.1'));
  assert.throws(() => checkVersions({ version: '0.1.0' }, packages, lock('0.1.0')), /日历格式/);
  assert.throws(() => checkVersions({ version: '26.11.1' }, { ...packages, 'apps/docs/package.json': { version: '26.11.0' } }, lock('26.11.1')), /apps\/docs/);
  assert.throws(() => checkVersions({ version: '26.11.1' }, packages, lock('26.11.0')), /package-lock/);
});

test('提交校验依据真实父节点识别 merge，不接受伪造标题', () => {
  for (const subject of ['feat(react): add component', 'fix!: 迁移', 'docs: 更新']) checkCommit(subject, 1);
  checkCommit('Merge pull request #3', 2);
  for (const subject of ['update', 'Merge pull request #3', 'fix: ', 'unknown: change']) assert.throws(() => checkCommit(subject, 1));
});

test('历史提交标题例外只接受核准的三个完整 SHA', () => {
  const subject = 'design(workbench): 收紧文档目录并铺满阅读内容区';
  for (const sha of [
    'c6eba89d20e40f45fa4525da1f104b6d395232ea',
    '98d1550b0867bedbc31a1e8bf4c2b7700b3d7ef1',
    '6cca1300e38b9adc690c9148e82379dc87db1a6d',
  ]) {
    checkCommit(subject, 1, sha);
    assert.throws(() => checkCommit(subject, 1, sha.slice(0, 12)), /不符合 Conventional Commits/);
  }
  assert.throws(() => checkCommit(subject, 1, '6cca1300e38b9adc690c9148e82379dc87db1a60'), /不符合 Conventional Commits/);
});

test('PR 完整区间拒绝早先坏提交、已提交空白和无效 base', () => {
  const directory = mkdtempSync(join(tmpdir(), 'radishui-history-'));
  const git = (...args) => execFileSync('git', args, { cwd: directory, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const commit = (subject, content) => {
    writeFileSync(join(directory, 'file.txt'), content);
    git('add', 'file.txt');
    git('-c', 'user.name=Repository Test', '-c', 'user.email=test@example.invalid', 'commit', '-qm', subject);
    return git('rev-parse', 'HEAD');
  };
  try {
    git('init', '-q', '-b', 'dev');
    const base = commit('chore: base', 'base\n');
    const good = commit('feat: valid', 'valid\n');
    checkHistory(directory, base, good);
    commit('design(workbench): 收紧文档目录并铺满阅读内容区', 'earlier\n');
    const head = commit('fix: valid final subject', 'final\n');
    assert.throws(() => checkHistory(directory, base, head), /design\(workbench\)/);
    assert.throws(() => checkHistory(directory, 'missing-base', head));
    const whitespaceBase = head;
    const whitespaceHead = commit('fix: whitespace', 'trailing \n');
    assert.throws(() => checkHistory(directory, whitespaceBase, whitespaceHead));
  } finally { rmSync(directory, { recursive: true, force: true }); }
});
