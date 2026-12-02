import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [tag, version] = process.argv.slice(2);
assert(tag === 'next' || tag === 'latest');
const readManifest = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const { version: sourceVersion, devDependencies } = readManifest('../package.json');
const { react, 'react-dom': reactDom } = readManifest('../apps/docs/package.json').dependencies;
assert.equal(version, sourceVersion);

const reactPackage = '@radishintelligence/radish-ui-react';
const tokensPackage = '@radishintelligence/radish-ui-tokens';
const directory = mkdtempSync(join(tmpdir(), 'radishui-registry-consumer-'));
const read = (path) => readFileSync(join(directory, path), 'utf8');
const write = (path, content) => writeFileSync(join(directory, path), content);
const npm = (...args) => execFileSync('npm', args, { cwd: directory, stdio: 'inherit' });
const build = () => {
  npm('run', 'build');
  return readdirSync(join(directory, 'dist/assets'))
    .filter((name) => name.endsWith('.css'))
    .map((name) => read(`dist/assets/${name}`))
    .join('\n');
};
const baseSource = `import { createRoot } from 'react-dom/client';
createRoot(document.getElementById('root')!).render(<button type="button">Continue</button>);
`;

try {
  write('package.json', JSON.stringify({
    name: 'radishui-registry-consumer',
    private: true,
    type: 'module',
    scripts: { build: 'tsc --noEmit && vite build' },
    dependencies: { react, 'react-dom': reactDom },
    devDependencies: {
      '@types/react': devDependencies['@types/react'],
      '@types/react-dom': devDependencies['@types/react-dom'],
      typescript: devDependencies.typescript,
      vite: devDependencies.vite,
    },
  }));
  write('tsconfig.json', JSON.stringify({
    compilerOptions: { strict: true, target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', jsx: 'react-jsx', types: ['vite/client'] },
    include: ['main.tsx'],
  }));
  write('index.html', '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>RadishUI consumer</title></head><body><main id="root"></main><script type="module" src="/main.tsx"></script></body></html>\n');
  write('main.tsx', baseSource);
  npm('install', '--package-lock-only', '--ignore-scripts', '--no-audit');
  const baseManifest = read('package.json');
  const baseLockfile = read('package-lock.json');

  npm('install', `${reactPackage}@${tag}`, '--save-exact', '--prefer-online', '--ignore-scripts', '--no-audit');
  const lockfile = JSON.parse(read('package-lock.json'));
  for (const name of [reactPackage, tokensPackage]) {
    const pkg = lockfile.packages[`node_modules/${name}`];
    assert.equal(pkg.version, version, `${name} resolved to the wrong version`);
    assert.equal(new URL(pkg.resolved).origin, 'https://npm.pkg.github.com', `${name} must resolve from GitHub Packages`);
  }
  write('main.tsx', `import { createRoot } from 'react-dom/client';
import { Button, type ButtonProps } from '${reactPackage}';
import '${reactPackage}/styles.css';
const props: ButtonProps = { children: 'Continue' };
createRoot(document.getElementById('root')!).render(<Button {...props} />);
`);
  const css = build();
  assert(css.includes('.rd-button'), 'Missing React component CSS');
  assert(css.includes('--rd-action-primary:'), 'Missing token CSS');
  console.log(`Verified ${reactPackage}@${tag} and its tokens dependency at ${version}.`);

  write('package.json', baseManifest);
  write('package-lock.json', baseLockfile);
  write('main.tsx', baseSource);
  npm('ci', '--ignore-scripts', '--no-audit');
  assert(!readdirSync(join(directory, 'node_modules')).includes('@radishintelligence'), 'Rollback retained a RadishUI dependency');
  assert.equal(build(), '', 'Rollback retained RadishUI CSS');
  console.log('Restored the pre-adoption lockfile and rebuilt the consumer.');
} finally {
  rmSync(directory, { recursive: true, force: true });
}
