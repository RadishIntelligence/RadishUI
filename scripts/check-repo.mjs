import assert from 'node:assert/strict';
import { readFileSync, existsSync, lstatSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { checkDocuments } from './check-docs.mjs';
export { markdownTargets } from './check-docs.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
export const CLAUDE_ENTRY_TEMPLATE = '# Claude Code Entry\n\nSee @AGENTS.md\n';
export const AGENTS_MAX_LINES = 300;
export const AGENTS_MAX_BYTES = 20480;
const required = [
  'AGENTS.md', 'CLAUDE.md', 'README.md', 'CONTRIBUTING.md', 'CODE_OF_CONDUCT.md', 'SECURITY.md',
  '.editorconfig', '.gitattributes', '.gitignore', '.node-version', 'package-lock.json',
  '.radish-layout/check.sh', '.radish-layout/policy.tsv',
  'docs/README.md', 'docs/STANDARDS.md', 'docs/planning/current.md', 'docs/planning/roadmap.md', 'docs/planning/topics.md',
  'docs/features/token-foundation.md', 'docs/features/react-button.md', 'docs/features/docs-preview.md',
  'docs/development/collaboration.md',
  'docs/development/repository-governance.md', 'docs/development/design-system.md',
  'docs/development/versioning.md',
  'docs/adr/0001-branch-and-pr-governance.md', 'docs/architecture/overview.md',
  'docs/deployment/hosting.md', 'docs/features/bootstrap.md',
  '.github/PULL_REQUEST_TEMPLATE.md', '.github/ISSUE_TEMPLATE/config.yml',
  '.github/ISSUE_TEMPLATE/bug-report.yml', '.github/ISSUE_TEMPLATE/change-proposal.yml',
  '.github/workflows/pr-check.yml', '.github/workflows/release.yml', '.github/repository-settings.json',
  '.github/rulesets/master-protection.json', '.github/rulesets/README.md',
  '.github/rulesets/shared-branch-protection.json', '.github/rulesets/dev-access.json', '.github/rulesets/master-access.json',
  'scripts/check-repo.test.mjs',
];
const git = (args, cwd = root) => execFileSync('git', args, {
  cwd, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'],
});
const read = (file) => new TextDecoder('utf-8', { fatal: true, ignoreBOM: true })
  .decode(readFileSync(resolve(root, file)));

export function checkAgentEntries(agents, claude) {
  assert.equal(claude, CLAUDE_ENTRY_TEMPLATE, 'CLAUDE.md 必须严格匹配 @AGENTS.md 指针模板');
  assert(agents.trim().length > 0, 'AGENTS.md 不能为空');
  const lineCount = agents.replace(/\n$/, '').split('\n').length;
  const byteCount = Buffer.byteLength(agents, 'utf8');
  assert(lineCount <= AGENTS_MAX_LINES, `AGENTS.md 超过 ${AGENTS_MAX_LINES} 行上限（当前 ${lineCount} 行）`);
  assert(byteCount <= AGENTS_MAX_BYTES, `AGENTS.md 超过 ${AGENTS_MAX_BYTES} 字节上限（当前 ${byteCount} 字节）`);
}

export function createErrorCollector() {
  const errors = [];
  return {
    errors,
    check(condition, message) {
      if (!condition) errors.push(message);
    },
    run(fn) {
      try { fn(); }
      catch (error) { errors.push(error instanceof Error ? error.message : String(error)); }
    },
  };
}

export function checkText(file, source) {
  assert(!source.startsWith('\uFEFF') && !source.includes('\r') && source.endsWith('\n'), `${file}：需 UTF-8 无 BOM、LF 和末尾换行`);
  assert(!/^(<{7}(?: |$)|={7}$|>{7}(?: |$))/m.test(source), `${file}：存在冲突标记`);
  for (const line of source.split('\n')) {
    if (file.endsWith('.md') && /\S {2}$/.test(line)) continue;
    assert(!/[\t ]+$/.test(line), `${file}：存在尾随空白`);
  }
  if (file.endsWith('.json')) JSON.parse(source);
}

const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const FRONTMATTER_KEY_RE = /^([A-Za-z_][A-Za-z0-9_-]*):(.*)$/;
const ALLOWED_FRONTMATTER_MAINTENANCE = new Set(['frozen', 'living', 'normative']);
const ALLOWED_FRONTMATTER_STATUS = new Set(['open', 'partial', 'done', 'blocked', 'closed']);
const ALLOWED_FRONTMATTER_PROJECT_LIFECYCLE = new Set(['active', 'maintenance', 'paused', 'frozen']);

function parseFrontmatterValue(raw) {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith('#')) return '';
  if (trimmed.startsWith('"')) {
    const match = trimmed.match(/^"((?:[^"\\]|\\.)*)"(?:\s+#.*)?$/);
    if (match) return match[1].trim();
  }
  if (trimmed.startsWith("'")) {
    const match = trimmed.match(/^'((?:[^']|'')*)'(?:\s+#.*)?$/);
    if (match) return match[1].replace(/''/g, "'").trim();
  }
  const withoutComment = trimmed.replace(/\s+#.*$/, '').trim();
  if (withoutComment === 'null' || withoutComment === '~') return '';
  return withoutComment;
}

