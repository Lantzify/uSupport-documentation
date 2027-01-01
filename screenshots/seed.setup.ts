import { expect, Page, test as setup } from '@playwright/test';
import { ADMIN_STATE } from '../playwright.config';
import { TICKETS, TICKETS_OVERVIEW, createTicket } from '../tests/helpers';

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
  await page.getByTestId('workspace:usupport-ticket').getByLabel('Status').selectOption('Resolved');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.locator('uui-toast-notification').getByText('Ticket saved')).toBeVisible();

  await openTicket(page, TICKETS.generalQuestion.title);
  await page.getByTestId('workspace:usupport-ticket').getByLabel('Status').selectOption('In progress');
  await page.getByRole('button', { name: 'Save and send email' }).click();
  await expect(page.locator('uui-toast-notification').getByText('email sent to the author')).toBeVisible();

  const comments = page.locator('usupport-comments');
  await comments.getByRole('textbox').fill('We are planning the upgrade for next month.');
  await comments.getByRole('button', { name: 'Comment', exact: true }).click();
  await expect(comments.locator('.comment')).toHaveCount(1);

  await page.context().storageState({ path: ADMIN_STATE });
});

async function openTicket(page: Page, title: string) {
  await page.goto(TICKETS_OVERVIEW);
  await page.locator('usupport-tickets-table[list="active"]').getByRole('cell', { name: title }).click();
  await expect(page.getByTestId('workspace:usupport-ticket').getByLabel('Type')).toBeVisible();
}
