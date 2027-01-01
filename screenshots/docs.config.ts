// draft-docs.yml copies this folder into uSupport.E2E/docs at the release tag
import path from 'path';
import { defineConfig, devices } from '@playwright/test';
import base, { ADMIN_STATE } from '../playwright.config';

const use = {
  ...devices['Desktop Chrome'],
  viewport: { width: 1280, height: 900 },
  locale: 'en-GB',
  timezoneId: 'UTC',
  storageState: ADMIN_STATE,
};

export default defineConfig({
  ...base,
  testDir: '..',
  retries: 0,
  timeout: 120_000, // first backoffice load on a fresh install can pass 30s
  reporter: 'list',
  snapshotPathTemplate: `${process.env.PICTURES}/{arg}{ext}`,
  expect: { timeout: 30_000 },
  // never reuse: every run must get its own site on the fresh database
  webServer: {
    ...(base.webServer as object),
    cwd: path.join(__dirname, '..'),
    reuseExistingServer: false,
    // the name on every ticket and comment in the pictures
    env: { Umbraco__CMS__Unattended__UnattendedUserName: 'Emma Larsen' },
  } as typeof base.webServer,
  projects: [
    { name: 'admin-setup', testMatch: 'tests/admin/admin.setup.ts', retries: 2 },
    { name: 'seed', testMatch: 'docs/seed.setup.ts', dependencies: ['admin-setup'], use },
    { name: 'shots', testMatch: 'docs/shots.spec.ts', dependencies: ['seed'], use },
  ],
});
