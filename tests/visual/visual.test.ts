import { expect, test } from '@playwright/test';

test.describe('CYBERIA App - Visual Regression Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('#app');
    await page.waitForTimeout(1000);
    // Set consistent viewport for visual tests
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  test('full page snapshot - initial state', async ({ page }) => {
    await expect(page).toHaveScreenshot('full-page-initial.png', {
      fullPage: true,
      animations: 'disabled',
      threshold: 0.2,
    });
  });

  test('counter section snapshot', async ({ page }) => {
    const counterCard = page.locator('text=Counter Demo').locator('..');
    await expect(counterCard).toHaveScreenshot('counter-section.png', {
      threshold: 0.2,
    });
  });

  test('counter section after increment', async ({ page }) => {
    await page.click('button[data-action="increment"]');
    await page.click('button[data-action="increment"]');
    await page.waitForTimeout(100);

    const counterCard = page.locator('text=Counter Demo').locator('..');
    await expect(counterCard).toHaveScreenshot('counter-section-incremented.png', {
      threshold: 0.2,
    });
  });

  test('name input section snapshot', async ({ page }) => {
    const nameCard = page.locator('text=Personalized Greeting').locator('..');
    await expect(nameCard).toHaveScreenshot('name-section-empty.png', {
      threshold: 0.2,
    });
  });

  test('name input section with text', async ({ page }) => {
    await page.fill('input[placeholder="Enter your name"]', 'Visual Test User');
    await page.waitForTimeout(300);

    const nameCard = page.locator('text=Personalized Greeting').locator('..');
    await expect(nameCard).toHaveScreenshot('name-section-filled.png', {
      threshold: 0.2,
    });
  });

  test('tasks section empty state', async ({ page }) => {
    const tasksSection = page.locator('text=Tasks').locator('..');
    await expect(tasksSection).toHaveScreenshot('tasks-section.png', {
      threshold: 0.2,
    });
  });

  test('tasks section with items', async ({ page }) => {
    // Add multiple todos
    for (const text of ['First Task', 'Second Task', 'Third Task']) {
      await page.click('button[data-action="openModal"]');
      await page.fill('input[placeholder="What needs to be done?"]', text);
      await page.click('button[data-event="click.stop"]');
      // Wait for modal to close after submit before next iteration
      await expect(page.locator('role=dialog')).not.toBeVisible({ timeout: 5000 });
    }

    // Toggle one
    const checkboxes = page.locator('input[type="checkbox"]');
    await checkboxes.nth(1).click();
    await page.waitForTimeout(100);

    const tasksSection = page.locator('text=Tasks').locator('..');
    await expect(tasksSection).toHaveScreenshot('tasks-with-items.png', {
      threshold: 0.2,
    });
  });

  test('modal open snapshot', async ({ page }) => {
    await page.click('button[data-action="openModal"]');
    await page.waitForTimeout(500);

    const modal = page.locator('role=dialog[name="Add New Task"]');
    await expect(modal).toHaveScreenshot('modal-open.png', {
      threshold: 0.2,
    });
  });

  test('toast notification snapshot', async ({ page }) => {
    await page.click('button[data-action="openModal"]');
    await page.fill('input[placeholder="What needs to be done?"]', 'Toast Test');
    await page.click('button[data-event="click.stop"]');
    await page.waitForTimeout(300);

    const toast = page.locator('.toast--success');
    await expect(toast).toBeVisible();
    await expect(toast).toHaveScreenshot('toast-success.png', {
      threshold: 0.2,
    });
  });

  test('dark/light theme comparison', async ({ page }) => {
    // Dark theme (default)
    await expect(page).toHaveScreenshot('theme-dark.png', {
      fullPage: true,
      animations: 'disabled',
      threshold: 0.2,
    });

    // Switch to light
    await page.click('button[data-action="toggleTheme"]');
    await page.waitForTimeout(500);

    await expect(page).toHaveScreenshot('theme-light.png', {
      fullPage: true,
      animations: 'disabled',
      threshold: 0.2,
    });
  });

  test('responsive - mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(500);

    await expect(page).toHaveScreenshot('mobile-viewport.png', {
      fullPage: true,
      animations: 'disabled',
      threshold: 0.3,
    });
  });

  test('responsive - tablet viewport', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(500);

    await expect(page).toHaveScreenshot('tablet-viewport.png', {
      fullPage: true,
      animations: 'disabled',
      threshold: 0.3,
    });
  });
});
