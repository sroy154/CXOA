import { expect, test, type Page } from '@playwright/test';

async function openAssistant(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue to the UI preview' }).click();
  await page.locator('.nav-scroll').evaluate(element => {
    element.scrollTop = element.scrollHeight;
  });
  await page.locator('.nav-link[title="CEO assistant"]').click();
}

test('Assistant shows a grounded Task answer and navigates to the Tasks workspace', async ({ page }) => {
  await page.route('**/api/v1/assistant/tasks/query', async route => {
    expect(route.request().method()).toBe('POST');
    expect(route.request().postDataJSON()).toEqual({ question: 'Which Tasks are blocked?' });
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        data: {
          status: 'answered',
          answer: 'One Task is blocked.',
          sources: [{
            type: 'Task',
            id: '00000000-0000-4000-8000-000000000001',
            title: 'Review quarterly plan',
            fields: { status: 'BLOCKED', owner: 'CEO' },
          }],
          totalMatched: 1,
          truncated: false,
          conversationId: '00000000-0000-4000-8000-000000000002',
        },
      }),
    });
  });
  await openAssistant(page);
  await page.getByLabel('Ask about Tasks').fill('Which Tasks are blocked?');
  await page.getByRole('button', { name: 'Ask assistant' }).click();

  await expect(page.getByText('One Task is blocked.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Evidence' })).toBeVisible();
  await expect(page.getByText('Review quarterly plan')).toBeVisible();
  await expect(page.getByText('BLOCKED')).toBeVisible();
  await page.getByRole('button', { name: 'Open Tasks' }).click();
  await expect(page.getByRole('heading', { name: 'Tasks & weekly execution' })).toBeVisible();
});

test('Assistant renders an honest empty-results response', async ({ page }) => {
  await page.route('**/api/v1/assistant/tasks/query', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        data: {
          status: 'no_results',
          answer: 'No Tasks matched the supported filters.',
          sources: [],
          totalMatched: 0,
          truncated: false,
          conversationId: '00000000-0000-4000-8000-000000000002',
        },
      }),
    });
  });
  await openAssistant(page);
  await page.getByLabel('Ask about Tasks').fill('Which Tasks are cancelled?');
  await page.getByRole('button', { name: 'Ask assistant' }).click();
  await expect(page.getByText('No Tasks matched the supported filters.')).toBeVisible();
  await expect(page.getByText('No matching Tasks were found.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Evidence' })).toHaveCount(0);
});

test('Assistant displays API validation and provider errors without fake answers', async ({ page }) => {
  let responseStatus = 400;
  await page.route('**/api/v1/assistant/tasks/query', async route => {
    const message = responseStatus === 400
      ? 'Question validation failed.'
      : 'AI provider is not configured';
    await route.fulfill({
      status: responseStatus,
      contentType: 'application/json',
      body: JSON.stringify({
        success: false,
        error: { code: responseStatus === 400 ? 'VALIDATION_ERROR' : 'AI_PROVIDER_NOT_CONFIGURED', message },
      }),
    });
  });
  await openAssistant(page);
  await page.getByLabel('Ask about Tasks').fill('Show urgent tasks');
  await page.getByRole('button', { name: 'Ask assistant' }).click();
  await expect(page.getByRole('alert')).toContainText('Question validation failed.');
  await expect(page.getByText('Evidence')).toHaveCount(0);

  responseStatus = 503;
  await page.getByRole('button', { name: 'Ask assistant' }).click();
  await expect(page.getByRole('alert')).toContainText('AI provider is not configured');
  await expect(page.getByText('Evidence')).toHaveCount(0);
});
