import { expect, test } from '../../src/fixtures/appFixture';

const PRODUCT = 'Sauce Labs Backpack';

test.describe('Cart', () => {
  test('added product appears in the cart', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(PRODUCT);
    await expect(inventoryPage.header.cartBadge).toHaveText('1');

    await inventoryPage.header.openCart();
    await expect(cartPage.itemNames).toHaveText([PRODUCT]);
  });

  test('removed product disappears from the cart', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(PRODUCT);
    await inventoryPage.header.openCart();

    await cartPage.removeItem(PRODUCT);
    await expect(cartPage.items).toHaveCount(0);
  });
});
