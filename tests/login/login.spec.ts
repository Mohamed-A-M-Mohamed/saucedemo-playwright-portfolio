import { expect, test } from '@playwright/test';

import { LoginPage } from '../../src/pages/LoginPage';
import { USERS } from '../../src/data/users';

test.describe('Login', () => {
  test('standard user can log in', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(USERS.standard.username, USERS.standard.password);
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test('locked out user sees an error', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(USERS.lockedOut.username, USERS.lockedOut.password);
    await expect(loginPage.errorMessage).toContainText('locked out');
  });
});
