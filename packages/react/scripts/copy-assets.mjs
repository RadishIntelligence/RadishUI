import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const srcEntry = new URL('../src/styles.css', import.meta.url);
const distDir = new URL('../dist/', import.meta.url);
const distStyles = new URL('../dist/styles.css', import.meta.url);

// Inline local relative @import partials so published consumers receive one self-contained
// dist/styles.css while keeping the external @radishintelligence/radish-ui-tokens import first.
const entrySource = readFileSync(srcEntry, 'utf8');
const bundled = entrySource.replace(
  /^@import\s+['"](\.\/[^'"]+)['"];\s*$/gm,
  (_match, relPath) => readFileSync(new URL(relPath, srcEntry), 'utf8').trimEnd(),
);

mkdirSync(distDir, { recursive: true });
writeFileSync(distStyles, `${bundled.trimEnd()}\n`, 'utf8');
