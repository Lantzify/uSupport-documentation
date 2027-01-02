import { expect, Page, test as setup } from '@playwright/test';
import { ADMIN_STATE } from '../playwright.config';
import { TICKETS_OVERVIEW, createTicket } from '../tests/helpers';
import { TICKETS } from './tickets';

setup('seed tickets', async ({ page }) => {
  setup.setTimeout(180_000);

  await page.goto('/umbraco/section/usupport/workspace/usupport-settings');
  await page.getByRole('textbox', { name: 'Support email' }).fill('support@example.com');
  const saved = page.waitForResponse((r) => r.request().method() === 'PUT' && r.ok());
  await page.getByRole('button', { name: 'Save' }).click();
  await saved;

  for (const t of [TICKETS.systemError, TICKETS.pageError, TICKETS.generalQuestion]) {
    await createTicket(page, t.type, t.title, t.summary);
  }

  await openTicket(page, TICKETS.systemError.title);
  await setStatus(page, 'In progress');
  await setStatus(page, 'Resolved');

  await openTicket(page, TICKETS.generalQuestion.title);
  await setStatus(page, 'In progress');

  const comments = page.locator('usupport-comments');
  await comments.getByRole('textbox').fill('We would like the Swedish pages to be live before the summer, if that is possible.');
  await comments.getByRole('button', { name: 'Comment', exact: true }).click();
  await expect(comments.locator('.comment')).toHaveCount(1);

  await page.context().storageState({ path: ADMIN_STATE });
});

async function openTicket(page: Page, title: string) {
  await page.goto(TICKETS_OVERVIEW);
  await page.locator('usupport-tickets-table[list="active"]').getByRole('cell', { name: title }).click();
  await expect(page.getByTestId('workspace:usupport-ticket').getByLabel('Type')).toBeVisible();
}

// A reload after each save, so the next one can't match the message from this one
async function setStatus(page: Page, status: string) {
  await page.reload();
  await page.getByTestId('workspace:usupport-ticket').getByLabel('Status').selectOption(status);
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.locator('uui-toast-notification').getByText('Ticket saved')).toBeVisible();
}
