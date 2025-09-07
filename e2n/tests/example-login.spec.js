// @ts-check
import { test, expect } from '@playwright/test';
import  { testLogin } from '../comands/login';

test.describe('test', () => {
    test.beforeEach(async ({page}) => {
        await page.goto('http://localhost:3000');
    });

    test.skip('create account', async ({page}) => {
        await page.locator('form').filter({ hasText: 'Crear cuenta' }).getByPlaceholder('Email').click();
        await page.locator('form').filter({ hasText: 'Crear cuenta' }).getByPlaceholder('Email').fill('lll@gmail.com');
        await page.locator('form').filter({ hasText: 'Crear cuenta' }).getByPlaceholder('Email').press('Tab');
        await page.locator('form').filter({ hasText: 'Crear cuenta' }).getByPlaceholder('Password').fill('123456');
        await page.getByRole('button', { name: 'Crear cuenta' }).click();
    });

    test('login', async ({ page }) => {
        await testLogin(page);
    });
});
