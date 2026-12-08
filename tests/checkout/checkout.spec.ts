import { expect, test } from '../../src/fixtures/appFixture';
import { CartPage } from '../../src/pages/CartPage';
import { CheckoutCompletePage } from '../../src/pages/CheckoutCompletePage';
import { CheckoutPage } from '../../src/pages/CheckoutPage';

const PRODUCT = 'Sauce Labs Backpack';

test.describe('Checkout', () => {
  test('user can complete a purchase', async ({ inventoryPage, page }) => {
    await inventoryPage.addToCart(PRODUCT);
    await inventoryPage.header.openCart();
    await new CartPage(page).startCheckout();

    const checkoutPage = new CheckoutPage(page);
    await checkoutPage.fillInformation('Test', 'User', '40213');
    await checkoutPage.continue();
    await checkoutPage.finish();

    await expect(new CheckoutCompletePage(page).header).toHaveText('Thank you for your order!');
  });

  test('checkout requires a first name', async ({ inventoryPage, page }) => {
    await inventoryPage.addToCart(PRODUCT);
    await inventoryPage.header.openCart();
    await new CartPage(page).startCheckout();

    const checkoutPage = new CheckoutPage(page);
    await checkoutPage.fillInformation('', 'User', '40213');
    await checkoutPage.continue();

    await expect(checkoutPage.errorMessage).toContainText('First Name is required');
  });
});