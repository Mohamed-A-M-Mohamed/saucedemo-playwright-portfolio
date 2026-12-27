// spec: specs/inventory.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures/appFixture';

test.describe('Side menu', () => {
  test("KNOWN DEFECT: Reset App State should restore 'Add to cart' buttons without a reload", async ({
    inventoryPage,
  }) => {
    const { header, cartButtons, sidebarMenu } = inventoryPage;
    const addedProducts = ['Sauce Labs Backpack', 'Sauce Labs Bike Light'];

    // 1. Starting state: fresh session on /inventory.html.
    await expect(cartButtons).toHaveCount(6);
    await expect(header.cartBadge).toHaveCount(0);

    // 2. Add Sauce Labs Backpack and Sauce Labs Bike Light.
    for (const name of addedProducts) {
      await inventoryPage.addToCart(name);
    }
    await expect(header.cartBadge).toHaveText('2');
    for (const name of addedProducts) {
      await expect(inventoryPage.cartButtonFor(name)).toHaveText('Remove');
    }

    // 3. Open the menu, click 'Reset App State', then close the menu.
    await sidebarMenu.open();
    await sidebarMenu.resetAppState();
    // The cleared badge shows the reset really happened.
    await expect(header.cartBadge).toHaveCount(0);
    await sidebarMenu.close();
    await expect(sidebarMenu.panel).toHaveAttribute('aria-hidden', 'true');

    // Known defect: the buttons still read 'Remove' until the page is reloaded.
    // test.fail is declared here, not at the top, so a failure in any step above is still reported.
    test.fail(true, "Reset App State does not restore the 'Add to cart' buttons without a reload");
    await expect(cartButtons).toHaveText(Array(6).fill('Add to cart'));
  });
});
