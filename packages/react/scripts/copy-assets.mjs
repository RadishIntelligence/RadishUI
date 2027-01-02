import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const srcEntry = new URL('../src/styles.css', import.meta.url);
const srcLlms = new URL('../../../apps/docs/public/llms.txt', import.meta.url);
const distDir = new URL('../dist/', import.meta.url);
const distStyles = new URL('../dist/styles.css', import.meta.url);
const distLlms = new URL('../dist/llms.txt', import.meta.url);

// Inline local relative @import partials into one self-contained @layer radish block
// while keeping external @import rules first and declaring reset/base before radish.
const entrySource = readFileSync(srcEntry, 'utf8');
const externalImports = [];
const layerPreamble = [];
const layeredParts = [];
for (const line of entrySource.split('\n')) {
  const localMatch = line.match(/^@import\s+['"](\.\/[^'"]+)['"](?:\s+layer\([^)]+\))?;\s*$/);
  if (localMatch) {
    layeredParts.push(readFileSync(new URL(localMatch[1], srcEntry), 'utf8').trimEnd());
  } else if (/^@import\s+/.test(line.trim())) {
    externalImports.push(line.trimEnd());
  } else if (line.trim()) {
    layerPreamble.push(line.trimEnd());
  }
}

const bundled = [
  ...externalImports,
  '',
  ...layerPreamble,
  '@layer radish {',
  ...layeredParts,
  '}',
].join('\n');

mkdirSync(distDir, { recursive: true });
writeFileSync(distStyles, `${bundled.trimEnd()}\n`, 'utf8');
writeFileSync(distLlms, readFileSync(srcLlms, 'utf8'), 'utf8');
