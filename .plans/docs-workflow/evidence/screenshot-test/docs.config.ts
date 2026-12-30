// Throwaway spike: docs screenshots written outside the test folder
import { defineConfig, devices } from '@playwright/test';
import base, { ADMIN_STATE } from './playwright.config';

const use = {
  ...devices['Desktop Chrome'],
  viewport: { width: 1280, height: 900 },
  locale: 'en-GB',
  timezoneId: 'UTC',
  storageState: ADMIN_STATE,
};

export default defineConfig({
  ...base,
  testDir: '.',
  retries: 0,
  timeout: 120_000, // first backoffice load on a fresh install can pass 30s
  reporter: 'list',
  snapshotPathTemplate: '../../../assets/{arg}{ext}',
  expect: { timeout: 30_000, toHaveScreenshot: { maxDiffPixelRatio: Number(process.env.RATIO ?? 0) } },
  // never reuse: every run must get its own site on the fresh database
  webServer: { ...(base.webServer as object), reuseExistingServer: false } as typeof base.webServer,
  projects: [
    { name: 'admin-setup', testMatch: 'tests/admin/admin.setup.ts', retries: 2 },
    { name: 'seed', testMatch: 'docs/seed.setup.ts', dependencies: ['admin-setup'], use },
    { name: 'shots', testMatch: 'docs/shots.spec.ts', dependencies: ['seed'], use },
  ],
});
