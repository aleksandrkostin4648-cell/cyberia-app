import { expect, test } from '@playwright/test';

test.describe('CYBERIA App - E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Capture console logs
    page.on('console', msg => console.log(`[BROWSER ${msg.type()}] ${msg.text()}`));
    page.on('pageerror', error => console.log(`[BROWSER ERROR] ${error.message}`));

    await page.goto('/');
    // Wait for app to initialize - wait for the h1 or counter to be visible
    await page.waitForSelector('h1, .text-3xl.font-mono.tabular-nums', { timeout: 15000 });
    // Wait a bit more for full initialization
    await page.waitForTimeout(1000);
  });

  test('loads successfully with all main sections', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('CYBERIA Pro');
    await expect(page.locator('text=Counter Demo')).toBeVisible();
    await expect(page.locator('text=Personalized Greeting')).toBeVisible();
    await expect(page.locator('h2:has-text("Tasks")').first()).toBeVisible();
  });

  test('counter increments and decrements', async ({ page }) => {
    const counterDisplay = page
      .locator('text=Counter Demo')
      .locator('..')
      .locator('.text-3xl.font-mono.tabular-nums');

    // Initial value
    await expect(counterDisplay).toHaveText('0');

    // Increment - use data-action selector to be more specific
    await page.click('button[data-action="increment"]');
    await expect(counterDisplay).toHaveText('1', { timeout: 5000 });

    await page.click('button[data-action="increment"]');
    await expect(counterDisplay).toHaveText('2', { timeout: 5000 });

    // Decrement
    await page.click('button[data-action="decrement"]');
    await expect(counterDisplay).toHaveText('1', { timeout: 5000 });
  });

  test('name input shows greeting', async ({ page }) => {
    const input = page.locator('input[placeholder="Enter your name"]');
    await input.fill('Playwright User');
    await input.press('Enter'); // Trigger the input event

    await expect(page.locator('text=Hello, Playwright User!')).toBeVisible({ timeout: 5000 });
  });

  test('adds todo through modal', async ({ page }) => {
    const todoName = `E2E Test Todo ${Date.now()}`;
    // Open modal
    await page.click('button[data-action="openModal"]');
    await expect(page.locator('role=dialog[name="Add New Task"]')).toBeVisible({ timeout: 5000 });

    // Fill form
    await page.fill('input[placeholder="What needs to be done?"]', todoName);

    // Submit - use form submit button specifically
    await page.click('form[data-submit="handleTodoSubmit"] button[type="submit"]');

    // Wait for todo to appear (modal closes as part of same render cycle)
    // Use data-testid for more reliable selection
    await expect(page.locator('[data-testid^="todo-"]').filter({ hasText: todoName })).toBeVisible({
      timeout: 5000,
    });
    // Then verify modal is gone
    await expect(page.locator('role=dialog')).not.toBeVisible({ timeout: 5000 });
  });

  test('toggles todo completion', async ({ page }) => {
    const todoName = `Toggle Test ${Date.now()}`;
    // Add a todo first
    await page.click('button[data-action="openModal"]');
    await page.fill('input[placeholder="What needs to be done?"]', todoName);
    await page.click('form[data-submit="handleTodoSubmit"] button[type="submit"]');

    // Wait for modal to close
    await expect(page.locator('role=dialog')).not.toBeVisible({ timeout: 5000 });

    // Find the todo and its checkbox - use data-testid
    const todoItem = page.locator('[data-testid^="todo-"]').filter({ hasText: todoName });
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
    const todoName = `Delete Test ${Date.now()}`;
    // Add a todo first
    await page.click('button[data-action="openModal"]');
    await page.fill('input[placeholder="What needs to be done?"]', todoName);
    await page.click('form[data-submit="handleTodoSubmit"] button[type="submit"]');

    // Wait for modal to close
    await expect(page.locator('role=dialog')).not.toBeVisible({ timeout: 5000 });

    // Wait for todo to appear in the list
    const todoItem = page.locator('[data-testid^="todo-"]').filter({ hasText: todoName });
    await expect(todoItem).toBeVisible({ timeout: 10000 });

    // Count before deletion
    const beforeCount = await page.locator('[data-testid^="todo-"]').count();
    expect(beforeCount).toBeGreaterThan(0);

    // Delete the todo
    await todoItem.locator('button[aria-label="Delete task"]').click();

    // Wait for API to process deletion
    await page.waitForTimeout(500);

    // Todo count should decrease by 1
    const afterCount = await page.locator('[data-testid^="todo-"]').count();
    expect(afterCount).toBe(beforeCount - 1);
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
    await page.click('button[data-action="openModal"]');
    await page.fill('input[placeholder="What needs to be done?"]', 'Toast Test');
    await page.click('form[data-submit="handleTodoSubmit"] button[type="submit"]');

    // Wait for modal to close
    await expect(page.locator('role=dialog')).not.toBeVisible({ timeout: 5000 });

    // Check for toast - use the toast class selector
    await expect(page.locator('.toast--success')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('.toast--success')).toContainText('Todo added!');
  });

  test('persists state across reload', async ({ page }) => {
    // Increment counter
    await page.click('button[data-action="increment"]');
    await page.click('button[data-action="increment"]');
    await expect(
      page.locator('text=Counter Demo').locator('..').locator('.text-3xl.font-mono.tabular-nums')
    ).toHaveText('2');

    // Reload page
    await page.reload();
    await page.waitForSelector('#app');
    await page.waitForTimeout(500);

    // Counter should persist
    await expect(
      page.locator('text=Counter Demo').locator('..').locator('.text-3xl.font-mono.tabular-nums')
    ).toHaveText('2');
  });
});
