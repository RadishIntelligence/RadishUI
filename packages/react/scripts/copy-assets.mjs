import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const srcEntry = new URL('../src/styles.css', import.meta.url);
const srcLlms = new URL('../../../apps/docs/public/llms.txt', import.meta.url);
const distDir = new URL('../dist/', import.meta.url);
const distStyles = new URL('../dist/styles.css', import.meta.url);
const distLlms = new URL('../dist/llms.txt', import.meta.url);

// Inline local relative @import partials into one self-contained @layer radish block
// while keeping the external @radishintelligence/radish-ui-tokens import first.
const entrySource = readFileSync(srcEntry, 'utf8');
const externalImports = [];
const layeredParts = [];
for (const line of entrySource.split('\n')) {
  const localMatch = line.match(/^@import\s+['"](\.\/[^'"]+)['"](?:\s+layer\([^)]+\))?;\s*$/);
  if (localMatch) {
    layeredParts.push(readFileSync(new URL(localMatch[1], srcEntry), 'utf8').trimEnd());
  } else if (line.trim()) {
    externalImports.push(line.trimEnd());
  }
}

const bundled = [
  ...externalImports,
  '',
  '@layer radish {',
  ...layeredParts,
  '}',
].join('\n');

mkdirSync(distDir, { recursive: true });
writeFileSync(distStyles, `${bundled.trimEnd()}\n`, 'utf8');
writeFileSync(distLlms, readFileSync(srcLlms, 'utf8'), 'utf8');
