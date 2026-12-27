// spec: specs/inventory.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures/appFixture';

test.describe('Product listing and sorting', () => {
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
});
