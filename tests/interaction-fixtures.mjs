import { test as base, expect } from '@playwright/test';

// The worker reports only lifecycle markers. A normal close also disconnects,
// so keep the start of fixture teardown separate from the disconnect event.
const test = process.env.RADISHUI_INTERACTION_REPORT ? base.extend({
  browser: [async ({ browser }, use) => {
    const mark = (event, version = '') => {
      process.stdout.write(`radishui-browser ${event} ${Date.now()} ${version}\n`);
    };
    mark('connected', browser.version());
    browser.once('disconnected', () => mark('disconnected'));
    try {
      await use(browser);
    } finally {
      mark('teardown');
    }
  }, { scope: 'worker' }],
}) : base;

export { test, expect };