function extractFrontmatter(source) {
  const match = source.match(FRONTMATTER_RE);
  if (!match) return null;
  const fields = Object.create(null);
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    if (line[0] === ' ' || line[0] === '\t') continue;
    const keyMatch = line.match(FRONTMATTER_KEY_RE);
    if (keyMatch) fields[keyMatch[1]] = parseFrontmatterValue(keyMatch[2]);
  }
  return fields;
}

export function checkDocFrontmatter(file, source, collector, fields = extractFrontmatter(source)) {
  const target = collector ?? createErrorCollector();
  if (!fields) return target.errors;
  if (Object.hasOwn(fields, 'maintenance')) {
    target.check(
      ALLOWED_FRONTMATTER_MAINTENANCE.has(fields.maintenance),
      `${file}：frontmatter maintenance 值无效（${fields.maintenance || '<empty>'}），允许值：frozen / living / normative`,
    );
  }
  const hasStatus = Object.hasOwn(fields, 'status');
  const hasStatusNote = Object.hasOwn(fields, 'statusNote');
  const status = hasStatus ? fields.status : '';
  const statusNote = hasStatusNote ? fields.statusNote : '';
  if (hasStatus) {
    target.check(
      ALLOWED_FRONTMATTER_STATUS.has(status),
      `${file}：frontmatter status 值无效（${status || '<empty>'}），允许值：open / partial / done / blocked / closed`,
    );
  }
  if (hasStatusNote) {
    target.check(hasStatus, `${file}：frontmatter 存在 statusNote 时必须同时声明 status`);
  }
  if (status === 'partial' || status === 'blocked') {
    target.check(
      Boolean(statusNote),
      `${file}：frontmatter status 为 ${status} 时必须提供非空 statusNote`,
    );
  } else if (hasStatusNote) {
    target.check(Boolean(statusNote), `${file}：frontmatter statusNote 不能为空`);
  }
  if (Object.hasOwn(fields, 'authority')) {
    target.check(
      fields.authority === 'reference',
      `${file}：frontmatter authority 值无效（${fields.authority || '<empty>'}），允许值：reference`,
    );
  }
  const hasLifecycle = Object.hasOwn(fields, 'projectLifecycle');
  const hasLifecycleNote = Object.hasOwn(fields, 'lifecycleNote');
  const lifecycle = hasLifecycle ? fields.projectLifecycle : '';
  const lifecycleNote = hasLifecycleNote ? fields.lifecycleNote : '';
  if (hasLifecycle) {
    target.check(
      ALLOWED_FRONTMATTER_PROJECT_LIFECYCLE.has(lifecycle),
      `${file}：frontmatter projectLifecycle 值无效（${lifecycle || '<empty>'}），允许值：active / maintenance / paused / frozen`,
    );
  }
  if (hasLifecycleNote) {
    target.check(hasLifecycle, `${file}：frontmatter 存在 lifecycleNote 时必须同时声明 projectLifecycle`);
  }
  if (lifecycle === 'paused' || lifecycle === 'frozen') {
    target.check(
      Boolean(lifecycleNote),
      `${file}：frontmatter projectLifecycle 为 ${lifecycle} 时必须提供非空 lifecycleNote`,
    );
  } else if (hasLifecycleNote) {
    target.check(Boolean(lifecycleNote), `${file}：frontmatter lifecycleNote 不能为空`);
  }
  return target.errors;
}

