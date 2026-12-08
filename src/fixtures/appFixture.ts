import { test as base } from '@playwright/test';

import { USERS } from '../data/users';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';

type AppFixtures = { inventoryPage: InventoryPage };

export const test = base.extend<AppFixtures>({
  inventoryPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(USERS.standard.username, USERS.standard.password);
    await use(new InventoryPage(page));
  },
});

export { expect } from '@playwright/test';