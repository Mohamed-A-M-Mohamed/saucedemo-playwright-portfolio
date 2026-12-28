import { Locator, Page } from '@playwright/test';

import { step } from '../../utils/step-decorator';

export class Header {
  readonly cartLink: Locator;
  readonly cartBadge: Locator;

  constructor(page: Page) {
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
  }

  @step('Open cart')
  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
