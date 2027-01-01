import { expect, Page, test } from '@playwright/test';
import { TICKETS } from '../tests/helpers';

const DATE = '2026-01-15T10:30:00';
const IDS: Record<string, string> = {
  [TICKETS.generalQuestion.title]: 'QWE-RTYU-482',
  [TICKETS.systemError.title]: 'HJK-LMNB-173',
  [TICKETS.pageError.title]: 'ZXC-VBNM-935',
};
const DATE_KEYS = ['submitted', 'lastUpdated', 'resolved', 'date'];

// Ticket numbers and dates are new on every run, so the pictures get fixed ones
function freeze(value: any): any {
  if (Array.isArray(value)) return value.map(freeze);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([key, v]) => {
    if (key === 'externalTicketId') return [key, IDS[value.title as string] ?? v];
    if (DATE_KEYS.includes(key) && typeof v === 'string') return [key, DATE];
    return [key, freeze(v)];
  }));
}

test.beforeEach(async ({ page }) => {
  await page.route('**/umbraco/management/api/v1/usupport/**', async (route) => {
    const response = await route.fetch();
    if (!response.headers()['content-type']?.includes('json')) return route.fulfill({ response });
    await route.fulfill({ response, json: freeze(await response.json()) });
  });
});

const activeCell = (page: Page, name: string) =>
  page.locator('usupport-tickets-table[list="active"]').getByRole('cell', { name });

async function openDashboard(page: Page) {
  await page.goto('/umbraco/section/content');
  await page.getByRole('tab', { name: 'Support', exact: true }).click();
  await expect(activeCell(page, TICKETS.pageError.title)).toBeVisible();
  await expect(page.locator('usupport-tickets-table[list="resolved"]').getByRole('cell', { name: TICKETS.systemError.title })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Home' })).toBeVisible(); // content tree loaded
}

test('dashboard', async ({ page }) => {
  await openDashboard(page);
  await expect(page).toHaveScreenshot('dashboard.png');
});
