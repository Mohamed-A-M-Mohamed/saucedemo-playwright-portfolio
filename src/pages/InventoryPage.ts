import { Locator, Page } from '@playwright/test';
import { Header } from './components/Header';
import { SidebarMenu } from './components/SidebarMenu';
import { BasePage } from './BasePage';
import { step } from '../utils/step-decorator';

export class InventoryPage extends BasePage {
  readonly title: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly cartButtons: Locator;
  readonly sortDropdown: Locator;
  readonly activeSortOption: Locator;
  readonly header: Header;
  readonly sidebarMenu: SidebarMenu;

  constructor(page: Page) {
    super(page);
    this.title = page.locator('[data-test="title"]');
    this.items = page.locator('[data-test="inventory-item"]');
    this.itemNames = page.locator('[data-test="inventory-item-name"]');
    this.itemPrices = page.locator('[data-test="inventory-item-price"]');
    this.cartButtons = this.items.getByRole('button', { name: /^(Add to cart|Remove)$/ });
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.activeSortOption = page.locator('[data-test="active-option"]');
    this.header = new Header(page);
    this.sidebarMenu = new SidebarMenu(page);
  }

  @step('Sort products by {0}')
  async sortBy(option: 'az' | 'za' | 'lohi' | 'hilo'): Promise<void> {
    await this.sortDropdown.selectOption(option);
  }

  async getPrices(): Promise<number[]> {
    const texts = await this.itemPrices.allTextContents();
    return texts.map((text) => Number(text.replace('$', '')));
  }

  // The product's cart button, whether it currently reads 'Add to cart' or 'Remove'.
  cartButtonFor(productName: string): Locator {
    return this.items
      .filter({ has: this.page.getByText(productName, { exact: true }) })
      .getByRole('button', { name: /^(Add to cart|Remove)$/ });
  }

  @step('Add {0} to cart')
  async addToCart(productName: string): Promise<void> {
    await this.cartButtonFor(productName)
      .and(this.page.getByRole('button', { name: 'Add to cart' }))
      .click();
  }

  @step('Remove {0} from cart')
  async removeFromCart(productName: string): Promise<void> {
    await this.cartButtonFor(productName)
      .and(this.page.getByRole('button', { name: 'Remove' }))
      .click();
  }
}
