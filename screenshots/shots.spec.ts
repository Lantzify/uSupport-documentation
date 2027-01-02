import fs from 'fs';
import path from 'path';
import { expect, Locator, Page, test } from '@playwright/test';
import { ADMIN_STATE } from '../playwright.config';
import { TICKETS_OVERVIEW } from '../tests/helpers';
import { TICKETS } from './tickets';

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

// A test can renew the login, and Umbraco revokes it if the next test starts with the old one
test.afterEach(async ({ page }, testInfo) => {
  // The draft names every picture that isn't on this list, so a test's title is its picture's name
  if (testInfo.status === 'passed') fs.appendFileSync(`${process.env.PICTURES}/taken.txt`, `${testInfo.title}.png\n`);
  await page.context().storageState({ path: ADMIN_STATE });
});

const tickets = (page: Page, list: 'active' | 'resolved') => page.locator(`usupport-tickets-table[list="${list}"]`);

async function openDashboard(page: Page) {
  await page.goto('/umbraco/section/content');
  await page.getByRole('tab', { name: 'Support', exact: true }).click();
  await expect(tickets(page, 'active').getByRole('cell', { name: TICKETS.pageError.title })).toBeVisible();
  await expect(tickets(page, 'resolved').getByRole('cell', { name: TICKETS.systemError.title })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Home' })).toBeVisible(); // content tree loaded
  await expect(page.locator('usupport-tickets-table umb-icon svg')).toHaveCount(3);
}

test('dashboard', async ({ page }) => {
  await openDashboard(page);
  await expect(page).toHaveScreenshot('dashboard.png');
});

// A popover, since nothing else is drawn on top of an open dialog
async function circle(target: Locator) {
  await target.evaluate((e) => {
    const { x, y, width, height } = e.getBoundingClientRect();
    const mark = document.createElement('div');
    mark.popover = 'manual';
    mark.style.cssText = `inset: auto; left: ${x + width / 2 - 24}px; top: ${y + height / 2 - 24}px; width: 48px; height: 48px;
      box-sizing: border-box; margin: 0; padding: 0; border: 2px solid #f79b4b; border-radius: 50%; background: #f79b4b66`;
    document.body.append(mark);
    mark.showPopover();
  });
}

test('create-ticket-button', async ({ page }) => {
  await openDashboard(page);
  await circle(page.getByRole('button', { name: 'Create ticket' }));
  await expect(page).toHaveScreenshot('create-ticket-button.png', { clip: { x: 0, y: 0, width: 884, height: 510 } });
});

const createDialog = (page: Page) => page.locator('usupport-create-ticket-modal uui-dialog-layout');

// The page behind shows at a dialog's edges, so a change there would replace the dialog pictures too
async function shootDialog(page: Page, name: string) {
  for (const behind of ['umb-backoffice-header', 'umb-backoffice-main']) {
    await page.locator(behind).evaluate((e) => (e.style.visibility = 'hidden'));
  }
  await page.mouse.move(0, 0);
  await expect(createDialog(page)).toHaveScreenshot(name);
}

async function openCreateTicket(page: Page) {
  await openDashboard(page);
  await page.getByRole('button', { name: 'Create ticket' }).click();
  // the icons load after the names
  await expect(createDialog(page).locator('umb-icon svg')).toHaveCount(3);
}

test('create-ticket-type', async ({ page }) => {
  await openCreateTicket(page);
  await circle(createDialog(page).getByRole('button', { name: TICKETS.generalQuestion.type }));
  await shootDialog(page, 'create-ticket-type.png');
});

test('create-ticket-field', async ({ page }) => {
  await openCreateTicket(page);
  await createDialog(page).getByRole('button', { name: TICKETS.pageError.type }).click();
  await expect(createDialog(page).getByRole('textbox', { name: 'Summary' })).toBeVisible(); // loads late
  const choose = createDialog(page).getByRole('button', { name: 'Choose' });
  await expect(choose).toBeVisible();
  await circle(choose);
  await shootDialog(page, 'create-ticket-field.png');
});

test('create-ticket-details', async ({ page }) => {
  const t = TICKETS.generalQuestion;
  await openCreateTicket(page);
  await createDialog(page).getByRole('button', { name: t.type }).click();
  await createDialog(page).getByRole('textbox', { name: 'Title' }).fill(t.title);
  await createDialog(page).getByRole('textbox', { name: 'Summary' }).fill(t.summary);
  await expect(createDialog(page).getByRole('button', { name: 'Create ticket' })).toBeEnabled();
  await createDialog(page).click({ position: { x: 5, y: 5 } }); // or the editor keeps its focus border
  await circle(createDialog(page).getByRole('button', { name: 'Create ticket' }));
  await shootDialog(page, 'create-ticket-details.png');
});

// The menu's arrows come after its names
async function openSupport(page: Page, url: string) {
  await page.goto(url);
  await expect(page.getByRole('button', { name: /^Expand child items for Ticket/ })).toHaveCount(2);
}

async function openTicket(page: Page, list: 'active' | 'resolved', title: string) {
  await openSupport(page, TICKETS_OVERVIEW);
  await tickets(page, list).getByRole('cell', { name: title }).click();
  await expect(page.getByTestId('workspace:usupport-ticket').getByLabel('Type')).toBeVisible();
  await expect(page.locator('uui-ref-node umb-icon svg')).toBeVisible();
}

test('ticket-editor', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1500 }); // the workspace scrolls inside, fullPage doesn't reach the comments
  await openTicket(page, 'active', TICKETS.generalQuestion.title);
  await expect(page.locator('usupport-comments .comment')).toBeVisible();
  await expect(page.locator('usupport-comments').getByRole('textbox')).toBeVisible();
  await expect(page).toHaveScreenshot('ticket-editor.png');
});

