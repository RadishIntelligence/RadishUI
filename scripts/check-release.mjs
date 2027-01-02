import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Release gate for the two restricted-registry packages. It never publishes: it builds,
// inspects the npm pack contents and validates the package contracts. `--publish` adds
// the release-batch preconditions (private removed, clean tree, expected version).
const root = fileURLToPath(new URL('../', import.meta.url));
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const manifest = (file) => JSON.parse(read(file));
const args = process.argv.slice(2);
const publish = args.includes('--publish');
const expectIndex = args.indexOf('--expect-version');
const expectVersion = expectIndex >= 0 ? args[expectIndex + 1] : undefined;
const rootPackage = manifest('package.json');
const version = rootPackage.version;
const run = (command, argv, options = {}) => execFileSync(command, argv, {
  cwd: root, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, stdio: ['ignore', 'pipe', 'inherit'], ...options,
});
const pack = (name) => {
  // Build explicitly and skip lifecycle scripts so prepack output cannot pollute --json.
  const output = run('npm', ['pack', '--dry-run', '--json', '--ignore-scripts', '--workspace', name]);
  const [report] = JSON.parse(output);
  return report;
};
const packages = [
  {
    id: 'react', dir: 'packages/react', name: '@radishintelligence/radish-ui-react',
    required: [
      'package.json', 'LICENSE', 'README.md',
      'dist/index.js', 'dist/index.d.ts', 'dist/styles.css', 'dist/llms.txt',
      'skills/radish-ui/SKILL.md', 'skills/radish-ui/scripts/check-radish-ui-geometry.mjs',
    ],
    sourceForbidden: true,
  },
  {
    id: 'tokens', dir: 'packages/tokens', name: '@radishintelligence/radish-ui-tokens',
    required: [
      'package.json', 'LICENSE', 'README.md',
      'dist/tokens.css', 'dist/tailwind.css', 'dist/tokens.dtcg.json', 'dist/index.js', 'dist/index.d.ts',
      'src/tokens.json',
    ],
    sourceForbidden: false,
  },
];
const allowedImports = new Set(['react', 'react/jsx-runtime', 'react-dom', 'radix-ui']);

assert(expectVersion === undefined || /^\d{2}\.\d{1,2}\.\d+$/.test(expectVersion), '--expect-version 必须是 YY.M.RELEASE');
for (const file of ['packages/react/package.json', 'packages/tokens/package.json', 'apps/docs/package.json']) {
  assert.equal(manifest(file).version, version, `${file} 版本必须与根版本一致`);
}
if (expectVersion) assert.equal(version, expectVersion, `package version ${version} 与 --expect-version ${expectVersion} 不一致`);
if (publish) {
  assert(expectVersion, '--publish 需要 --expect-version');
  assert.equal(run('git', ['status', '--porcelain']).trim(), '', '发布门禁要求干净工作区');
}

run('npm', ['run', 'build', '--workspace', '@radishintelligence/radish-ui-react']);
run('node', ['--test', 'scripts/ssr-smoke.test.mjs']);
run('node', ['scripts/generate-tokens.mjs', '--check']);

assert.equal(rootPackage.private, true, '根 workspace 必须保持 private');
assert.equal(manifest('apps/docs/package.json').private, true, '展示站包必须保持 private');

for (const entry of packages) {
  const pkg = manifest(`${entry.dir}/package.json`);
  assert.equal(pkg.name, entry.name);
  assert.equal(pkg.version, version);
  assert.equal(pkg.license, 'SEE LICENSE IN LICENSE');
  assert.equal(pkg.publishConfig?.registry, 'https://npm.pkg.github.com');
  assert.equal(pkg.publishConfig?.access, 'restricted');
  assert.notEqual(pkg.private, true, `${entry.name} 已纳入受限发行，不应标记 private`);
  assert(pkg.files.includes('README.md') && pkg.files.includes('LICENSE'));
  assert(Array.isArray(pkg.sideEffects) && pkg.sideEffects.includes('**/*.css'));
  const report = pack(entry.name);
  const files = new Set(report.files.map((file) => file.path));
  for (const file of entry.required) assert(files.has(file), `${entry.name} tarball 缺少 ${file}`);
  if (entry.sourceForbidden) assert([...files].every((file) => !file.startsWith('src/')), `${entry.name} tarball 不应包含 src/`);
  console.log(`${entry.id}: ${report.files.length} files, ${report.size ?? ''} B`);
}

