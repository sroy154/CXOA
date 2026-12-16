import { expect, test, type Page } from '@playwright/test';

const runPrefix = `E2E Browser ${Date.now()}`;

async function openPreview(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue to the UI preview' }).click();
}

async function navigateTo(page: Page, moduleLabel: string) {
  await page.locator('.nav-scroll').evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await page.locator(`.nav-link[title="${moduleLabel}"]`).click();
}

async function deleteRunRecords(page: Page, collection: string) {
  const response = await page.request.get(`${collection}?limit=100`);
  expect(response.ok()).toBeTruthy();
  const { data } = await response.json() as { data: Array<{id:string;name?:string;title?:string}> };
  for (const record of data) {
    if ((record.name ?? record.title ?? '').startsWith(runPrefix)) {
      const deleted = await page.request.delete(`${collection}/${record.id}`);
      expect(deleted.ok()).toBeTruthy();
    }
  }
}

test.afterEach(async ({ page }) => {
  await deleteRunRecords(page, '/api/v1/projects');
  await deleteRunRecords(page, '/api/v1/cycles');
  await deleteRunRecords(page, '/api/v1/tasks');
});

test('Project CRUD persists after reload and reports success', async ({ page }) => {
  const title = `${runPrefix} Project`;
  const updatedTitle = `${title} Updated`;
  await openPreview(page);
  await navigateTo(page, 'Projects');

  await page.getByRole('button', { name: 'New projects' }).click();
  await page.getByLabel('Title / name *').fill(title);
  await page.getByLabel('Accountable owner').fill('Browser Test');
  await page.getByLabel('Notes / next action').fill('Project persistence');
  await page.getByRole('button', { name: 'Save record' }).click();
  await expect(page.getByRole('status')).toContainText('Record saved successfully.');
  await expect(page.getByRole('button', { name: new RegExp(title) })).toBeVisible();

  await page.reload();
  await page.getByRole('button', { name: 'Continue to the UI preview' }).click();
  await navigateTo(page, 'Projects');
  const row = page.getByRole('button', { name: new RegExp(title) });
  await expect(row).toBeVisible();
  await row.click();
  await page.getByLabel('Title / name *').fill(updatedTitle);
  await page.getByRole('button', { name: 'Save record' }).click();
  await expect(page.getByRole('status')).toContainText('Record updated successfully.');

  await page.getByRole('button', { name: new RegExp(updatedTitle) }).click();
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('status')).toContainText('Record deleted successfully.');
  await expect(page.getByRole('button', { name: new RegExp(updatedTitle) })).toHaveCount(0);
});

test('PlanningCycle validates dates and preserves persisted updates', async ({ page }) => {
  const title = `${runPrefix} Cycle`;
  const updatedTitle = `${title} Updated`;
  await openPreview(page);
  await page.getByRole('button', { name: 'Set up a planning cycle' }).click();

  await page.getByRole('button', { name: 'New 90-day cycles' }).click();
  await page.getByLabel('Title / name *').fill(title);
  await page.getByLabel('Start date').fill('2027-01-01');
  await page.getByLabel('Due / review date').fill('2027-03-31');
  await page.getByRole('button', { name: 'Save record' }).click();
  await expect(page.getByRole('status')).toContainText('Record saved successfully.');

  await page.getByRole('button', { name: new RegExp(title) }).click();
  await page.getByLabel('Title / name *').fill(updatedTitle);
  await page.getByLabel('Start date').fill('2027-01-15');
  await page.getByLabel('Due / review date').fill('2027-04-15');
  await page.getByRole('button', { name: 'Save record' }).click();
  await expect(page.getByRole('status')).toContainText('Record updated successfully.');

  await page.getByRole('button', { name: new RegExp(updatedTitle) }).click();
  await page.getByLabel('Start date').fill('2027-05-01');
  await page.getByRole('button', { name: 'Save record' }).click();
  await expect(page.getByRole('alert')).toContainText('End date must not be before start date');
  await expect(page.getByLabel('Title / name *')).toHaveValue(updatedTitle);
  await page.getByRole('button', { name: 'Cancel' }).click();

  await page.getByRole('button', { name: new RegExp(updatedTitle) }).click();
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('status')).toContainText('Record deleted successfully.');
});

test('Task CRUD persists after reload and reports feedback', async ({ page }) => {
  const title = `${runPrefix} Task`;
  const updatedTitle = `${title} Updated`;
  await openPreview(page);
  await navigateTo(page, 'Tasks & weekly execution');

  await page.getByRole('button', { name: 'New tasks' }).click();
  await page.getByLabel('Title / name *').fill(title);
  await page.getByLabel('Accountable owner').fill('Browser Test');
  await page.getByLabel('Notes / next action').fill('Task persistence');
  await page.getByRole('button', { name: 'Save record' }).click();
  await expect(page.getByRole('status')).toContainText('Record saved successfully.');
  await expect(page.getByRole('button', { name: new RegExp(title) })).toBeVisible();

  await page.reload();
  await page.getByRole('button', { name: 'Continue to the UI preview' }).click();
  await navigateTo(page, 'Tasks & weekly execution');
  const row = page.getByRole('button', { name: new RegExp(title) });
  await expect(row).toBeVisible();
  await row.click();
  await page.getByLabel('Title / name *').fill(updatedTitle);
  await page.getByRole('button', { name: 'Save record' }).click();
  await expect(page.getByRole('status')).toContainText('Record updated successfully.');

  await page.getByRole('button', { name: new RegExp(updatedTitle) }).click();
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('status')).toContainText('Record deleted successfully.');
  await expect(page.getByRole('button', { name: new RegExp(updatedTitle) })).toHaveCount(0);
});

test('server errors appear in the form and unmatched search shows an empty state', async ({ page }) => {
  const title = `${runPrefix} Failed Project`;
  await openPreview(page);
  await navigateTo(page, 'Projects');
  await page.getByRole('button', { name: 'New projects' }).click();
  await page.getByLabel('Title / name *').fill(title);
  await page.route('**/api/v1/projects', async (route) => {
    if (route.request().method() === 'POST') {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({success:false,error:{code:'DATABASE_UNAVAILABLE',message:'Database service is temporarily unavailable'}}),
      });
    } else {
      await route.continue();
    }
  });
  await page.getByRole('button', { name: 'Save record' }).click();
  await expect(page.getByRole('alert')).toContainText('Database service is temporarily unavailable');
  await expect(page.getByLabel('Title / name *')).toHaveValue(title);
  await page.getByRole('button', { name: 'Cancel' }).click();

  await page.getByLabel('Search records').fill(`${runPrefix} no-match`);
  await expect(page.getByRole('heading', { name: 'No matching records' })).toBeVisible();
});
