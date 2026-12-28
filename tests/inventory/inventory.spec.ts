import { expect, test } from '../../src/fixtures/appFixture';

test.describe('Inventory', () => {
  test('shows 6 products after login', async ({ inventoryPage }) => {
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('sorts products by price low to high', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('lohi');
    const prices = await inventoryPage.getPrices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  // The tests below come from specs/inventory.md (seed: tests/seed.spec.ts).

  test('Sort by Name (Z to A), then back to Name (A to Z)', async ({ page, inventoryPage }) => {
    // 1. Starting state: fresh session on /inventory.html.
    await expect(inventoryPage.items).not.toHaveCount(0);
    const inventoryUrl = page.url();

    // 2. Read the name and price of every card from the page. Compute the expected orders from these names.
    const originalNames = await inventoryPage.itemNames.allTextContents();
    const originalPrices = await inventoryPage.itemPrices.allTextContents();
    expect(originalNames.length).toBeGreaterThan(0);
    expect(originalPrices).toHaveLength(originalNames.length);
    const priceByName = new Map(originalNames.map((name, index) => [name, originalPrices[index]]));
    const ascendingNames = [...originalNames].sort();
    const descendingNames = [...ascendingNames].reverse();

    // 3. Select 'Name (Z to A)'.
    await inventoryPage.sortBy('za');
    await expect(inventoryPage.itemNames).toHaveText(descendingNames);
    await expect(inventoryPage.activeSortOption).toHaveText('Name (Z to A)');
    await expect(page).toHaveURL(inventoryUrl);
    await expect(inventoryPage.itemPrices).toHaveText(descendingNames.map((name) => priceByName.get(name)!));

    // 4. Select 'Name (A to Z)'.
    await inventoryPage.sortBy('az');
    await expect(inventoryPage.itemNames).toHaveText(ascendingNames);
  });

  test('Sort by Price (high to low)', async ({ inventoryPage }) => {
    // 1. Starting state: fresh session on /inventory.html.
    await expect(inventoryPage.items).not.toHaveCount(0);

    // 2. Read all prices from the page. Compute the expected order from these prices.
    const originalPrices = await inventoryPage.getPrices();
    expect(originalPrices.length).toBeGreaterThan(0);
    const descendingPrices = [...originalPrices].sort((a, b) => b - a);

    // 3. Select 'Price (high to low)'.
    await inventoryPage.sortBy('hilo');
    await expect(inventoryPage.itemPrices).toHaveText(descendingPrices.map((price) => `$${price.toFixed(2)}`));
    await expect(inventoryPage.activeSortOption).toHaveText('Price (high to low)');
  });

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
