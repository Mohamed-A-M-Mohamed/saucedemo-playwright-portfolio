// spec: specs/inventory.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures/appFixture';

test.describe('Cart controls on the inventory page', () => {
  test('Cart state follows the product through sorting and survives a reload', async ({ page, inventoryPage }) => {
    const { cartBadge } = inventoryPage.header;
    const addedProducts = ['Sauce Labs Backpack', 'Sauce Labs Onesie'];

    // 1. Starting state: fresh session on /inventory.html.
    await expect(inventoryPage.items).not.toHaveCount(0);
    await expect(cartBadge).toHaveCount(0);
    const productNames = await inventoryPage.itemNames.allTextContents();
    const originalPrices = await inventoryPage.getPrices();
    expect(productNames.length).toBeGreaterThan(0);
    expect(originalPrices.length).toBeGreaterThan(0);

    // Checks every card by product name, so the result does not depend on the display order.
    const expectOnlyAddedProductsShowRemove = async () => {
      await expect(inventoryPage.items).toHaveCount(productNames.length);
      for (const name of productNames) {
        await expect(inventoryPage.cartButtonFor(name)).toHaveText(
          addedProducts.includes(name) ? 'Remove' : 'Add to cart',
        );
      }
    };

    // 2. Add Sauce Labs Backpack and Sauce Labs Onesie.
    for (const name of addedProducts) {
      await inventoryPage.addToCart(name);
    }
    await expect(cartBadge).toHaveText('2');

    // 3. Select 'Price (low to high)', then 'Name (Z to A)'.
    await inventoryPage.sortBy('lohi');
    await expect(inventoryPage.activeSortOption).toHaveText('Price (low to high)');
    const ascendingPrices = [...originalPrices].sort((a, b) => a - b);
    await expect(inventoryPage.itemPrices).toHaveText(ascendingPrices.map((price) => `$${price.toFixed(2)}`));
    await expectOnlyAddedProductsShowRemove();
    await expect(cartBadge).toHaveText('2');

    await inventoryPage.sortBy('za');
    await expect(inventoryPage.activeSortOption).toHaveText('Name (Z to A)');
    await expect(inventoryPage.itemNames).toHaveText([...productNames].sort().reverse());
    await expectOnlyAddedProductsShowRemove();
    await expect(cartBadge).toHaveText('2');

    // 4. Reload the page.
    await page.reload();
    await expect(cartBadge).toHaveText('2');
    await expectOnlyAddedProductsShowRemove();
  });
});