export function checkDocumentation(sources, exists, collector) {
  const documents = new Map();
  for (const [file, source] of sources) {
    const fields = extractFrontmatter(source);
    if (file.startsWith('docs/')) checkDocFrontmatter(file, source, collector, fields);
    documents.set(file, { source, fields });
  }
  checkDocuments(documents, exists, collector);
}

export function checkRuleset(ruleset) {
  assert.equal(ruleset.target, 'branch');
  assert.equal(ruleset.enforcement, 'active');
  assert.deepEqual(ruleset.conditions, { ref_name: { include: ['refs/heads/master'], exclude: [] } });
  assert.deepEqual(ruleset.bypass_actors, []);
  assert.deepEqual(ruleset.rules.map((rule) => rule.type).sort(), ['pull_request', 'required_status_checks']);
  const pr = ruleset.rules.find((rule) => rule.type === 'pull_request').parameters;
  assert.deepEqual(pr, {
    allowed_merge_methods: ['merge', 'rebase'], dismiss_stale_reviews_on_push: true,
    require_code_owner_review: false, require_last_push_approval: false,
    required_approving_review_count: 0, required_review_thread_resolution: true,
    required_reviewers: [], dismissal_restriction: { enabled: false, allowed_actors: [] },
    require_extra_approval_for_unattributed_changes: true,
  });
  const checks = ruleset.rules.find((rule) => rule.type === 'required_status_checks').parameters;
  assert.deepEqual(checks, {
    do_not_enforce_on_create: false, required_status_checks: [{ context: 'Candidate Quality', integration_id: 15368 }],
    strict_required_status_checks_policy: true,
  });
}

export function checkRulesets({ master, shared, devAccess, masterAccess }) {
  checkRuleset(master);
  for (const [ruleset, branches, rules, bypass] of [
    [shared, ['dev', 'master'], ['deletion', 'non_fast_forward'], []],
    [devAccess, ['dev'], ['update'], [{ actor_id: 20555210, actor_type: 'Team', bypass_mode: 'always' }]],
    [masterAccess, ['master'], ['update'], [{ actor_id: 20555210, actor_type: 'Team', bypass_mode: 'pull_request' }]],
  ]) {
    assert.equal(ruleset.target, 'branch');
    assert.equal(ruleset.enforcement, 'active');
    assert.deepEqual(ruleset.conditions, { ref_name: { include: branches.map((branch) => `refs/heads/${branch}`), exclude: [] } });
    assert.deepEqual(ruleset.rules, rules.map((type) => type === 'update'
      ? { type, parameters: { update_allows_fetch_and_merge: false } } : { type }));
    assert.deepEqual(ruleset.bypass_actors, bypass);
  }
}

export function workflowJobs(source) {
  const body = source.slice(source.indexOf('\njobs:\n') + 7);
  const headers = [...body.matchAll(/^  ([a-z][a-z0-9-]*):\s*$/gm)];
  return Object.fromEntries(headers.map((match, index) => [match[1], body.slice(match.index, headers[index + 1]?.index)]));
}

