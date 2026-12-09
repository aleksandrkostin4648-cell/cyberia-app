import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('CYBERIA App - Accessibility Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:8080');
    await page.waitForSelector('#app');
    await page.waitForTimeout(500);
  });

  test('should have no accessibility violations on initial load', async ({ page }) => {
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have no accessibility violations with name input filled', async ({ page }) => {
    await page.fill('input[placeholder="Enter your name"]', 'A11y Test User');
    await page.waitForTimeout(100);

    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have no accessibility violations with modal open', async ({ page }) => {
    await page.click('button:has-text("Add Todo")');
    await page.waitForTimeout(200);

    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have no accessibility violations with todos added', async ({ page }) => {
    for (const text of ['Accessible Todo 1', 'Accessible Todo 2']) {
      await page.click('button:has-text("Add Todo")');
      await page.fill('input[placeholder="What needs to be done?"]', text);
      await page.click('button:has-text("Add Todo"):not([type="button"])');
      await page.waitForTimeout(100);
    }

    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have no accessibility violations in light theme', async ({ page }) => {
    await page.click('button:has-text("☀️")');
    await page.waitForTimeout(200);

    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('keyboard navigation works for counter', async ({ page }) => {
    // Focus the increment button
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    // Press Enter to increment
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);

    const counterDisplay = page.locator('.card >> text=/^\\d+$/').first();
    await expect(counterDisplay).toHaveText('1');
  });

  test('keyboard navigation works for modal', async ({ page }) => {
    // Open modal
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');

    await page.waitForTimeout(200);

    // Focus should be in modal
    const input = page.locator('input[placeholder="What needs to be done?"]');
    await expect(input).toBeFocused();

    // Escape should close modal
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);

    await expect(page.locator('role=dialog')).not.toBeVisible();
  });

  test('focus management in modal', async ({ page }) => {
    await page.click('button:has-text("Add Todo")');
    await page.waitForTimeout(200);

    // Tab through modal elements
    await page.keyboard.press('Tab'); // Input
    await expect(page.locator('input[placeholder="What needs to be done?"]')).toBeFocused();

    await page.keyboard.press('Tab'); // Cancel button
    await expect(page.locator('button:has-text("Cancel")')).toBeFocused();

    await page.keyboard.press('Tab'); // Add Todo button
    await expect(page.locator('button:has-text("Add Todo"):not([type="button"])')).toBeFocused();

    await page.keyboard.press('Tab'); // Close button
    await expect(page.locator('.modal-close')).toBeFocused();

    await page.keyboard.press('Tab'); // Should wrap to input
    await expect(page.locator('input[placeholder="What needs to be done?"]')).toBeFocused();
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