const react = manifest('packages/react/package.json');
assert.equal(react.types, './dist/index.d.ts');
assert.equal(react.main, './dist/index.js');
assert.equal(react.exports?.['.']?.types, './dist/index.d.ts');
assert.equal(react.exports?.['.']?.import, './dist/index.js');
assert.equal(react.exports?.['./styles.css'], './dist/styles.css');
assert.equal(react.exports?.['./llms.txt'], './dist/llms.txt');
assert.equal(react.exports?.['./skills/radish-ui/SKILL.md'], './skills/radish-ui/SKILL.md');
assert.equal(react.bin?.['radish-ui-audit'], './skills/radish-ui/scripts/check-radish-ui-geometry.mjs');
assert.equal(react.peerDependencies?.react, '^19.0.0');
assert.equal(react.peerDependencies?.['react-dom'], '^19.0.0');
assert.equal(react.dependencies?.['@radishintelligence/radish-ui-tokens'], version);
const distJsFiles = readdirSync(resolve(root, 'packages/react/dist'))
  .filter((name) => name.endsWith('.js'))
  .sort();
assert(distJsFiles.includes('index.js'), 'packages/react/dist 缺少入口 index.js');
assert(distJsFiles.length > 10, `按模块 ESM 输出过少（${distJsFiles.length} 个），请确认 preserveModules 未失效`);
let totalJsBytes = 0;
for (const name of distJsFiles) {
  const code = read(`packages/react/dist/${name}`);
  totalJsBytes += code.length;
  const imports = [...code.matchAll(/from\s+['"]([^'"]+)['"]/g)].map((match) => match[1]);
  for (const specifier of new Set(imports)) {
    if (specifier.startsWith('./') || specifier.startsWith('../')) continue;
    assert(allowedImports.has(specifier), `${name} 包含未预期的依赖：${specifier}`);
  }
  assert(!code.includes('@radishintelligence/radish-ui-tokens'), `${name} 不应直接引用 tokens，tokens 只应通过 CSS 接入`);
}
assert(totalJsBytes < 450000, `JS 产物总大小大于预期（${totalJsBytes} B），可能误打包依赖`);
const styles = read('packages/react/dist/styles.css');
assert.equal(styles.split('\n').find((line) => line.trim()).trim(), "@import '@radishintelligence/radish-ui-tokens/tokens.css';");
assert(styles.includes('@layer reset, base, radish;'), 'dist/styles.css 必须前置声明 @layer reset, base, radish; 防止复位层覆盖组件');
assert(styles.includes('@layer radish {'), 'dist/styles.css 必须将组件样式收敛在 @layer radish 内');
assert(read('packages/tokens/dist/tokens.css').includes('--rd-action-primary'));
assert(existsSync(resolve(root, 'packages/react/dist/index.d.ts')));
assert(read('packages/react/dist/index.d.ts').includes('export'));

const tokens = manifest('packages/tokens/package.json');
assert.equal(tokens.main, './dist/index.js');
assert.equal(tokens.types, './dist/index.d.ts');
assert.equal(tokens.exports?.['.']?.import, './dist/index.js');
assert.equal(tokens.exports?.['.']?.types, './dist/index.d.ts');
assert.equal(tokens.exports?.['./tokens.css'], './dist/tokens.css');
assert.equal(tokens.exports?.['./tailwind.css'], './dist/tailwind.css');
assert.equal(tokens.exports?.['./dtcg.json'], './dist/tokens.dtcg.json');
assert.equal(tokens.exports?.['./json'], './src/tokens.json');
assert(read('packages/tokens/dist/tailwind.css').includes('@theme {'));
assert(read('packages/tokens/dist/tokens.dtcg.json').includes('"$value"'));

console.log(`Release check passed (${publish ? 'publish' : 'pre-release'} mode).`);
