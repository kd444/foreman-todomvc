/* eslint-disable notice/notice */
// From microsoft/playwright examples/todomvc (Apache-2.0). One change: the app is served from this
// repo (app/todomvc, a copy of https://demo.playwright.dev/todomvc) through baseURL, so Foreman can
// run the same tests against the real app and against a broken copy.

import { test as baseTest } from '@playwright/test';

export { expect } from '@playwright/test';

export const test = baseTest.extend({
  page: async ({ page }, use) => {
    await page.goto('/todomvc/');
    await use(page);
  },
});
