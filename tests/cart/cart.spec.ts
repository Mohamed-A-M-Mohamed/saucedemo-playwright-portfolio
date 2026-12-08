import { expect, test } from '../../src/fixtures/appFixture';
import { CartPage } from '../../src/pages/CartPage';

const PRODUCT = 'Sauce Labs Backpack';

test.describe('Cart', () => {
  test('added product appears in the cart', async ({ inventoryPage, page }) => {
    await inventoryPage.addToCart(PRODUCT);
    await expect(inventoryPage.header.cartBadge).toHaveText('1');

    await inventoryPage.header.openCart();
    const cartPage = new CartPage(page);
    await expect(cartPage.itemNames).toHaveText([PRODUCT]);
  });

  test('removed product disappears from the cart', async ({ inventoryPage, page }) => {
    await inventoryPage.addToCart(PRODUCT);
    await inventoryPage.header.openCart();

    const cartPage = new CartPage(page);
    await cartPage.removeItem(PRODUCT);
    await expect(cartPage.items).toHaveCount(0);
  });
});