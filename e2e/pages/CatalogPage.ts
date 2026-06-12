import type { Page, Locator } from '@playwright/test';

export class CatalogPage {
  readonly page: Page;
  readonly cards: Locator;
  readonly grid: Locator;
  readonly cartCount: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cards = page.getByTestId('product-card');
    this.grid = page.getByTestId('product-grid');
    this.cartCount = page.getByTestId('cart-count');
  }

  async goto() {
    await this.page.goto('/');
    await this.cards.first().waitFor();
  }

  card(productId: string): Locator {
    return this.page.locator(`[data-testid="product-card"][data-product-id="${productId}"]`);
  }

  async openProductById(productId: string) {
    await this.card(productId).getByTestId('product-card-link').click();
    await this.page.getByTestId('product-detail').waitFor();
  }

  async count(): Promise<number> {
    return this.cards.count();
  }
}
