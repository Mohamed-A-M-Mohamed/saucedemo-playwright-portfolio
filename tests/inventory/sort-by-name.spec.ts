// spec: specs/inventory.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures/appFixture';

test.describe('Product listing and sorting', () => {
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
});
