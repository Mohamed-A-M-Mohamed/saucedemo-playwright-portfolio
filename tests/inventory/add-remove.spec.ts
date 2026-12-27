// spec: specs/inventory.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures/appFixture';

test.describe('Cart controls on the inventory page', () => {
  test('Adding and removing a product toggles its button and the cart badge', async ({ inventoryPage }) => {
    const { cartBadge, cartLink } = inventoryPage.header;

    // 1. Starting state: fresh session on /inventory.html.
    await expect(inventoryPage.items).not.toHaveCount(0);
    await expect(cartBadge).toHaveCount(0);
    await expect(cartLink).toHaveAccessibleName('Cart, empty');
    const productNames = await inventoryPage.itemNames.allTextContents();
    expect(productNames.length).toBeGreaterThan(0);

    // 2. Click 'Add to cart' on Sauce Labs Backpack.
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await expect(inventoryPage.cartButtons).toHaveText(
      productNames.map((name) => (name === 'Sauce Labs Backpack' ? 'Remove' : 'Add to cart')),
    );
    await expect(cartBadge).toHaveText('1');
    await expect(cartLink).toHaveAccessibleName('Cart, 1 items');

    // 3. Click 'Add to cart' on Sauce Labs Onesie.
    await inventoryPage.addToCart('Sauce Labs Onesie');
    await expect(cartBadge).toHaveText('2');

    // 4. Click 'Remove' on Sauce Labs Onesie.
    await inventoryPage.removeFromCart('Sauce Labs Onesie');
    await expect(inventoryPage.cartButtonFor('Sauce Labs Onesie')).toHaveText('Add to cart');
    await expect(cartBadge).toHaveText('1');

    // 5. Click 'Remove' on Sauce Labs Backpack.
    await inventoryPage.removeFromCart('Sauce Labs Backpack');
    await expect(cartBadge).toHaveCount(0);
    await expect(cartLink).toHaveAccessibleName('Cart, empty');
  });
});
