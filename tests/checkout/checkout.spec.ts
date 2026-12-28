import { expect, test } from '../../src/fixtures/appFixture';

const PRODUCT = 'Sauce Labs Backpack';

test.describe('Checkout', () => {
  test('user can complete a purchase', async ({ inventoryPage, cartPage, checkoutPage, checkoutCompletePage }) => {
    await inventoryPage.addToCart(PRODUCT);
    await inventoryPage.header.openCart();
    await cartPage.startCheckout();

    await checkoutPage.fillInformation('Test', 'User', '40213');
    await checkoutPage.continue();
    await checkoutPage.finish();

    await expect(checkoutCompletePage.header).toHaveText('Thank you for your order!');
  });

  test('checkout requires a first name', async ({ inventoryPage, cartPage, checkoutPage }) => {
    await inventoryPage.addToCart(PRODUCT);
    await inventoryPage.header.openCart();
    await cartPage.startCheckout();

    await checkoutPage.fillInformation('', 'User', '40213');
    await checkoutPage.continue();

    await expect(checkoutPage.errorMessage).toContainText('First Name is required');
  });
});
