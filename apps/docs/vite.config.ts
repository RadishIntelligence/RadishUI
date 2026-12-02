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
}));
