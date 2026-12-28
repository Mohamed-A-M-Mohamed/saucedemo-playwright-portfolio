import { Locator, Page } from '@playwright/test';

import { BasePage } from './BasePage';
import { step } from '../utils/step-decorator';

export class CartPage extends BasePage {
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.items = page.locator('[data-test="inventory-item"]');
    this.itemNames = page.locator('[data-test="inventory-item-name"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');
  }

  @step('Remove {0} from cart page')
  async removeItem(productName: string): Promise<void> {
    await this.items.filter({ hasText: productName }).getByRole('button', { name: 'Remove' }).click();
  }

  @step('Start checkout')
  async startCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
