import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Library build for the restricted-registry package. The docs app consumes the source
// through Vite aliases; this build produces the distributable ESM bundle and types.
export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: new URL('./src/index.ts', import.meta.url).pathname,
      formats: ['es'],
      fileName: () => 'index.js',
    },
    outDir: 'dist',
    emptyOutDir: true,
    minify: false,
    sourcemap: false,
    rollupOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/, 'radix-ui', 'lucide-react'],
    },
  },
});
