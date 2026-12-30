import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const CLIENT_MODULE_PATTERN = /\b(use[A-Z]\w+|createContext)\b|from\s+['"]radix-ui['"]/;

function emitUseClientDirective(): Plugin {
  const clientIds = new Set<string>();
  return {
    name: 'radish-emit-use-client',
    transform(code, id) {
      if (!id.endsWith('/index.ts') && CLIENT_MODULE_PATTERN.test(code)) {
        clientIds.add(id);
      }
    },
    generateBundle(_options, bundle) {
      for (const output of Object.values(bundle)) {
        if (output.type !== 'chunk' || !output.facadeModuleId) continue;
        if (clientIds.has(output.facadeModuleId) && !output.code.startsWith("'use client';")) {
          output.code = `'use client';\n${output.code}`;
        }
      }
    },
  };
}

// Library build for the restricted-registry package. Preserves per-module ESM files
// so consumers can tree-shake unused components cleanly through dist/index.js, and
// attaches per-module 'use client' directives for React Server Component bundlers.
export default defineConfig({
  plugins: [emitUseClientDirective(), react()],
  build: {
    lib: {
      entry: new URL('./src/index.ts', import.meta.url).pathname,
      formats: ['es'],
    },
    outDir: 'dist',
    emptyOutDir: true,
    minify: false,
    sourcemap: false,
    rollupOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/, 'radix-ui'],
      output: {
        preserveModules: true,
        preserveModulesRoot: new URL('./src', import.meta.url).pathname,
        entryFileNames: '[name].js',
      },
    },
  },
});
