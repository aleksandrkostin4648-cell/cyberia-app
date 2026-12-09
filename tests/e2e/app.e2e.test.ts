import { expect, test } from '@playwright/test';

test.describe('CYBERIA App - E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:8081');
    // Wait for app to initialize
    await page.waitForSelector('#app');
    await page.waitForTimeout(500);
  });

  test('loads successfully with all main sections', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('CYBERIA App');
    await expect(page.locator('text=Counter Demo')).toBeVisible();
    await expect(page.locator('text=Personalized Greeting')).toBeVisible();
    await expect(page.locator('text=Todos')).toBeVisible();
  });

  test('counter increments and decrements', async ({ page }) => {
    const counterDisplay = page.locator('.card >> text=/^\\d+$/').first();

    // Initial value
    await expect(counterDisplay).toHaveText('0');

    // Increment
    await page.click('button:has-text("+")');
    await expect(counterDisplay).toHaveText('1');

    await page.click('button:has-text("+")');
    await expect(counterDisplay).toHaveText('2');

    // Decrement
    await page.click('button:has-text("−")');
    await expect(counterDisplay).toHaveText('1');
  });

  test('name input shows greeting', async ({ page }) => {
    const input = page.locator('input[placeholder="Enter your name"]');
    await input.fill('Playwright User');

    await expect(page.locator('text=Hello, Playwright User!')).toBeVisible();
  });

  test('adds todo through modal', async ({ page }) => {
    // Open modal
    await page.click('button:has-text("Add Todo")');
    await expect(page.locator('role=dialog[name="Add New Todo"]')).toBeVisible();

    // Fill form
    await page.fill('input[placeholder="What needs to be done?"]', 'E2E Test Todo');

    // Submit
    await page.click('button:has-text("Add Todo"):not([type="button"])');

    // Verify modal closes and todo appears
    await expect(page.locator('role=dialog')).not.toBeVisible();
    await expect(page.locator('text=E2E Test Todo')).toBeVisible();
  });

  test('toggles todo completion', async ({ page }) => {
    // Add a todo first
    await page.click('button:has-text("Add Todo")');
    await page.fill('input[placeholder="What needs to be done?"]', 'Toggle Test');
    await page.click('button:has-text("Add Todo"):not([type="button"])');

    // Find the todo and its checkbox
    const todoItem = page.locator('text=Toggle Test').locator('..');
    const checkbox = todoItem.locator('input[type="checkbox"]');

    // Initially unchecked
    await expect(checkbox).not.toBeChecked();

    // Toggle
    await checkbox.click();
    await expect(checkbox).toBeChecked();

    // Text should be crossed out
    await expect(todoItem.locator('span.line-through')).toBeVisible();
  });

  test('deletes todo', async ({ page }) => {
    // Add a todo first
    await page.click('button:has-text("Add Todo")');
    await page.fill('input[placeholder="What needs to be done?"]', 'Delete Test');
    await page.click('button:has-text("Add Todo"):not([type="button"])');

    // Find delete button and click
    const todoItem = page.locator('text=Delete Test').locator('..');
    await todoItem.locator('button[aria-label="Delete todo"]').click();

    // Todo should be gone
    await expect(page.locator('text=Delete Test')).not.toBeVisible();
  });

  test('theme toggle works', async ({ page }) => {
    // Get initial theme
    const html = page.locator('html');
    const initialTheme = await html.getAttribute('data-theme');

    // Click theme toggle
    await page.click('button:has-text("☀️"), button:has-text("🌙")');

    // Theme should change
    const newTheme = await html.getAttribute('data-theme');
    expect(newTheme).not.toBe(initialTheme);
  });

  test('toast appears on actions', async ({ page }) => {
    // Add a todo to trigger success toast
    await page.click('button:has-text("Add Todo")');
    await page.fill('input[placeholder="What needs to be done?"]', 'Toast Test');
    await page.click('button:has-text("Add Todo"):not([type="button"])');

    // Check for toast
    await expect(page.locator('.toast--success')).toBeVisible();
    await expect(page.locator('.toast--success')).toContainText('Todo added!');
  });

  test('persists state across reload', async ({ page }) => {
    // Increment counter
    await page.click('button:has-text("+")');
    await page.click('button:has-text("+")');
    await expect(page.locator('.card >> text=/^\\d+$/').first()).toHaveText('2');

    // Reload page
    await page.reload();
    await page.waitForSelector('#app');
    await page.waitForTimeout(500);

    // Counter should persist
    await expect(page.locator('.card >> text=/^\\d+$/').first()).toHaveText('2');
  });
});
