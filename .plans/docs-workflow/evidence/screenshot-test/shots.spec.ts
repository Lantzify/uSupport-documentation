import fs from 'fs';
import path from 'path';
import { expect, Page, test } from '@playwright/test';
import { TICKETS, TICKETS_OVERVIEW } from '../tests/helpers';

// NAIVE=1 turns the stabilising off, to measure what moves on its own
const NAIVE = !!process.env.NAIVE;
const DATE = '2026-01-15T10:30:00';
const IDS: Record<string, string> = {
  [TICKETS.generalQuestion.title]: 'QWE-RTYU-482',
  [TICKETS.systemError.title]: 'HJK-LMNB-173',
  [TICKETS.pageError.title]: 'ZXC-VBNM-935',
};
const DATE_KEYS = ['submitted', 'lastUpdated', 'resolved', 'date'];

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
  if (NAIVE) return;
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

test('create ticket, choose type', async ({ page }) => {
  await openDashboard(page);
  await page.getByRole('button', { name: 'Create ticket' }).click();
  await expect(page.getByRole('button', { name: TICKETS.generalQuestion.type })).toBeVisible();
  await expect(page).toHaveScreenshot('create-ticket-type.png');
});

async function openEditor(page: Page) {
  await page.goto(TICKETS_OVERVIEW);
  await activeCell(page, TICKETS.generalQuestion.title).click();
  await expect(page.getByTestId('workspace:usupport-ticket').getByLabel('Type')).toBeVisible();
  await expect(page.locator('usupport-comments .comment')).toBeVisible();
  await expect(page.locator('usupport-comments').getByRole('textbox')).toBeVisible();
}

test('ticket editor', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1500 }); // the workspace scrolls inside, fullPage doesn't reach the comments
  await openEditor(page);
  await expect(page).toHaveScreenshot('ticket-editor.png');
});

test('ticket history', async ({ page }) => {
  await openEditor(page);
  await page.getByRole('tab', { name: 'History' }).click();
  await expect(page.locator('umb-history-item').first()).toBeVisible();
  await expect(page).toHaveScreenshot('ticket-history.png');
});

test('ticket statuses', async ({ page }) => {
  await page.goto('/umbraco/section/usupport/workspace/usupport-ticket-status-root/');
  await expect(page.getByText('In progress').last()).toBeVisible();
  await expect(page.getByText('Answered').last()).toBeVisible();
  await expect(page).toHaveScreenshot('ticket-statuses.png');
});

/** The HTML body of a single-part or multipart .eml, transfer encoding undone. */
function htmlBody(eml: string): string {
  const [head, ...rest] = eml.split(/\r?\n\r?\n/);
  const body = rest.join('\r\n\r\n');
  const boundary = head.match(/boundary="?([^";\r\n]+)/i)?.[1];
  if (boundary) {
    const part = body.split(`--${boundary}`).find((p) => /content-type:\s*text\/html/i.test(p))!;
    return htmlBody(part.replace(/^\r?\n/, ''));
  }
  const encoding = head.match(/content-transfer-encoding:\s*(\S+)/i)?.[1].toLowerCase();
  if (encoding === 'base64') return Buffer.from(body, 'base64').toString('utf8');
  if (encoding === 'quoted-printable') {
    const bytes = body.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
    return Buffer.from(bytes, 'latin1').toString('utf8');
  }
  return body;
}

// Saving and commenting both send "Ticket Updated" and pickup file names are random: the comment one goes to support
for (const [name, marker] of [['email-new-ticket', 'New Support Ticket'], ['email-ticket-updated', 'Ticket Updated']]) {
  test(name, async ({ page }) => {
    const pickup = path.join(__dirname, '../../uSupport.Web/umbraco/Data/TEMP/MailPickup');
    const matches = fs.readdirSync(pickup)
      .map((file) => fs.readFileSync(path.join(pickup, file), 'utf8'))
      .filter((eml) => /^To: support@example\.com/m.test(eml))
      .map(htmlBody)
      .filter((body) => body.includes(marker) && body.includes(TICKETS.generalQuestion.title));
    expect(matches).toHaveLength(1);
    let html = matches[0];
    if (!NAIVE) {
      html = html
        .replace(/[A-Z]{3}-[A-Z]{4}-\d{3}/g, IDS[TICKETS.generalQuestion.title])
        .replace(/\d{4}-\d{2}-\d{2} \d{2}:\d{2}/g, '2026-01-15 10:30');
    }
    await page.setViewportSize({ width: 700, height: 600 });
    await page.setContent(`<meta charset="utf-8"><body style="margin:0">${html}</body>`);
    await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
  });
}