test('ticket-history', async ({ page }) => {
  await openTicket(page, 'resolved', TICKETS.systemError.title);
  await page.getByRole('tab', { name: 'History' }).click();
  await expect(page.locator('umb-history-item')).toHaveCount(4);
  await page.mouse.move(0, 0);
  await expect(page).toHaveScreenshot('ticket-history.png');
});

test('ticket-types', async ({ page }) => {
  await openSupport(page, '/umbraco/section/usupport/workspace/usupport-ticket-type-root/');
  await expect(page.locator('uui-table-row umb-icon svg')).toHaveCount(3);
  await expect(page).toHaveScreenshot('ticket-types.png');
});

test('ticket-statuses', async ({ page }) => {
  await openSupport(page, '/umbraco/section/usupport/workspace/usupport-ticket-status-root/');
  await expect(page.locator('uui-table-row')).toHaveCount(4);
  await expect(page).toHaveScreenshot('ticket-statuses.png');
});

test('settings', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1300 }); // all the fields and Save, without scrolling
  await openSupport(page, '/umbraco/section/usupport/workspace/usupport-settings');
  await expect(page.getByRole('textbox', { name: 'Support email' })).toHaveValue('support@example.com');
  await expect(page).toHaveScreenshot('settings.png');
});

// The demo site saves its emails as files
test('new-ticket-email', async ({ page }) => {
  const pickup = path.join(__dirname, '../../uSupport.Web/umbraco/Data/TEMP/MailPickup');
  const matches = fs.readdirSync(pickup)
    .map((file) => fs.readFileSync(path.join(pickup, file), 'utf8').replace(/^[\s\S]*?\r?\n\r?\n/, ''))
    .filter((body) => body.includes('New Support Ticket') && body.includes(TICKETS.generalQuestion.title));
  expect(matches).toHaveLength(1);
  const html = matches[0]
    .replace(/[A-Z]{3}-[A-Z]{4}-\d{3}/g, IDS[TICKETS.generalQuestion.title])
    .replace(/\d{4}-\d{2}-\d{2} \d{2}:\d{2}/g, '2026-01-15 10:30');
  await page.setViewportSize({ width: 700, height: 600 });
  await page.setContent(`<meta charset="utf-8"><body style="margin:0">${html}</body>`);
  await expect(page).toHaveScreenshot('new-ticket-email.png', { fullPage: true });
});
