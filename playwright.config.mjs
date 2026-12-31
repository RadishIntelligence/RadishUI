import { defineConfig } from '@playwright/test';
import { interactionPolicy } from './scripts/interaction-policy.mjs';

const policy = interactionPolicy(process.platform, process.env);

// Browser-level assertions for the generated component site. The suite drives the built
// site through the preview server, so it exercises the same artifacts that ship. It uses
// the installed Chrome channel instead of downloading a Playwright browser: locally that
// is Google Chrome, and the ubuntu CI image provides it too. No browser binaries are
// added to the repository or the cache.
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.mjs',
  outputDir: 'output/test-results-interaction',
  // Automatic macOS runs persist only the structured report, not raw error snapshots.
  preserveOutput: process.env.RADISHUI_INTERACTION_REPORT ? 'never' : 'always',
  fullyParallel: false,
  ...policy,
  globalSetup: process.platform === 'darwin' ? './scripts/interaction-policy.mjs' : undefined,
  forbidOnly: Boolean(process.env.CI || process.env.RADISHUI_INTERACTION_REPORT),
  timeout: 45_000,
  expect: { timeout: 5_000 },
  reporter: process.env.CI ? 'line' : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4510',
    channel: 'chrome',
    headless: true,
    // Keep the existing rendering baseline. This flag does not prevent macOS
    // background task management from terminating a long-lived headless browser.
    launchOptions: { args: ['--disable-gpu'] },
    viewport: { width: 1440, height: 900 },
    colorScheme: 'light',
    locale: 'zh-CN',
    permissions: ['clipboard-read', 'clipboard-write'],
    trace: 'off',
    screenshot: 'off',
    video: 'off',
  },
  webServer: {
    command: 'npm run preview --workspace @radishintelligence/radish-ui-docs',
    url: 'http://127.0.0.1:4510',
    // macOS batches must exercise this build, never a stale or user-owned server.
    reuseExistingServer: process.platform !== 'darwin' && !process.env.CI,
    timeout: 60_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
});
