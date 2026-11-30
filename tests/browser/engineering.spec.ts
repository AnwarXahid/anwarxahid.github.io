import { expect, test } from '@playwright/test';

test('Core Recap supports reading, review, local notes and mobile navigation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/engineering/');
  await expect(page.getByRole('heading', { name: /The theory that matters/ })).toBeVisible();
  await expect(page.getByText('System design essentials')).toBeVisible();

  await page.getByRole('navigation', { name: 'Core Recap' }).getByRole('button', { name: 'System design' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'System design' })).toBeVisible();
  await expect(page.locator('.rc-list .rc-row')).toHaveCount(30);
  await page.getByRole('button', { name: /Capacity estimation/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Capacity estimation' })).toBeVisible();
  await page.getByRole('button', { name: 'Reveal answer' }).click();
  await expect(page.getByText(/Estimate traffic mix/)).toBeVisible();
  await page.getByLabel('Progress status').selectOption('Mastered');
  await page.getByRole('textbox', { name: /Your note/ }).fill('Revisit peak headroom');
  await page.getByRole('button', { name: 'Add to daily review' }).click();
  await expect(page.getByText(/Next recall in 1 day/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Capacity estimation' })).toBeVisible();
  await expect(page.getByLabel('Progress status')).toHaveValue('Mastered');
  await expect(page.getByRole('textbox', { name: /Your note/ })).toHaveValue('Revisit peak headroom');

  // The back link returns to the topic list; practice problems hide the code until asked.
  await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('button', { name: /System design/ }).click();
  await expect(page.locator('.rc-list .rc-row')).toHaveCount(30);
  await page.goto('/engineering/#two-sum');
  await expect(page.locator('.rc-code')).toHaveCount(0);
  await page.getByRole('button', { name: 'Reveal solution' }).click();
  await expect(page.locator('.rc-code')).toContainText('def two_sum');

  await page.goto('/engineering/#review');
  await page.getByRole('button', { name: /^Start/ }).click();
  await page.keyboard.press('Space');
  await page.getByRole('group', { name: /How well did you recall/ }).getByRole('button', { name: /Good/ }).click();
  await expect(page.getByText(/^1 done/)).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/engineering/');
  await page.getByRole('button', { name: 'Toggle navigation' }).click();
  await page.getByRole('navigation', { name: 'Core Recap' }).getByRole('button', { name: 'Coding problems' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Coding problems' })).toBeVisible();
  await expect(page.locator('.rc-list .rc-row')).toHaveCount(40);
  await expect(page.locator('body').evaluate((el) => el.scrollWidth <= window.innerWidth)).resolves.toBe(true);
});