export function checkWorkflow(source) {
  // 对本仓库的固定 YAML 布局检查关键合同；不是通用 YAML 解析器或工作流安全审计。
  assert(source.includes('\non:\n  pull_request:\n    branches: [dev, master]\n  workflow_dispatch:\n'));
  assert(!/^\s*(push|pull_request_target|workflow_run|paths|paths-ignore):/m.test(source), '不允许扩大触发或按路径跳过');
  assert(source.includes('\npermissions:\n  contents: read\n'));
  assert(!/^\s*(?:[\w-]+: write|secrets:|continue-on-error:|ref:)/m.test(source), '工作流权限或执行边界漂移');
  assert.equal([...source.matchAll(/^\s+if:/gm)].length, 1, '只允许聚合 job 的 always 条件');
  const jobs = workflowJobs(source);
  assert.deepEqual(Object.keys(jobs), ['repo-hygiene', 'web-build', 'candidate-quality']);
  for (const [key, name] of [['repo-hygiene', 'Repo Hygiene'], ['web-build', 'Web Build'], ['candidate-quality', 'Candidate Quality']]) {
    assert(jobs[key].includes(`\n    name: ${name}\n`));
    assert(jobs[key].includes('\n    runs-on: ubuntu-24.04\n'));
    assert(/^    timeout-minutes: [1-9]\d*$/m.test(jobs[key]));
  }
  const uses = [...source.matchAll(/uses: ([^\s#]+)/g)].map((match) => match[1]);
  assert.equal(uses.length, 4);
  assert(uses.every((value) => /^actions\/(checkout|setup-node)@[a-f0-9]{40}$/.test(value)), 'Actions 必须来自官方并固定完整 SHA');
  for (const job of [jobs['repo-hygiene'], jobs['web-build']]) {
    assert(job.includes('persist-credentials: false'));
    assert(job.includes('node-version-file: .node-version'));
    assert(job.includes('package-manager-cache: false'));
  }
  for (const line of [
    'fetch-depth: 0',
    'bash .radish-layout/check.sh --audit',
    'PR_BASE_SHA: ${{ github.event.pull_request.base.sha }}',
    'PR_HEAD_SHA: ${{ github.event.pull_request.head.sha }}',
    'node scripts/check-repo.mjs --base-ref "$PR_BASE_SHA" --head-ref "$PR_HEAD_SHA"',
    'npm run check:repo', 'npm run test:repo',
  ]) assert(jobs['repo-hygiene'].includes(line), `Repo Hygiene 缺少 ${line}`);
  for (const command of ['npm ci', 'npm run test:react', 'npm run test:workbench', 'npm run test:catalog', 'npm run check:tokens', 'npm run check:search', 'npm run check:notices', 'npm run type-check', 'npm run release:check', 'npm run build --workspace @radishintelligence/radish-ui-docs', 'npm run test:interaction']) {
    assert(jobs['web-build'].includes(`      - run: ${command}\n`), `Web Build 缺少 ${command}`);
  }
  const aggregate = jobs['candidate-quality'];
  for (const line of [
    '    if: always()\n', '    needs: [repo-hygiene, web-build]\n',
    'REPO_HYGIENE_RESULT: ${{ needs.repo-hygiene.result }}',
    'WEB_BUILD_RESULT: ${{ needs.web-build.result }}',
    '          test "$REPO_HYGIENE_RESULT" = success\n',
    '          test "$WEB_BUILD_RESULT" = success\n',
  ]) assert(aggregate.includes(line), `聚合合同缺少 ${line.trim()}`);
}

export function checkReleaseWorkflow(source) {
  assert(source.startsWith('name: Release\n'));
  assert(source.includes('\non:\n  workflow_dispatch:\n'), '发布工作流必须只手动触发');
  assert(!/^\s*(push|pull_request|pull_request_target|workflow_run|schedule|release|tags):/m.test(source), '不允许扩大发布触发');
  assert(source.includes('\npermissions:\n  contents: read\n  packages: write\n'), '发布权限必须为 contents: read / packages: write');
  const jobs = workflowJobs(source);
  assert.deepEqual(Object.keys(jobs), ['publish', 'consumer']);
  assert(jobs.publish.includes('\n    environment: npm-release\n'), '发布必须使用 npm-release 环境');
  const uses = [...source.matchAll(/uses: ([^\s#]+)/g)].map((match) => match[1]);
  assert.equal(uses.length, 4);
  assert(uses.every((value) => /^actions\/(checkout|setup-node)@[a-f0-9]{40}$/.test(value)), '发布会话 Actions 必须固定完整 SHA');
  assert(source.includes('default: true'), '发布工作流必须默认使用 dry run');
  const auth = 'NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}';
  assert.equal(jobs.publish.split(auth).length - 1, 2, '发布和提升必须各自使用 GITHUB_TOKEN');
  for (const line of [
    'npm ci', 'npm run check', 'npm run test:interaction',
    'npm run release:check -- --publish --expect-version "$RELEASE_VERSION"',
    "if: inputs.dist_tag == 'next'",
    "if: inputs.dist_tag == 'latest'",
    'npm publish --workspace @radishintelligence/radish-ui-tokens',
    'npm publish --workspace @radishintelligence/radish-ui-react',
    'npm dist-tag add "$package@$RELEASE_VERSION" latest',
  ]) assert(jobs.publish.includes(line), `发布合同缺少 ${line}`);
  for (const line of [
    'if: ${{ !inputs.dry_run }}', 'needs: publish', 'packages: read',
    auth,
    'node scripts/check-registry-consumer.mjs "$DIST_TAG" "$RELEASE_VERSION"',
  ]) assert(jobs.consumer.includes(line), `消费者检查缺少 ${line}`);
}

// 已核准的设计历史。只匹配 Git 返回的完整对象 ID。
const historicalCommitExceptions = new Set([
  'c6eba89d20e40f45fa4525da1f104b6d395232ea',
  '98d1550b0867bedbc31a1e8bf4c2b7700b3d7ef1',
  '6cca1300e38b9adc690c9148e82379dc87db1a6d',
]);

export function checkCommit(subject, parentCount, commit) {
  if (parentCount > 1 || historicalCommitExceptions.has(commit)) return;
  assert(/^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([^\s()]+\))?!?: \S.*$/.test(subject), `提交不符合 Conventional Commits：${subject}`);
}

export function checkHistory(cwd, baseRef, headRef = 'HEAD') {
  const sha = (ref) => {
    assert(ref && !ref.startsWith('-'), '无效 Git ref');
    return git(['rev-parse', '--verify', `${ref}^{commit}`], cwd).trim();
  };
  const base = sha(baseRef);
  const head = sha(headRef);
  // PR diff 从 merge-base 计算；不只检查最后一个提交。合并候选还包含目标分支组合。
  git(['diff', '--check', `${base}...HEAD`], cwd);
  const errors = [];
  for (const line of git(['log', '--format=%H%x09%P%x09%s', `${base}..${head}`], cwd).trim().split('\n').filter(Boolean)) {
    const [commit, parents, ...subject] = line.split('\t');
    try { checkCommit(subject.join('\t'), parents.split(' ').filter(Boolean).length, commit); }
    catch (error) { errors.push(`${commit.slice(0, 12)}：${error.message}`); }
  }
  if (errors.length) throw new Error(errors.join('\n'));
}

export function checkVersions(rootPackage, packages, lockfile) {
  const version = rootPackage.version;
  assert.match(version, /^\d{2}\.(?:[1-9]|1[0-2])\.(?:[1-9]\d*)$/, `工作区版本不符合日历格式 vYY.M.RELEASE：${version}`);
  for (const [file, pkg] of Object.entries(packages)) assert.equal(pkg.version, version, `${file} 版本与根包不一致`);
  assert.equal(lockfile.version, version, 'package-lock.json 根版本不一致');
  for (const key of ['', 'apps/docs', 'packages/react', 'packages/tokens']) {
    assert.equal(lockfile.packages?.[key]?.version, version, `package-lock.json ${key || '根包'} 版本不一致`);
  }
}

function main() {
  const args = process.argv.slice(2);
  const options = {};
  while (args.length) {
    const key = args.shift();
    assert(['--base-ref', '--head-ref'].includes(key) && args[0] && !Object.hasOwn(options, key), `未知或缺失参数：${key}`);
    options[key] = args.shift();
  }
  assert(!options['--head-ref'] || options['--base-ref'], '--head-ref 需要 --base-ref');
  const collector = createErrorCollector();
  const has = (file) => existsSync(resolve(root, file));
  for (const file of required) collector.check(has(file), `缺少必需文件：${file}`);
  if (has('AGENTS.md') && has('CLAUDE.md')) {
    collector.run(() => checkAgentEntries(read('AGENTS.md'), read('CLAUDE.md')));
  }
  const files = new Set(git(['ls-files', '-z', '--cached', '--others', '--exclude-standard']).split('\0').filter(Boolean));
  const markdown = new Map();
  for (const file of files) {
    if (!has(file)) continue; // 已删除的非必需文件不再读取。
    if (lstatSync(resolve(root, file)).isSymbolicLink()) {
      collector.errors.push(`仓库源文件不应是符号链接：${file}`);
      continue;
    }
    if (!/\.(md|json|css|tsx?|mjs|ya?ml|dart|html)$/.test(file) && !['.gitignore', '.gitattributes', '.editorconfig', '.node-version'].includes(file)) continue;
    let source;
    try { source = read(file); }
    catch (error) {
      collector.errors.push(`${file}：${error instanceof Error ? error.message : String(error)}`);
      continue;
    }
    collector.run(() => checkText(file, source));
    if (file.endsWith('.md')) markdown.set(file, source);
  }
  checkDocumentation(markdown, has, collector);
  const rulesetFiles = [
    '.github/rulesets/master-protection.json',
    '.github/rulesets/shared-branch-protection.json',
    '.github/rulesets/dev-access.json',
    '.github/rulesets/master-access.json',
  ];
  if (rulesetFiles.every(has)) {
    collector.run(() => checkRulesets({
      master: JSON.parse(read('.github/rulesets/master-protection.json')),
      shared: JSON.parse(read('.github/rulesets/shared-branch-protection.json')),
      devAccess: JSON.parse(read('.github/rulesets/dev-access.json')),
      masterAccess: JSON.parse(read('.github/rulesets/master-access.json')),
    }));
  }
  if (has('.github/workflows/pr-check.yml')) collector.run(() => checkWorkflow(read('.github/workflows/pr-check.yml')));
  if (has('.github/workflows/release.yml')) collector.run(() => checkReleaseWorkflow(read('.github/workflows/release.yml')));
  if (has('.github/repository-settings.json')) {
    collector.run(() => assert.deepEqual(JSON.parse(read('.github/repository-settings.json')), {
      default_branch: 'master', allow_merge_commit: true, allow_rebase_merge: true,
      allow_squash_merge: false, delete_branch_on_merge: false,
    }));
  }
  if (has('package.json')) {
    let pkg;
    try { pkg = JSON.parse(read('package.json')); }
    catch (error) { collector.errors.push(`package.json：${error instanceof Error ? error.message : String(error)}`); }
    if (pkg) {
      const versionFiles = ['packages/react/package.json', 'packages/tokens/package.json', 'apps/docs/package.json', 'package-lock.json'];
      if (versionFiles.every(has)) {
        collector.run(() => checkVersions(pkg, {
          'packages/react/package.json': JSON.parse(read('packages/react/package.json')),
          'packages/tokens/package.json': JSON.parse(read('packages/tokens/package.json')),
          'apps/docs/package.json': JSON.parse(read('apps/docs/package.json')),
        }, JSON.parse(read('package-lock.json'))));
      }
      collector.check(pkg.engines?.node === '24.x', `package.json engines.node 应为 24.x，实际为 ${pkg.engines?.node}`);
      if (has('.node-version')) {
        collector.check(/^24\.\d+\.\d+$/.test(read('.node-version').trim()), '.node-version 应固定 Node 24 的完整版本');
      }
      const expectedScripts = {
        'check:repo': 'node scripts/check-repo.mjs',
        'test:repo': 'node --test scripts/check-repo.test.mjs',
        'test:interaction': 'node scripts/run-interaction.mjs',
        'test:react': 'node --test scripts/react-logic.test.mjs',
        'test:workbench': 'node --test scripts/workbench.test.mjs scripts/run-interaction.test.mjs scripts/visual-diff.test.mjs',
        'check:notices': 'node scripts/generate-notices.mjs --check',
        check: 'npm run check:repo && npm run test:repo && npm run test:react && npm run test:workbench && npm run test:catalog && npm run check:tokens && npm run check:search && npm run check:notices && npm run type-check',
        build: 'npm run check && npm run build --workspace @radishintelligence/radish-ui-docs',
      };
      for (const [name, expected] of Object.entries(expectedScripts)) {
        collector.check(pkg.scripts?.[name] === expected, `package.json scripts.${name} 漂移`);
      }
    }
  }
  if (has('.github/PULL_REQUEST_TEMPLATE.md')) {
    const pr = read('.github/PULL_REQUEST_TEMPLATE.md');
    for (const text of ['token / API / 默认视觉 / 平台支持', '未验证范围', '回流负责人和时机', 'origin/master origin/dev', 'Vercel 生产部署']) {
      collector.check(pr.includes(text), `PR 模板缺少 ${text}`);
    }
  }
  if (has('.github/ISSUE_TEMPLATE/config.yml')) {
    collector.check(
      read('.github/ISSUE_TEMPLATE/config.yml').includes('https://github.com/RadishIntelligence/RadishUI/blob/master/SECURITY.md'),
      'Issue 模板配置缺少 SECURITY.md 链接',
    );
  }
  collector.run(() => git(['diff', '--check']));
  collector.run(() => git(['diff', '--cached', '--check']));
  if (options['--base-ref']) collector.run(() => checkHistory(root, options['--base-ref'], options['--head-ref']));
  if (collector.errors.length) {
    console.error(`Repository checks failed (${collector.errors.length}):`);
    for (const error of collector.errors) console.error(`- ${error}`);
    process.exitCode = 1;
    return;
  }
  console.log(`Repository checks passed (${files.size} files${options['--base-ref'] ? ', including PR history' : ''}).`);
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try { main(); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
