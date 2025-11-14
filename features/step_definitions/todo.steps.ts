import { Given, When, Then, Before, After } from '@cucumber/cucumber';
import { chromium, Browser, Page, expect } from '@playwright/test';

let browser: Browser;
let page: Page;

// Hook exécuté avant chaque scénario
Before(async () => {
    browser = await chromium.launch({
        headless: false,
        slowMo: 200
    });
    const context = await browser.newContext();
    page = await context.newPage();
});

// Hook exécuté après chaque scénario
After(async () => {
    await browser.close();
});

Given('je suis sur la page TodoMVC', async () => {
    await page.goto('https://demo.playwright.dev/todomvc');
});

When('j’ajoute la tâche {string}', async (task: string) => {
    await page.getByPlaceholder('What needs to be done?').fill(task);
    await page.keyboard.press('Enter');
});

When('je supprime la tâche {string}', async (task: string) => {
    const todoItem = page.locator(`li:has-text("${task}")`);
    await todoItem.hover();
    await todoItem.getByRole('button', { name: 'Delete' }).click();
});

When('je coche la tâche {string}', async (task: string) => {
    const todoItem = page.locator(`li:has-text("${task}")`);
    await todoItem.getByRole('checkbox').check();
});

Then('la tâche {string} est visible dans la liste', async (task: string) => {
    await expect(page.getByText(task)).toBeVisible();
});

Then('la tâche {string} n’est plus visible dans la liste', async (task: string) => {
    await expect(page.getByText(task)).toHaveCount(0);
});

Then('la tâche {string} est marquée comme terminée', async (task: string) => {
    const todoItem = page.locator(`li:has-text("${task}")`);

    await page.waitForTimeout(200);

    await expect(todoItem.getByRole('checkbox')).toBeChecked();
    await expect(todoItem).toHaveClass(/completed/);
});
