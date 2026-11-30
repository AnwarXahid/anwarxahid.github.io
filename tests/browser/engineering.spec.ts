import { expect, test } from '@playwright/test';

test('engineering guide supports desktop study, local notes and mobile navigation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/engineering/');
  await expect(page.getByRole('heading', { name: /Build the instincts/ })).toBeVisible();
  await expect(page.getByText('40 coding drills')).toBeVisible();
  await page.locator('.eg-sidebar nav .eg-nav-item').filter({ hasText: 'System design' }).click();
  await expect(page.locator('.eg-library-head h1')).toContainText('System design');
  await expect(page.locator('.eg-lesson-card')).toHaveCount(30);
  await page.getByRole('button', { name: /Capacity estimation/ }).click();
  await expect(page.getByRole('heading', { name: 'Capacity estimation' })).toBeVisible();
  await page.getByRole('button', { name: /Reveal answer/ }).click();
  await expect(page.getByText(/Estimate traffic mix/)).toBeVisible();
  await page.getByLabel('Progress status').selectOption('Mastered');
  await page.getByRole('textbox').fill('Revisit peak headroom');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Capacity estimation' })).toBeVisible();
  await expect(page.getByLabel('Progress status')).toHaveValue('Mastered');
  await expect(page.getByRole('textbox')).toHaveValue('Revisit peak headroom');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Toggle navigation' }).click();
  await expect(page.getByRole('navigation').getByRole('button', { name: 'Coding problems' })).toBeVisible();
  await page.getByRole('navigation').getByRole('button', { name: 'Coding problems' }).click();
  await expect(page.getByRole('heading', { name: 'Coding problems' })).toBeVisible();
  await expect(page.locator('body').evaluate((el) => el.scrollWidth <= window.innerWidth)).resolves.toBe(true);
});
