import { test, expect } from '@playwright/test';

test('SparkPilot response reaches the UI and sets the unread badge', async ({ page }) => {
  await page.addInitScript(() => {
    const realFetch = window.fetch.bind(window);
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      if (input.toString().includes('/api/sparkai/chat')) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        return new Response(JSON.stringify({ text: 'Hello from the mocked assistant.' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return realFetch(input, init);
    };
  });

  await page.goto('/');

  const launcher = page.getByRole('button', { name: 'Ask SparkPilot' });
  await expect(launcher).toBeVisible();

  await launcher.click();
  const input = page.locator('#sparkai-widget-input');
  await expect(input).toBeVisible();

  await input.fill('Tell me about test');
  await page.getByRole('button', { name: 'Send message' }).click();
  await page.getByRole('button', { name: 'Close SparkPilot' }).click();

  await expect(page.locator('#sparkpilot-launcher [aria-label="New message"]')).toBeVisible({
    timeout: 5000,
  });

  await launcher.click();
  await expect(page.getByText('Hello from the mocked assistant.')).toBeVisible({ timeout: 5000 });
});
