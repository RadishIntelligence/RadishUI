import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === 'github-pages' ? '/RadishUI/' : '/',
  // The workspace app consumes package source so dev and the site build do not require
  // a package build first; external consumers resolve the published dist through exports.
  resolve: {
    alias: [
      {
        find: '@radishintelligence/radish-ui-react/styles.css',
        replacement: new URL('../../packages/react/src/styles.css', import.meta.url).pathname,
      },
      {
        find: '@radishintelligence/radish-ui-react',
        replacement: new URL('../../packages/react/src/index.ts', import.meta.url).pathname,
      },
    ],
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor-react', test: /node_modules\/(react|react-dom|scheduler)\//, priority: 30 },
            { name: 'vendor-radix', test: /node_modules\/(@radix-ui|radix-ui|@floating-ui)\//, priority: 25 },
            { name: 'vendor-icons', test: /node_modules\/lucide-react\//, priority: 20 },
            { name: 'radish-ui', test: /packages\/react\/src\//, priority: 15 },
            { name: 'docs-api-data', test: /component-api\.generated\.ts$/, priority: 15 },
            { name: 'docs-code-data', test: /component-code\.generated\.ts$/, priority: 15 },
          ],
        },
      },
    },
  },
}));
