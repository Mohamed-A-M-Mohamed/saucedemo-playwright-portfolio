import { Locator, Page } from '@playwright/test';

import { step } from '../../utils/step-decorator';

export class SidebarMenu {
  readonly panel: Locator;
  readonly openButton: Locator;
  readonly closeButton: Locator;
  readonly resetAppStateButton: Locator;

  constructor(page: Page) {
    // CSS class on purpose: the panel, which carries aria-hidden, has no data-test attribute, role or accessible name.
    this.panel = page.locator('.bm-menu-wrap');
    this.openButton = page.getByRole('button', { name: 'Open Menu' });
    this.closeButton = page.getByRole('button', { name: 'Close Menu' });
    this.resetAppStateButton = page.getByRole('button', { name: 'Reset App State' });
  }

  @step('Open side menu')
  async open(): Promise<void> {
    await this.openButton.click();
  }

  @step('Close side menu')
  async close(): Promise<void> {
    await this.closeButton.click();
  }

  @step('Reset app state')
  async resetAppState(): Promise<void> {
    await this.resetAppStateButton.click();
  }
}
