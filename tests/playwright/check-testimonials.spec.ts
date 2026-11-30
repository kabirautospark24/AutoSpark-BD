import { test, expect } from '@playwright/test';

const BASE = process.env.BASE_URL || 'http://localhost:5173';

test('Testimonials hero shows the honest source label (EN or BN)', async ({ page }) => {
  await page.goto(`${BASE}/testimonials`, { waitUntil: 'domcontentloaded' });

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByText(/Sample reviews|নমুনা রিভিউ/).first()).toBeVisible();
});
