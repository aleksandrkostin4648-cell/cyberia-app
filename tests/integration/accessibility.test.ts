import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('CYBERIA App - Accessibility Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('#app');
    await page.waitForTimeout(1500);
  });

  test('should have no accessibility violations on initial load', async ({ page }) => {
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have no accessibility violations with name input filled', async ({ page }) => {
    await page.fill('input[placeholder="Enter your name"]', 'A11y Test User');
    await page.waitForTimeout(300);

    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have no accessibility violations with modal open', async ({ page }) => {
    await page.click('button[data-action="openModal"]');
    await page.waitForTimeout(500);

    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have no accessibility violations with todos added', async ({ page }) => {
    for (const text of ['Accessible Todo 1', 'Accessible Todo 2']) {
      await page.click('button[data-action="openModal"]');
      await page.fill('input[placeholder="What needs to be done?"]', text);
      await page.click('button[data-event="click.stop"]');
      await page.waitForTimeout(500);
      // Wait for modal to close before next iteration
      await expect(page.locator('role=dialog')).not.toBeVisible({ timeout: 5000 });
    }

    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have no accessibility violations in light theme', async ({ page }) => {
    await page.click('button[data-action="toggleTheme"]');
    await page.waitForTimeout(500);

    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('keyboard navigation works for counter', async ({ page }) => {
    // Focus the increment button and press Enter
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);

    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);

    const counterDisplay = page.locator('.text-3xl.font-mono.tabular-nums').first();
    await expect(counterDisplay).toHaveText('1', { timeout: 5000 });
  });

  test('keyboard navigation works for modal', async ({ page }) => {
    // Open modal - Tab to "Add Task" button
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');

    await page.waitForTimeout(500);

    // Focus should be in modal - wait for autofocus
    const input = page.locator('input[placeholder="What needs to be done?"]');
    await page.waitForTimeout(500); // Give autofocus time to work
    await expect(input).toBeFocused({ timeout: 5000 });

    // Escape should close modal
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);

    await expect(page.locator('role=dialog')).not.toBeVisible({ timeout: 5000 });
  });

  test('focus management in modal', async ({ page }) => {
    await page.click('button[data-action="openModal"]');
    await page.waitForTimeout(500);

    // Wait for modal to fully open and autofocus to work
    const input = page.locator('input[placeholder="What needs to be done?"]');
    await page.waitForTimeout(300);
    await expect(input).toBeFocused({ timeout: 5000 });

    // Tab through modal elements
    await page.keyboard.press('Tab'); // Cancel button
    await expect(page.locator('button:has-text("Cancel")')).toBeFocused({ timeout: 5000 });

    await page.keyboard.press('Tab'); // Add Task button
    await expect(
      page.locator('form[data-submit="handleTodoSubmit"] button[type="submit"]')
    ).toBeFocused({ timeout: 5000 });
  });

  test('ARIA labels present on interactive elements', async ({ page }) => {
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();

    // Check for specific aria violations
    const ariaViolations = accessibilityScanResults.violations.filter(
      v => v.id.includes('aria') || v.id.includes('label')
    );
    expect(ariaViolations).toEqual([]);
  });

  test('color contrast meets WCAG AA', async ({ page }) => {
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['cat.color'])
      .analyze();

    const contrastViolations = accessibilityScanResults.violations.filter(
      v => v.id === 'color-contrast'
    );
    expect(contrastViolations).toEqual([]);
  });

  test('heading hierarchy is correct', async ({ page }) => {
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['cat.structure'])
      .analyze();

    const headingViolations = accessibilityScanResults.violations.filter(v =>
      v.id.includes('heading')
    );
    expect(headingViolations).toEqual([]);
  });

  test('landmarks present', async ({ page }) => {
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['cat.aria'])
      .analyze();

    const landmarkViolations = accessibilityScanResults.violations.filter(
      v => v.id === 'landmark-one-main' || v.id === 'region'
    );
    expect(landmarkViolations).toEqual([]);
  });
});
