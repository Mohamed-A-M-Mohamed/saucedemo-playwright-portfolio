import { expect, Locator, Page } from '@playwright/test';

import { BasePage } from './BasePage';
import { step } from '../utils/step-decorator';

export class CheckoutPage extends BasePage {
  // Per attempt: how long to wait for the overview page before trying again.
  private static readonly ATTEMPT_TIMEOUT_MS = 1_000;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly finishButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.locator('[data-test="firstName"]');
    this.lastNameInput = page.locator('[data-test="lastName"]');
    this.postalCodeInput = page.locator('[data-test="postalCode"]');
    this.continueButton = page.locator('[data-test="continue"]');
    this.finishButton = page.locator('[data-test="finish"]');
    this.errorMessage = page.locator('[data-test="error"]');
  }

  @step('Fill checkout information')
  async fillInformation(firstName: string, lastName: string, postalCode: string): Promise<void> {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
  }

  @step('Submit checkout information')
  async submitInformation(firstName: string, lastName: string, postalCode: string): Promise<void> {
    // The form can reset itself shortly after it appears (seen in WebKit), wiping typed values.
    // Retry fill + Continue until the overview page opens; fails after the toPass limit if the form is really broken.
    await expect(async () => {
      await this.fillInformation(firstName, lastName, postalCode);
      await this.continueButton.click();
      await expect(this.page).toHaveURL(/checkout-step-two/, { timeout: CheckoutPage.ATTEMPT_TIMEOUT_MS });
    }).toPass();
  }

  @step('Continue to order overview')
  async continue(): Promise<void> {
    await this.continueButton.click();
  }

  @step('Finish order')
  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
