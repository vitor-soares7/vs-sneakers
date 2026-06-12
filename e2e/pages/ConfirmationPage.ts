import type { Page, Locator } from '@playwright/test';

export class ConfirmationPage {
  readonly page: Page;
  readonly confirmation: Locator;
  readonly orderNumber: Locator;

  constructor(page: Page) {
    this.page = page;
    this.confirmation = page.getByTestId('order-confirmation');
    this.orderNumber = page.getByTestId('order-number');
  }
}
