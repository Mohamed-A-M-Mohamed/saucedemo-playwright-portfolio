import { expect, test } from '../src/fixtures/appFixture';

test.describe('Seed', () => {
  test('seed', async ({ inventoryPage }) => {
    // Starts logged in as standard_user on the inventory page.
    await expect(inventoryPage.title).toHaveText('Products');
  });
});