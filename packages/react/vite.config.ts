import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Library build for the restricted-registry package. Preserves per-module ESM files
// so consumers can tree-shake unused components cleanly through dist/index.js.
export default defineConfig({
  plugins: [react()],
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
